'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, TrendingUp } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { StatsCards } from '../../components/admin/StatsCards';
import { SalesChart } from '../../components/admin/SalesChart';
import { OrdersTable } from '../../components/admin/OrdersTable';
import { useAuth } from '../../hooks/useAuth';
import { useAdminStats } from '../../hooks/useAdminStats';
import { useOrders } from '../../hooks/useOrders';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import type { SalesChartPoint } from '../../types';

export function AdminDashboard() {
  const { checkAuth } = useAuth();
  const { data: stats, isLoading: statsLoading, refetch: refetchStats } = useAdminStats();
  const { data: ordersResponse, isLoading: ordersLoading, refetch: refetchOrders } = useOrders({ limit: 10 });
  const orders = ordersResponse?.data ?? [];
  const [chartData, setChartData] = useState<SalesChartPoint[]>([]);
  const [chartLoading, setChartLoading] = useState(true);

  // Verifica auth ao montar
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Carrega gráfico
  useEffect(() => {
    const loadChart = async () => {
      try {
        const data = await api.getSalesChart();
        setChartData(data);
      } catch (error) {
        console.error('Erro ao carregar gráfico:', error);
      } finally {
        setChartLoading(false);
      }
    };
    loadChart();
  }, []);

  const handleRefresh = async () => {
    await Promise.all([refetchStats(), refetchOrders()]);
    const data = await api.getSalesChart();
    setChartData(data);
    toast.success('Dados atualizados');
  };

  if (!checkAuth()) {
    return null; // Será redirecionado pelo ProtectedRoute
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4"
      >
        <div>
          <h1 className="font-display font-bold text-display-lg text-kaleo-black">Dashboard</h1>
          <p className="text-body text-gray-500 mt-1">Visão geral do desempenho da pizzaria</p>
        </div>
        <Button variant="outline" onClick={handleRefresh} disabled={statsLoading || ordersLoading}>
          <RefreshCw className={cn('h-4 w-4 mr-2', (statsLoading || ordersLoading) && 'animate-spin')} />
          Atualizar
        </Button>
      </motion.div>

      {/* Stats Cards */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <StatsCards stats={stats ?? null} isLoading={statsLoading} />
      </motion.div>

      {/* Charts & Recent Orders */}
      <div className="grid gap-8 lg:grid-cols-3">
        {/* Sales Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2"
        >
          <Card className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-semibold text-body-lg text-kaleo-black">Vendas (últimos 30 dias)</h2>
              <div className="flex items-center gap-2">
                <span className="text-body-sm text-gray-500">Receita</span>
                <span className="w-3 h-3 rounded-full bg-kaleo-yellow" />
                <span className="text-body-sm text-gray-500">Pedidos</span>
                <span className="w-3 h-3 rounded-full bg-kaleo-black" />
              </div>
            </div>
            {chartLoading ? (
              <div className="h-[300px] flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-2 border-kaleo-yellow border-t-transparent" />
              </div>
            ) : (
              <SalesChart data={chartData} type="composed" height={300} />
            )}
          </Card>
        </motion.div>

        {/* Quick Stats Sidebar */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <div className="space-y-4">
            <Card className="p-6">
              <h3 className="font-semibold text-body-lg text-kaleo-black mb-4">Status dos Pedidos</h3>
              <div className="space-y-3">
                {stats?.ordersByStatus && Object.entries(stats.ordersByStatus).map(([status, count]) => (
                  <motion.div
                    key={status}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        'w-3 h-3 rounded-full',
                        status === 'PENDENTE' && 'bg-yellow-500',
                        status === 'EM_PREPARO' && 'bg-blue-500',
                        status === 'EM_ENTREGA' && 'bg-purple-500',
                        status === 'CONCLUIDO' && 'bg-green-500',
                        status === 'CANCELADO' && 'bg-red-500',
                      )} />
                      <span className="font-medium text-gray-700 capitalize">{status.toLowerCase().replace('_', ' ')}</span>
                    </div>
                    <span className="font-bold text-body-lg text-kaleo-black">{count}</span>
                  </motion.div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold text-body-lg text-kaleo-black mb-4">Ações Rápidas</h3>
              <div className="space-y-2">
                <a href="/admin/orders" className="btn-outline w-full justify-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Ver todos os pedidos
                </a>
                <a href="/admin/products" className="btn-outline w-full justify-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Gerenciar produtos
                </a>
                <a href="/admin/analytics" className="btn-outline w-full justify-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Ver análises completas
                </a>
              </div>
            </Card>
          </div>
        </motion.div>
      </div>

      {/* Recent Orders */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-body-lg text-kaleo-black">Pedidos Recentes</h2>
          <a href="/admin/orders" className="text-body-sm text-kaleo-yellow hover:text-kaleo-yellow-hover font-medium">
            Ver todos →
          </a>
        </div>
        <OrdersTable
          orders={orders}
          isLoading={ordersLoading}
          onRefresh={handleRefresh}
        />
      </motion.div>
    </div>
  );
}