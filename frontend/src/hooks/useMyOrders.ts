import { useQueries, type Query } from '@tanstack/react-query';
import { api } from '../services/api';
import { ACTIVE_ORDER_STATUSES } from './useOrderTracking';
import type { OrderTracking } from '../types';

export function useMyOrders(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: ['order-tracking', id],
      queryFn: () => api.getOrderTracking(id),
      staleTime: 0,
      refetchOnWindowFocus: true,
      refetchInterval: (query: Query<OrderTracking, Error>) => {
        if (query.state.status === 'error') return false;
        const status = query.state.data?.status;
        if (!status) return 10000;
        return ACTIVE_ORDER_STATUSES.includes(status) ? 10000 : false;
      },
    })),
  });
}
