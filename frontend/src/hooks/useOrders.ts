import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { Order, PaginatedResponse } from '../types';

interface UseOrdersParams {
  status?: string;
  page?: number;
  limit?: number;
  startDate?: string;
  endDate?: string;
}

export function useOrders(params: UseOrdersParams = {}) {
  return useQuery({
    queryKey: ['orders', params],
    queryFn: () => api.getOrders(params),
    staleTime: 30 * 1000, // 30 segundos
    placeholderData: (previousData: PaginatedResponse<Order> | undefined) => previousData,
  });
}

export function useOrder(id: string) {
  return useQuery({
    queryKey: ['orders', id],
    queryFn: () => api.getOrder(id),
    enabled: !!id,
  });
}