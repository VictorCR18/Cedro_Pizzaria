'use client';

import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { ProductTable } from '../../components/admin/ProductTable';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

export function AdminProducts() {
  const { checkAuth } = useAuth();
  const { data: productsResponse, isLoading: productsLoading, refetch: refetchProducts } = useProducts({ limit: 100 });
  const { data: categories, isLoading: categoriesLoading } = useCategories();
  const products = productsResponse?.data ?? [];

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!checkAuth()) {
    return null;
  }

  const handleRefresh = async () => {
    await Promise.all([refetchProducts()]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display font-bold text-display-lg text-kaleo-black">Gestão de Produtos</h1>
          <p className="text-body text-gray-500 mt-1">Cadastre, edite e gerencie o cardápio</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefresh} disabled={productsLoading || categoriesLoading}>
            <RefreshCw className={cn('h-4 w-4 mr-2', (productsLoading || categoriesLoading) && 'animate-spin')} />
            Atualizar
          </Button>
        </div>
      </motion.div>

      {/* Products Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <ProductTable
          products={products}
          categories={categories ?? []}
          isLoading={productsLoading || categoriesLoading}
          onRefresh={handleRefresh}
        />
      </motion.div>
    </div>
  );
}