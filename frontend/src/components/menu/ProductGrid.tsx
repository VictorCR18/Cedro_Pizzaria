'use client';

import { useMemo } from 'react';
import { ProductCard } from './ProductCard';
import { SkeletonProductGrid } from '../ui/Skeleton';
import type { Product } from '../../types';

interface ProductGridProps {
  products: Product[];
  isLoading?: boolean;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  emptyMessage?: string;
}

export function ProductGrid({ products, isLoading, onAddToCart, onViewDetails, emptyMessage = 'Nenhum produto encontrado' }: ProductGridProps) {
  // Produtos disponíveis
  const availableProducts = useMemo(
    () => Array.isArray(products) ? products.filter((p) => p.isAvailable) : [],
    [products]
  );

  if (isLoading) {
    return <SkeletonProductGrid count={8} />;
  }

  if (availableProducts.length === 0) {
    return (
      <div className="col-span-full flex flex-col items-center justify-center py-20 px-4 text-center">
        <div className="w-20 h-20 rounded-full bg-kaleo-yellow/10 flex items-center justify-center mb-6">
          <svg className="h-10 w-10 text-kaleo-yellow/50" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
        </div>
        <h3 className="font-semibold text-body-lg text-kaleo-black mb-2">{emptyMessage}</h3>
        <p className="text-body text-gray-500 max-w-sm">
          Tente ajustar os filtros ou volte mais tarde para ver novidades.
        </p>
      </div>
    );
  }

  return (
    <div
      className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      role="list"
      aria-label="Lista de produtos"
    >
      {availableProducts.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onAddToCart={onAddToCart}
          onViewDetails={onViewDetails}
        />
      ))}
    </div>
  );
}