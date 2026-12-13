import { lazy, Suspense, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../lib/utils';

const PizzaScene = lazy(() => import('./PizzaScene'));

const WHATSAPP_URL = 'https://wa.me/5585999458074';

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
}

/* Desenho simples usado enquanto o 3D carrega ou quando o aparelho não suporta WebGL */
function PizzaFallback() {
  return (
    <svg viewBox="0 0 400 400" className="h-full w-full" role="img" aria-label="Pizza com uma fatia separada">
      <g transform="translate(180 210)">
        <path d="M0 0 L-150 -52 A158 158 0 1 0 -52 150 Z" fill="#E7B45F" transform="rotate(30)" />
        <path d="M0 0 L-132 -46 A140 140 0 1 0 -46 132 Z" fill="#F7DE94" transform="rotate(30)" />
        <circle cx="50" cy="55" r="20" fill="#A52E26" />
        <circle cx="-30" cy="80" r="20" fill="#A52E26" />
        <circle cx="-70" cy="10" r="20" fill="#A52E26" />
        <circle cx="30" cy="-40" r="20" fill="#A52E26" />
        <circle cx="-20" cy="-80" r="20" fill="#A52E26" />
      </g>
      <g transform="translate(300 80) rotate(-35)">
        <path d="M0 0 L-42 -120 A128 128 0 0 1 42 -120 Z" fill="#E7B45F" />
        <path d="M0 -12 L-33 -108 A104 104 0 0 1 33 -108 Z" fill="#F7DE94" />
        <circle cx="0" cy="-66" r="15" fill="#A52E26" />
      </g>
    </svg>
  );
}

function PizzaStage() {
  const [webgl, setWebgl] = useState<boolean | null>(null);

  useEffect(() => {
    setWebgl(hasWebGL());
  }, []);

  if (!webgl) return <PizzaFallback />;
  return (
    <Suspense fallback={<PizzaFallback />}>
      <PizzaScene />
    </Suspense>
  );
}

const rise = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.25, 0.46, 0.45, 0.94] as const },
});

interface Hero3DProps {
  className?: string;
}

export function Hero3D({ className }: Hero3DProps) {
  return (
    <section className={cn('bg-kaleo-black text-white', className)} aria-labelledby="hero-heading">
      <div className="container-main grid min-h-[calc(100svh-4rem)] items-center gap-6 py-12 lg:grid-cols-[1.15fr_1fr] lg:gap-10 lg:py-16">
        <div>
          <motion.h1
            {...rise(0.1)}
            id="hero-heading"
            className="font-display text-[clamp(2.25rem,4.6vw,4rem)] font-extrabold leading-[1] tracking-[-0.035em] text-balance"
          >
            Pizzas e sorvetes artesanais
          </motion.h1>

          <motion.p {...rise(0.25)} className="mt-8 max-w-md text-body-lg text-white">
            Massa fermentada naturalmente, ingredientes frescos e entrega em até 45 minutos.
            Faça o pedido pelo WhatsApp.
          </motion.p>

          <motion.div {...rise(0.4)} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="btn-primary btn-lg">
              Pedir pelo WhatsApp
            </a>
            <a
              href="#cardapio"
              className="btn btn-lg border-2 border-white text-white hover:bg-white hover:text-kaleo-black"
            >
              Ver cardápio
            </a>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.25, 0.46, 0.45, 0.94] }}
          className="relative h-[min(90vw,480px)] w-full lg:h-[min(78vh,640px)]"
        >
          <PizzaStage />
        </motion.div>
      </div>
    </section>
  );
}
