import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { OrderStatus } from '../types';

export const ACTIVE_ORDER_STATUSES: OrderStatus[] = ['PENDENTE', 'EM_PREPARO', 'EM_ENTREGA'];

export function useOrderTracking(id: string | undefined) {
  return useQuery({
    queryKey: ['order-tracking', id],
    queryFn: () => api.getOrderTracking(id!),
    enabled: !!id,
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: (query) => {
      if (query.state.status === 'error') return false;
      const status = query.state.data?.status;
      if (!status) return 10000;
      return ACTIVE_ORDER_STATUSES.includes(status) ? 10000 : false;
    },
  });
}
