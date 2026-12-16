'use client';

import { motion } from 'framer-motion';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../lib/utils';

interface CartSummaryProps {
  itemCount: number;
  subtotal: number;
  /* deliveryFee: number; // Comentado: taxa de entrega desativada */
  total: number;
  onCheckout: () => void;
  isEmpty: boolean;
  /* freeDeliveryThreshold?: number; // Comentado: entrega grátis desativada */
}

export function CartSummary({
  itemCount,
  subtotal,
  /* deliveryFee, // Comentado: taxa de entrega desativada */
  total,
  onCheckout,
  isEmpty,
  /* freeDeliveryThreshold = 50, // Comentado: entrega grátis desativada */
}: CartSummaryProps) {
  /* 
  const isFreeDelivery = subtotal >= freeDeliveryThreshold;
  const remainingForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  */

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      {/* Resumo financeiro */}
      <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
        <div className="flex items-center justify-between text-body text-gray-600">
          <span>Subtotal ({itemCount} item{itemCount !== 1 ? 's' : ''})</span>
          <span className="font-semibold text-kaleo-black">{formatCurrency(subtotal)}</span>
        </div>

        {/* 
        <div className="flex items-center justify-between text-body text-gray-600">
          <div className="flex items-center gap-2">
            <Truck className="h-5 w-5 text-kaleo-yellow" aria-hidden="true" />
            <span>Taxa de entrega</span>
          </div>
          <span className="font-semibold text-kaleo-black">
            {isFreeDelivery ? (
              <span className="flex items-center gap-1 text-kaleo-yellow">
                <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                Grátis
              </span>
            ) : (
              formatCurrency(deliveryFee)
            )}
          </span>
        </div>

        // Progresso para entrega grátis
        {!isFreeDelivery && subtotal > 0 && (
          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-body-sm text-gray-500">
              <span>Adicione mais {formatCurrency(remainingForFreeDelivery)} para entrega grátis</span>
            </div>
            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${(subtotal / freeDeliveryThreshold) * 100}%` }}
                transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="h-full bg-kaleo-yellow rounded-full"
              />
            </div>
          </div>
        )}

        {isFreeDelivery && (
          <div className="pt-2 flex items-center gap-2 text-body-sm text-kaleo-black bg-kaleo-yellow/10 px-3 py-2 rounded-xl">
            <BadgeCheck className="h-4 w-4" aria-hidden="true" />
            <span>Entrega grátis conquistada</span>
          </div>
        )}
        */}

        <div className="border-t border-gray-200 pt-3 flex items-center justify-between">
          <span className="font-bold text-body-lg text-kaleo-black">Total</span>
          <span className="font-bold text-display-sm text-kaleo-yellow">{formatCurrency(total)}</span>
        </div>
      </div>

      {/* Botão checkout */}
      <Button
        variant="primary"
        className="w-full"
        size="lg"
        onClick={onCheckout}
        disabled={isEmpty}
        aria-label={isEmpty ? 'Carrinho vazio' : `Finalizar pedido - Total ${formatCurrency(total)}`}
      >
        {isEmpty ? 'Carrinho vazio' : `Finalizar pedido — ${formatCurrency(total)}`}
      </Button>

      {/* Segurança */}
      <div className="flex items-center justify-center gap-4 text-body-sm text-gray-500">
        <div className="flex items-center gap-1">
          <svg className="h-4 w-4 text-kaleo-yellow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
          </svg>
          <span>Pagamento seguro</span>
        </div>
        <div className="flex items-center gap-1">
          <svg className="h-4 w-4 text-kaleo-yellow" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="M12 5l7 7-7 7" />
          </svg>
          <span>Troca grátis</span>
        </div>
      </div>
    </motion.div>
  );
}