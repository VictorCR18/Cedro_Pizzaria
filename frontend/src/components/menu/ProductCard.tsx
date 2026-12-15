'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Plus, ChevronRight } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';
import { PizzaMark } from '../layout/Logo';
import { Skeleton } from '../ui/Skeleton';
import { formatCurrency } from '../../lib/utils';
import type { Product } from '../../types';

interface ProductCardProps {
  product: Product;
  onAddToCart: (product: Product) => void;
  onViewDetails: (product: Product) => void;
  isLoading?: boolean;
}

export function ProductCard({ product, onAddToCart, onViewDetails, isLoading }: ProductCardProps) {
  if (isLoading) {
    return <SkeletonProductCard />;
  }

  const hasImage = product.imageUrl && product.imageUrl.trim() !== '';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
      className="group"
    >
      <div className="flex h-full flex-col overflow-hidden bg-white transition-transform duration-300 hover:-translate-y-1">
        {/* Imagem */}
        <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
          {hasImage ? (
            <motion.img
              src={product.imageUrl!}
              alt={product.name}
              width={640}
              height={480}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-kaleo-black">
              <PizzaMark className="h-20 w-20" />
            </div>
          )}

          {product.isBestSeller && (
            <Badge variant="yellow" size="sm" className="absolute left-3 top-3 z-10 shadow-sm">
              Mais pedido
            </Badge>
          )}

          {/* Badge de disponibilidade */}
          <AnimatePresence>
            {!product.isAvailable && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute inset-0 bg-black/60 flex items-center justify-center z-10"
              >
                <Badge variant="red" className="text-body">
                  Indisponível
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Quick Add Button */}
          <AnimatePresence>
            {product.isAvailable && (
              <motion.button
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 16 }}
                transition={{ duration: 0.2 }}
                onClick={(e) => {
                  e.stopPropagation();
                  onAddToCart(product);
                }}
                className="absolute bottom-4 right-4 z-20 btn-primary btn-sm"
                aria-label={`Adicionar ${product.name} ao carrinho`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Adicionar</span>
              </motion.button>
            )}
          </AnimatePresence>
        </div>

        {/* Conteúdo */}
        <div className="p-4 flex flex-col flex-1">
          <div className="flex items-start justify-between gap-2 mb-2">
            <h3 className="font-semibold text-body text-kaleo-black line-clamp-1 flex-1 pr-2">
              {product.name}
            </h3>
            <span className="font-bold text-body-lg text-kaleo-black shrink-0">
              {formatCurrency(product.price)}
            </span>
          </div>

          <p className="text-body-sm text-gray-600 line-clamp-2 flex-1 mb-4">
            {product.description}
          </p>

          {/* Categoria e detalhes */}
          <div className="flex items-center gap-2">
            <span className="text-body-sm text-gray-600">{product.category?.name ?? 'Sem categoria'}</span>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => onViewDetails(product)}
              className="ml-auto flex items-center gap-1 text-body-sm font-semibold text-kaleo-black underline underline-offset-4 decoration-kaleo-yellow decoration-2 hover:decoration-kaleo-black"
              aria-label={`Ver detalhes de ${product.name}`}
            >
              Ver detalhes
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </motion.button>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/* ---------- Skeleton ---------- */
function SkeletonProductCard() {
  return (
    <Card variant="default" className="p-0 overflow-hidden">
      <Skeleton variant="image" />
      <div className="p-4 space-y-3">
        <Skeleton variant="text" width="70%" />
        <Skeleton variant="text" width="100%" />
        <Skeleton variant="text" width="100%" />
        <div className="flex items-center justify-between pt-3 ">
          <Skeleton variant="rectangular" width={80} height={24} />
          <Skeleton variant="rectangular" width={100} height={40} />
        </div>
      </div>
    </Card>
  );
}