import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';

export function useCategories() {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => api.getCategories(),
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export function useCategory(id: string) {
  return useQuery({
    queryKey: ['categories', id],
    queryFn: () => api.getCategory(id),
    enabled: !!id,
  });
}