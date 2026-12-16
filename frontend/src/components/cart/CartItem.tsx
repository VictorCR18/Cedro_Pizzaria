'use client';

import { motion } from 'framer-motion';
import { Trash2, Plus, Minus } from 'lucide-react';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { formatCurrency } from '../../lib/utils';
import type { CartItem as CartItemType } from '../../types';

interface CartItemProps {
  item: CartItemType;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onUpdateObservation: (productId: string, observation: string) => void;
  onRemove: (productId: string) => void;
}

export function CartItem({ item, onUpdateQuantity, onUpdateObservation, onRemove }: CartItemProps) {
  const { product, quantity, observation } = item;
  const hasImage = product.imageUrl && product.imageUrl.trim() !== '';
  const itemTotal = product.price * quantity;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="flex gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-soft"
    >
      {/* Imagem */}
      <div className="relative h-20 w-20 flex-shrink-0 rounded-xl overflow-hidden bg-gray-100">
        {hasImage ? (
          <img src={product.imageUrl!} alt={product.name} width={160} height={160} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <svg className="h-8 w-8 text-kaleo-yellow/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <h4 className="font-semibold text-body text-kaleo-black truncate pr-2">
              {product.name}
            </h4>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => onRemove(product.id)}
              className="p-1 rounded-lg text-gray-400 hover:text-kaleo-red hover:bg-kaleo-red-bg transition-colors flex-shrink-0"
              aria-label={`Remover ${product.name} do carrinho`}
            >
              <Trash2 className="h-5 w-5" />
            </motion.button>
          </div>

          <p className="mt-1 text-body-sm text-gray-500 line-clamp-1">{product.description}</p>

          {/* Observação */}
          <div className="mt-2">
            <label htmlFor={`obs-${product.id}`} className="sr-only">Observação</label>
            <Input
              id={`obs-${product.id}`}
              type="text"
              value={observation}
              onChange={(e) => onUpdateObservation(product.id, e.target.value)}
              placeholder="Observação (opcional)"
              className="text-body-sm bg-gray-50 border-gray-200"
              maxLength={200}
            />
          </div>
        </div>

        {/* Preço e Quantidade - responsive layout */}
        <div className="mt-3 flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <span className="font-bold text-body-lg text-kaleo-black">
              {formatCurrency(itemTotal)}
            </span>
            <Badge variant="gray" size="sm">
              {formatCurrency(product.price)} cada
            </Badge>
          </div>

          {/* Controle de quantidade - mobile-friendly */}
          <div className="grid grid-cols-3 items-center border border-gray-300 rounded-xl overflow-hidden min-h-[48px] w-full lg:max-w-[180px] lg:self-end">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => onUpdateQuantity(product.id, quantity - 1)}
              disabled={quantity <= 1}
              className="w-full p-3 text-kaleo-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Diminuir quantidade"
            >
              <Minus className="h-5 w-5" />
            </motion.button>
            <span className="w-full px-3 font-semibold text-body-lg text-kaleo-black min-w-[2.5rem] text-center select-none">
              {quantity}
            </span>
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => onUpdateQuantity(product.id, quantity + 1)}
              disabled={quantity >= 50}
              className="w-full p-3 text-kaleo-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
              aria-label="Aumentar quantidade"
            >
              <Plus className="h-5 w-5" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}