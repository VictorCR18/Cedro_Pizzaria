'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { X, ShoppingCart } from 'lucide-react';
import { useCart } from '../../hooks/useCart';
import { CartItem } from './CartItem';
import { CartSummary } from './CartSummary';
import { Button } from '../ui/Button';
import { formatCurrency } from '../../lib/utils';

export function CartDrawer() {
  const drawerRef = useRef<HTMLElement>(null);
  const {
    items,
    isOpen,
    closeCart,
    getItemCount,
    getSubtotal,
    getTotal,
    deliveryFee,
    updateQuantity,
    updateObservation,
    removeItem,
  } = useCart();

  const itemCount = getItemCount();
  const subtotal = getSubtotal();
  const total = getTotal();

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    drawerRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeCart();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, closeCart]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      {/* Overlay */}
      <motion.div
        key="cart-overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={closeCart}
        className="fixed inset-0 bg-black/50 z-50"
        aria-hidden="true"
      />

      {/* Drawer */}
      <motion.aside
        ref={drawerRef}
        tabIndex={-1}
        key="cart-drawer"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="fixed right-0 top-0 h-full w-full max-w-md overflow-y-auto overscroll-contain bg-white z-50 flex flex-col shadow-strong"
        role="dialog"
        aria-modal="true"
        aria-label="Carrinho de compras"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 sticky top-0 bg-white z-10">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-kaleo-yellow/10">
              <ShoppingCart className="h-6 w-6 text-kaleo-yellow" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-semibold text-body-lg text-kaleo-black">Seu carrinho</h2>
              <p className="text-body-sm text-gray-500">{itemCount} item{itemCount !== 1 ? 's' : ''}</p>
            </div>
          </div>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={closeCart}
            className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 hover:text-kaleo-black transition-colors"
            aria-label="Fechar carrinho"
          >
            <X className="h-5 w-5" />
          </motion.button>
        </div>

        {/* Lista de itens */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3 lg:p-0 lg:space-y-0">
          {items.length === 0 ? (
            <EmptyCartState />
          ) : (
            <>
              <motion.div
                layout
                className="space-y-3 lg:grid lg:grid-cols-1 lg:gap-4"
                role="list"
                aria-label="Itens do carrinho"
              >
                {items.map((item) => (
                  <CartItem
                    key={item.product.id}
                    item={item}
                    onUpdateQuantity={updateQuantity}
                    onUpdateObservation={updateObservation}
                    onRemove={removeItem}
                  />
                ))}
              </motion.div>

              {/* Resumo */}
              <CartSummary
                itemCount={itemCount}
                subtotal={subtotal}
                deliveryFee={deliveryFee}
                total={total}
                onCheckout={() => {
                  // Navegar para checkout
                  window.location.href = '/checkout';
                }}
                isEmpty={items.length === 0}
              />
            </>
          )}
        </div>

        {/* Footer mobile */}
        <div className="lg:hidden p-4 border-t border-gray-100 bg-white sticky bottom-0">
          <div className="flex items-center justify-between text-body mb-3">
            <span className="font-medium text-gray-600">Subtotal</span>
            <span className="font-bold text-body-lg text-kaleo-black">{formatCurrency(subtotal)}</span>
          </div>
          <Button
            variant="primary"
            className="w-full"
            size="lg"
            onClick={() => window.location.href = '/checkout'}
            disabled={items.length === 0}
          >
            Finalizar — {formatCurrency(total)}
          </Button>
        </div>
      </motion.aside>
    </AnimatePresence>
  );
}

function EmptyCartState() {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        className="w-24 h-24 rounded-full bg-kaleo-yellow/10 flex items-center justify-center mb-6"
      >
        <ShoppingCart className="h-12 w-12 text-kaleo-yellow/50" aria-hidden="true" />
      </motion.div>
      <motion.h3
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="font-semibold text-body-lg text-kaleo-black mb-2"
      >
        Carrinho vazio
      </motion.h3>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="text-body text-gray-500 max-w-sm mb-6"
      >
        Adicione pizzas, sorvetes ou bebidas para começar seu pedido.
      </motion.p>
      <motion.a
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        href="#cardapio"
        className="btn-primary"
        onClick={() => window.location.href = '#cardapio'}
      >
        Ver cardápio
      </motion.a>
    </div>
  );
}