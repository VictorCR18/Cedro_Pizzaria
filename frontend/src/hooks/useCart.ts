import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Product, CartItem } from '../types';
import { formatCurrency } from '../lib/utils';

interface CartState {
  items: CartItem[];
  isOpen: boolean;
  /* deliveryFee: number; // Comentado: taxa de entrega desativada */

  // Actions
  addItem: (product: Product, quantity?: number, observation?: string) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  updateObservation: (productId: string, observation: string) => void;
  clearCart: () => void;
  toggleCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  /* setDeliveryFee: (fee: number) => void; // Comentado: taxa de entrega desativada */

  // Computed
  getItemCount: () => number;
  getSubtotal: () => number;
  getTotal: () => number;
  getFormattedSubtotal: () => string;
  getFormattedTotal: () => string;
  /* getFormattedDeliveryFee: () => string; // Comentado: taxa de entrega desativada */
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      /* deliveryFee: 5.0, // Comentado: taxa de entrega desativada */

      addItem: (product, quantity = 1, observation = '') => {
        set((state) => {
          const existingIndex = state.items.findIndex((item) => item.product.id === product.id);
          if (existingIndex >= 0) {
            const newItems = [...state.items];
            newItems[existingIndex].quantity += quantity;
            if (observation) newItems[existingIndex].observation = observation;
            return { items: newItems };
          }
          return {
            items: [
              ...state.items,
              { product, quantity, observation },
            ],
          };
        });
        get().openCart();
      },

      removeItem: (productId) => {
        set((state) => ({
          items: state.items.filter((item) => item.product.id !== productId),
        }));
      },

      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        }));
      },

      updateObservation: (productId, observation) => {
        set((state) => ({
          items: state.items.map((item) =>
            item.product.id === productId ? { ...item, observation } : item
          ),
        }));
      },

      clearCart: () => set({ items: [] }),

      toggleCart: () => set((state) => ({ isOpen: !state.isOpen })),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),

      /* setDeliveryFee: (fee) => set({ deliveryFee: fee }); // Comentado: taxa de entrega desativada */

      getItemCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () => get().items.reduce((sum, item) => sum + item.product.price * item.quantity, 0),

      getTotal: () => get().getSubtotal(), // Comentado: taxa de entrega desativada

      getFormattedSubtotal: () => formatCurrency(get().getSubtotal()),

      getFormattedTotal: () => formatCurrency(get().getTotal()),

      /* getFormattedDeliveryFee: () => formatCurrency(get().deliveryFee); // Comentado: taxa de entrega desativada */
    }),
    {
      name: 'kaleo-cart',
      partialize: (state) => ({
        items: state.items,
        /* deliveryFee: state.deliveryFee, // Comentado: taxa de entrega desativada */
      }),
    }
  )
);