import { Link } from 'react-router-dom';
import { cn } from '../../lib/utils';

/* Marca: pizza inteira com uma fatia puxada para fora, o mesmo gesto do hero */
export function PizzaMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true">
      <path d="M15 17 L26.28 12.9 A12 12 0 1 1 17.08 5.18 Z" fill="#FFD700" />
      <path d="M17.5 14.5 L28.78 10.4 A12 12 0 0 0 19.58 2.68 Z" fill="#FFD700" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link
      to="/"
      className={cn('flex shrink-0 items-center gap-2.5 text-white', className)}
      aria-label="Kaleo Pizzaria - Início"
    >
      <PizzaMark className="h-9 w-9" />
      <span className="font-display text-2xl font-extrabold tracking-tight">Kaleo</span>
    </Link>
  );
}
