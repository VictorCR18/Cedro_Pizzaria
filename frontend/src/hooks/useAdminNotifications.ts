import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import { formatCurrency } from '../lib/utils';
import type { AdminNotification, Order } from '../types';

const MAX_READ_IDS = 200;

interface NotificationReadState {
  readIds: string[];
  markAsRead: (id: string) => void;
  markAllAsRead: (ids: string[]) => void;
}

export const useNotificationReadState = create<NotificationReadState>()(
  persist(
    (set) => ({
      readIds: [],
      markAsRead: (id) =>
        set((state) =>
          state.readIds.includes(id)
            ? state
            : { readIds: [...state.readIds, id].slice(-MAX_READ_IDS) }
        ),
      markAllAsRead: (ids) =>
        set((state) => {
          const merged = Array.from(new Set([...state.readIds, ...ids]));
          return { readIds: merged.slice(-MAX_READ_IDS) };
        }),
    }),
    { name: 'cedro-admin-notifications' }
  )
);

function orderToNotification(order: Order): AdminNotification {
  return {
    id: order.id,
    type: 'new-order',
    title: `Novo pedido #${order.id.slice(0, 8).toUpperCase()}`,
    description: `${order.customerName} · ${formatCurrency(order.total)}`,
    createdAt: order.createdAt,
  };
}

export function useAdminNotifications() {
  const query = useQuery({
    queryKey: ['orders', { limit: 50 }],
    queryFn: () => api.getOrders({ limit: 50 }),
    refetchInterval: 30000,
    staleTime: 30000,
  });

  const readIds = useNotificationReadState((state) => state.readIds);
  const markAsRead = useNotificationReadState((state) => state.markAsRead);
  const markAllAsReadForIds = useNotificationReadState((state) => state.markAllAsRead);

  const orders = query.data?.data ?? [];
  const notifications = orders
    .filter((order) => order.status === 'PENDENTE')
    .map(orderToNotification)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map((notification) => ({
      ...notification,
      read: readIds.includes(notification.id),
    }));

  const unreadCount = notifications.filter((notification) => !notification.read).length;

  return {
    notifications,
    unreadCount,
    isLoading: query.isLoading,
    isError: query.isError,
    markAsRead,
    markAllAsRead: () => markAllAsReadForIds(notifications.map((notification) => notification.id)),
  };
}
