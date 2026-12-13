import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/* Medidas da pizza (unidades da cena) */
const R = 1.6; // raio total, incluindo a borda
const DOUGH_H = 0.14;
const SLICE_LEN = Math.PI / 3; // fatia de 60°

/* Gerador pseudoaleatório com semente: o modelo é sempre o mesmo entre renders */
function rng(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wobble = (x: number, y: number, z: number) =>
  Math.sin(x * 9.1 + z * 3.7) * Math.sin(z * 8.3 - x * 2.9 + y * 4.1);

/* Cor por vértice: dourado com manchas mais tostadas */
function paintCrust(geo: THREE.BufferGeometry) {
  const pos = geo.attributes.position;
  const light = new THREE.Color('#E7B45F');
  const toasted = new THREE.Color('#B8742C');
  const tmp = new THREE.Color();
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const n = wobble(pos.getX(i) * 2.2, pos.getY(i), pos.getZ(i) * 2.2) * 0.5 + 0.5;
    tmp.copy(light).lerp(toasted, n * n);
    colors.set([tmp.r, tmp.g, tmp.b], i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

/* Borda: arco de toro fechado nas duas pontas e levemente irregular */
function makeCrust(start: number, len: number) {
  const rt = R - 0.14; // raio da linha central da borda
  const tube = 0.17;
  const segs = Math.max(12, Math.round((len / (Math.PI * 2)) * 160));
  const torus = new THREE.TorusGeometry(rt, tube, 20, segs, len);
  const capA = new THREE.CircleGeometry(tube, 20);
  capA.rotateX(Math.PI / 2);
  capA.translate(rt, 0, 0);
  const capB = new THREE.CircleGeometry(tube, 20);
  capB.rotateX(Math.PI / 2);
  capB.translate(rt, 0, 0);
  capB.rotateZ(len);

  // Só posição: assim os vértices das emendas podem ser soldados e a borda fica lisa
  const parts = [torus, capA, capB].map((g) => {
    g.deleteAttribute('uv');
    g.deleteAttribute('normal');
    return g;
  });
  const geo = mergeVertices(mergeGeometries(parts)!, 1e-4);
  geo.scale(1, 1, 0.78);
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(start - Math.PI / 2);
  geo.translate(0, DOUGH_H * 0.9, 0);

  // Irregularidade suave, de massa aberta à mão
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const k = 1 + wobble(x * 0.9, 0, z * 0.9) * 0.035;
    p.setXYZ(i, x * k, y + wobble(z * 0.6, x * 0.6, 0) * 0.02, z * k);
  }
  geo.computeVertexNormals();
  paintCrust(geo);
  return geo;
}

/* Pontos dentro de um setor, longe das bordas de corte */
function sectorPoint(start: number, len: number, r: number, t: number, pad = 0.23) {
  const margin = Math.min(len / 2 - 0.02, Math.asin(Math.min(1, pad / r)));
  const a = start + margin + (len - margin * 2) * t;
  return { x: Math.sin(a) * r, z: Math.cos(a) * r, a };
}

function makeCheese(start: number, len: number, seed: number) {
  const rand = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const count = Math.round(8 + len * 7);
  for (let i = 0; i < count; i++) {
    const r = 0.25 + rand() * (R - 0.62);
    const s = 0.13 + rand() * 0.14;
    const { x, z } = sectorPoint(start, len, r, rand(), s * 0.85);
    const g = new THREE.SphereGeometry(1, 14, 8);
    g.scale(s, s * 0.22, s * (0.8 + rand() * 0.4));
    g.rotateY(rand() * Math.PI);
    g.translate(x, DOUGH_H + 0.045, z);
    parts.push(g.toNonIndexed());
  }
  return mergeGeometries(parts)!;
}

function makeToasted(start: number, len: number, seed: number) {
  const rand = rng(seed);
  const parts: THREE.BufferGeometry[] = [];
  const count = Math.round(3 + len * 3);
  for (let i = 0; i < count; i++) {
    const r = 0.35 + rand() * (R - 0.8);
    const { x, z } = sectorPoint(start, len, r, rand(), 0.1);
    const g = new THREE.SphereGeometry(1, 10, 6);
    const s = 0.05 + rand() * 0.05;
    g.scale(s, s * 0.3, s);
    g.translate(x, DOUGH_H + 0.09, z);
    parts.push(g.toNonIndexed());
  }
  return mergeGeometries(parts)!;
}

function makeBasil() {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.16, 0.06, 0.17, 0.26, 0, 0.42);
  shape.bezierCurveTo(-0.17, 0.26, -0.16, 0.06, 0, 0);
  const geo = new THREE.ShapeGeometry(shape, 10);
  geo.rotateX(-Math.PI / 2);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    p.setY(i, 0.035 * (1 - Math.min(1, (x / 0.15) ** 2)));
  }
  geo.computeVertexNormals();
  return geo;
}

interface WedgeProps {
  start: number;
  len: number;
  seed: number;
  pepperoni: Array<[number, number]>; // [raio, posição 0..1 no arco]
  basil: Array<[number, number, number]>; // [raio, posição, giro]
}

/* Um setor completo da pizza: massa, molho, queijo, borda e coberturas */
function Wedge({ start, len, seed, pepperoni, basil }: WedgeProps) {
  const crust = useMemo(() => makeCrust(start, len), [start, len]);
  const cheese = useMemo(() => makeCheese(start, len, seed), [start, len, seed]);
  const toasted = useMemo(() => makeToasted(start, len, seed + 7), [start, len, seed]);
  const leaf = useMemo(makeBasil, []);
  const segs = Math.max(8, Math.round((len / (Math.PI * 2)) * 96));

  return (
    <group>
      {/* Massa */}
      <mesh position={[0, DOUGH_H / 2, 0]}>
        <cylinderGeometry args={[R - 0.16, R - 0.16, DOUGH_H, segs, 1, false, start, len]} />
        <meshStandardMaterial color="#EBC987" roughness={0.85} />
      </mesh>

      {/* Molho */}
      <mesh position={[0, DOUGH_H + 0.012, 0]}>
        <cylinderGeometry args={[R - 0.22, R - 0.22, 0.024, segs, 1, false, start, len]} />
        <meshStandardMaterial color="#C73E26" roughness={0.55} />
      </mesh>

      {/* Queijo derretido */}
      <mesh geometry={cheese}>
        <meshStandardMaterial color="#F7DE94" roughness={0.42} />
      </mesh>
      <mesh geometry={toasted}>
        <meshStandardMaterial color="#D9983F" roughness={0.5} />
      </mesh>

      {/* Borda */}
      <mesh geometry={crust}>
        <meshStandardMaterial vertexColors roughness={0.8} side={THREE.DoubleSide} />
      </mesh>

      {/* Pepperoni */}
      {pepperoni.map(([r, t], i) => {
        const { x, z } = sectorPoint(start, len, r, t);
        return (
          <group key={`pp-${i}`} position={[x, DOUGH_H + 0.095, z]} rotation={[0.04 * (i % 3), i, 0.03]}>
            <mesh>
              <cylinderGeometry args={[0.2, 0.19, 0.05, 28]} />
              <meshStandardMaterial color="#A52E26" roughness={0.5} />
            </mesh>
            <mesh position={[0.04, 0.026, -0.03]} scale={[1, 0.3, 1]}>
              <sphereGeometry args={[0.07, 10, 6]} />
              <meshStandardMaterial color="#C9553F" roughness={0.45} />
            </mesh>
          </group>
        );
      })}

      {/* Manjericão */}
      {basil.map(([r, t, spin], i) => {
        const { x, z } = sectorPoint(start, len, r, t, 0.2);
        return (
          <mesh key={`bs-${i}`} geometry={leaf} position={[x, DOUGH_H + 0.12, z]} rotation={[0, spin, 0]}>
            <meshStandardMaterial color="#2F7D32" roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
    </group>
  );
}

/* Pizza inteira girando como num prato, com uma fatia puxada para fora */
function Pizza({ spin }: { spin: boolean }) {
  const turntable = useRef<THREE.Group>(null!);
  const lifted = useRef<THREE.Group>(null!);

  useFrame((state, dt) => {
    if (spin) turntable.current.rotation.y += dt * 0.28;
    const bob = spin ? Math.sin(state.clock.elapsedTime * 1.4) * 0.025 : 0;
    lifted.current.position.y = 0.16 + bob;
  });

  return (
    <group rotation={[0.85, 0, 0]}>
      <group ref={turntable} rotation={[0, -0.6, 0]}>
        {/* Corpo principal: 300° */}
        <Wedge
          start={SLICE_LEN / 2}
          len={Math.PI * 2 - SLICE_LEN}
          seed={11}
          pepperoni={[
            [0.62, 0.1],
            [0.62, 0.36],
            [0.62, 0.62],
            [0.62, 0.88],
            [1.08, 0.05],
            [1.08, 0.2],
            [1.08, 0.35],
            [1.08, 0.5],
            [1.08, 0.65],
            [1.08, 0.8],
            [1.08, 0.95],
          ]}
          basil={[
            [0.85, 0.14, 0.4],
            [0.85, 0.42, 2.2],
            [0.85, 0.7, 4.1],
            [0.85, 0.93, 1.1],
            [0.3, 0.5, 3.0],
          ]}
        />

        {/* Fatia levantada, centrada no eixo +Z */}
        <group ref={lifted} position={[0, 0.16, 0.34]} rotation={[-0.14, 0, 0]}>
          <Wedge
            start={-SLICE_LEN / 2}
            len={SLICE_LEN}
            seed={29}
            pepperoni={[
              [0.7, 0.5],
              [1.14, 0.5],
            ]}
            basil={[[0.95, 0.5, 0.6]]}
          />
        </group>
      </group>
    </group>
  );
}

/* Ajusta a distância da câmera ao formato do quadro, para a pizza (com a fatia) sempre caber inteira */
function FitCamera() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  useEffect(() => {
    const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const aspect = size.width / size.height;
    camera.position.z = Math.max(1.8 / t, 2.0 / (t * aspect)) * 1.06;
    camera.updateProjectionMatrix();
  }, [camera, size]);
  return null;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return reduced;
}

/* Só renderiza quando o canvas está visível na tela */
function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.05 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

export default function PizzaScene() {
  const reduced = useReducedMotion();
  const [wrapRef, inView] = useInView<HTMLDivElement>();
  const canDrag = typeof window !== 'undefined' && window.matchMedia('(hover: hover)').matches;

  return (
    <div ref={wrapRef} className="h-full w-full">
      <Canvas
        flat
        dpr={[1, 1.75]}
        frameloop={inView ? 'always' : 'never'}
        camera={{ position: [0, 0, 9.4], fov: 30 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        role="img"
        aria-label="Pizza inteira girando, com uma fatia puxada para fora"
        style={{ width: '100%', height: '100%', display: 'block', touchAction: 'pan-y' }}
      >
        <hemisphereLight args={['#fff1d6', '#3b2a1c', 1.15]} />
        <directionalLight position={[3, 6, 5]} intensity={2.4} color="#fff4e2" />
        <directionalLight position={[-5, 2, -3]} intensity={1.1} color="#ffd27a" />

        <FitCamera />
        <Pizza spin={!reduced} />

        {canDrag && (
          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableDamping
            minPolarAngle={Math.PI * 0.38}
            maxPolarAngle={Math.PI * 0.62}
          />
        )}
      </Canvas>
    </div>
  );
}
