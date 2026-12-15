import { useQuery } from '@tanstack/react-query';
import { api } from '../services/api';
import type { Product, PaginatedResponse } from '../types';

interface UseProductsParams {
  categoryId?: string;
  categoryType?: string;
  isAvailable?: boolean;
  search?: string;
  sortBy?: 'popular';
  page?: number;
  limit?: number;
}

export function useProducts(params: UseProductsParams = {}) {
  return useQuery({
    queryKey: ['products', params],
    queryFn: () => api.getProducts(params),
    staleTime: 2 * 60 * 1000, // 2 minutos
    placeholderData: (previousData: PaginatedResponse<Product> | undefined) => previousData,
  });
}

export function useProduct(id: string) {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => api.getProduct(id),
    enabled: !!id,
  });
}

export function useProductsByCategory(categoryId: string) {
  return useQuery({
    queryKey: ['products', 'category', categoryId],
    queryFn: () => api.getProducts({ categoryId, isAvailable: true, limit: 50 }),
    enabled: !!categoryId,
    staleTime: 2 * 60 * 1000,
  });
}