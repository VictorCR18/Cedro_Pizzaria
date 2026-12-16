'use client';

import { motion } from 'framer-motion';
import { useQueryClient } from '@tanstack/react-query';
import { ProductTable } from '../../components/admin/ProductTable';
import { useProducts } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';

export function AdminProducts() {
  const queryClient = useQueryClient();
  const {
    data: productsResponse,
    isLoading: productsLoading,
    isFetching: productsFetching,
    isError: productsError,
  } = useProducts({ limit: 50 });
  const {
    data: categories,
    isLoading: categoriesLoading,
    isFetching: categoriesFetching,
    isError: categoriesError,
  } = useCategories();
  const products = productsResponse?.data ?? [];

  const handleRefresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['products'] }),
      queryClient.invalidateQueries({ queryKey: ['categories'] }),
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-1"
      >
        <div>
          <h1 className="font-display font-bold text-display-lg text-cedro-black dark:text-gray-100">Gestão de Produtos</h1>
          <p className="mt-1 text-body text-gray-500 dark:text-gray-400">Cadastre, edite e gerencie o cardápio</p>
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
          isRefreshing={productsFetching || categoriesFetching}
          errorMessage={productsError
            ? 'Não foi possível buscar os produtos. Verifique a conexão com a API.'
            : categoriesError
              ? 'Não foi possível buscar as categorias. Verifique a conexão com a API.'
              : undefined}
          onRefresh={handleRefresh}
        />
      </motion.div>
    </div>
  );
}