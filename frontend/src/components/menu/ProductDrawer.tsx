'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus } from 'lucide-react';
import { Button } from '../ui/Button';
import { Textarea } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { formatCurrency } from '../../lib/utils';
import type { Product } from '../../types';

interface ProductDrawerProps {
  product: Product | null;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (product: Product, quantity: number, observation: string) => void;
}

export function ProductDrawer({ product, isOpen, onClose, onAddToCart }: ProductDrawerProps) {
  const [quantity, setQuantity] = useState(1);
  const [observation, setObservation] = useState('');

  // Reset ao mudar produto
  useEffect(() => {
    setQuantity(1);
    setObservation('');
  }, [product?.id]);

  if (!product) return null;

  const hasImage = product.imageUrl && product.imageUrl.trim() !== '';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 z-50"
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-50 flex flex-col shadow-strong"
            role="dialog"
            aria-modal="true"
            aria-labelledby="product-drawer-title"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
              <h2 id="product-drawer-title" className="font-semibold text-body-lg text-cedro-black">
                Detalhes do produto
              </h2>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-cedro-black transition-colors"
                aria-label="Fechar detalhes"
              >
                <X className="h-5 w-5" />
              </motion.button>
            </div>

            {/* Conteúdo */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {/* Imagem */}
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-gray-100">
                {hasImage ? (
                  <img
                    src={product.imageUrl!}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cedro-yellow/20 to-cedro-yellow/5">
                    <svg className="h-24 w-24 text-cedro-yellow/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                      <path d="M12 2L2 7l10 5 10-5-10-5z" />
                      <path d="M2 17l10 5 10-5" />
                      <path d="M2 12l10 5 10-5" />
                    </svg>
                  </div>
                )}

                {/* Badge categoria */}
                <div className="absolute top-3 left-3">
                  <Badge variant="yellow">{product.category?.name ?? 'Sem categoria'}</Badge>
                </div>

                {/* Badge indisponível */}
                {!product.isAvailable && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <Badge variant="red" className="text-body">Indisponível</Badge>
                  </div>
                )}
              </div>

              {/* Nome e Preço */}
              <div>
                <h3 className="font-bold text-display-sm text-cedro-black">{product.name}</h3>
                <p className="mt-2 font-bold text-display-md text-cedro-yellow">{formatCurrency(product.price)}</p>
              </div>

              {/* Descrição */}
              <div>
                <h4 className="font-semibold text-body text-cedro-black mb-2">Descrição</h4>
                <p className="text-body text-gray-600 leading-relaxed">{product.description}</p>
              </div>

              {/* Observação */}
              <div>
                <label htmlFor="observation" className="label">
                  Observação (opcional)
                </label>
                <Textarea
                  id="observation"
                  value={observation}
                  onChange={(e) => setObservation(e.target.value)}
                  placeholder="Ex: sem cebola, borda recheada, bem assado..."
                  rows={3}
                  maxLength={200}
                />
                <p className="mt-1 text-caption text-gray-500 text-right">
                  {observation.length}/200
                </p>
              </div>

              {/* Quantidade - mobile-friendly */}
              <div>
                <label className="label">Quantidade</label>
                <div className="flex items-center gap-4 flex-wrap">
                  <div className="flex items-center border border-gray-300 rounded-xl overflow-hidden min-h-[44px]">
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="p-3 text-cedro-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                      aria-label="Diminuir quantidade"
                    >
                      <Minus className="h-5 w-5" />
                    </motion.button>
                    <span className="px-4 font-bold text-body-lg text-cedro-black min-w-[3rem] text-center select-none">
                      {quantity}
                    </span>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setQuantity((q) => q + 1)}
                      disabled={quantity >= 50}
                      className="p-3 text-cedro-black hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center"
                      aria-label="Aumentar quantidade"
                    >
                      <Plus className="h-5 w-5" />
                    </motion.button>
                  </div>
                  <span className="text-body-sm text-gray-500 whitespace-nowrap">
                    {formatCurrency(product.price)} cada
                  </span>
                </div>
              </div>

              {/* Subtotal */}
              <div className="pt-4 border-t border-gray-100 flex items-center justify-between">
                <span className="font-semibold text-body text-cedro-black">Subtotal</span>
                <span className="font-bold text-display-sm text-cedro-yellow">
                  {formatCurrency(product.price * quantity)}
                </span>
              </div>
            </div>

            {/* Footer - Botão adicionar */}
            <div className="p-4 border-t border-gray-100 bg-white sticky bottom-0">
              <Button
                variant="primary"
                className="w-full"
                size="lg"
                onClick={() => {
                  onAddToCart(product, quantity, observation);
                  onClose();
                }}
                disabled={!product.isAvailable}
                aria-label={`Adicionar ${quantity}x ${product.name} ao carrinho`}
              >
                {product.isAvailable ? (
                  <>
                    Adicionar ao carrinho
                    <span className="ml-2 font-normal">({formatCurrency(product.price * quantity)})</span>
                  </>
                ) : (
                  'Produto indisponível'
                )}
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}