'use client';

import { motion } from 'framer-motion';
import { OrdersTable } from '../../components/admin/OrdersTable';
import { useOrders } from '../../hooks/useOrders';

export function AdminOrders() {
  const { data: ordersResponse, isLoading, refetch } = useOrders({ limit: 50 });
  const orders = ordersResponse?.data ?? [];

  const handleRefresh = async () => {
    await refetch();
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
          <h1 className="font-display font-bold text-display-lg text-cedro-black dark:text-gray-100">Gestão de Pedidos</h1>
          <p className="mt-1 text-body text-gray-500 dark:text-gray-400">Acompanhe e atualize o status dos pedidos</p>
        </div>
      </motion.div>

      {/* Orders Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <OrdersTable
          orders={orders}
          isLoading={isLoading}
          onRefresh={handleRefresh}
        />
      </motion.div>
    </div>
  );
}