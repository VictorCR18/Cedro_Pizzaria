'use client';

import { motion } from 'framer-motion';
import { RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { OrdersTable } from '../../components/admin/OrdersTable';
import { useOrders } from '../../hooks/useOrders';
import { useAuth } from '../../hooks/useAuth';
import { cn } from '../../lib/utils';

export function AdminOrders() {
  const { checkAuth } = useAuth();
  const { data: ordersResponse, isLoading, refetch } = useOrders({ limit: 50 });
  const orders = ordersResponse?.data ?? [];

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (!checkAuth()) {
    return null;
  }

  const handleRefresh = async () => {
    await refetch();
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
          <h1 className="font-display font-bold text-display-lg text-kaleo-black">Gestão de Pedidos</h1>
          <p className="text-body text-gray-500 mt-1">Acompanhe e atualize o status dos pedidos</p>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={isLoading}>
          <RefreshCw className={cn('h-4 w-4 mr-2', isLoading && 'animate-spin')} />
          Atualizar
        </Button>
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

// Precisa importar useEffect
import { useEffect } from 'react';