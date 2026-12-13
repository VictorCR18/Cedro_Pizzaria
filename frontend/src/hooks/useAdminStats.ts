import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export function useAdminStats() {
  return useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: () => api.getOrderStats(),
    staleTime: 30 * 1000, // 30 segundos
    refetchOnWindowFocus: true,
  });
}

export function useSalesChart() {
  return useQuery({
    queryKey: ['admin', 'salesChart'],
    queryFn: () => api.getSalesChart(),
    staleTime: 60 * 1000, // 1 minuto
  });
}