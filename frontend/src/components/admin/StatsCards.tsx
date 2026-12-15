'use client';

import { motion } from 'framer-motion';
import { DollarSign, ShoppingBag, Users, TrendingUp } from 'lucide-react';
import { Card } from '../ui/Card';
import { formatCurrency } from '../../lib/utils';
import { cn } from '../../lib/utils';
import type { OrderStats } from '../../types';

interface StatsCardsProps {
  stats: OrderStats | null;
  isLoading?: boolean;
}

const STAT_CONFIG = [
  {
    key: 'totalRevenue',
    label: 'Faturamento Total',
    icon: DollarSign,
    iconBg: 'bg-kaleo-yellow/10',
    iconColor: 'text-kaleo-yellow',
    trend: '+12%',
    trendUp: true,
  },
  {
    key: 'totalOrders',
    label: 'Total de Pedidos',
    icon: ShoppingBag,
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    trend: '+8%',
    trendUp: true,
  },
  {
    key: 'avgTicket',
    label: 'Ticket Médio',
    icon: Users,
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    trend: '+3%',
    trendUp: true,
  },
  {
    key: 'ordersByStatus.PENDENTE',
    label: 'Pedidos Pendentes',
    icon: TrendingUp,
    iconBg: 'bg-yellow-100',
    iconColor: 'text-yellow-600',
    trend: 'Atenção',
    trendUp: false,
  },
] as const;

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
        {STAT_CONFIG.map((config) => (
          <Card key={config.key} className="animate-pulse">
            <div className="h-6 w-3/4 bg-gray-200 rounded mb-4" />
            <div className="h-8 w-1/2 bg-gray-200 rounded" />
            <div className="h-4 w-1/3 bg-gray-200 rounded mt-4" />
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) return null;

  const statValues = {
    totalRevenue: stats.totalRevenue,
    totalOrders: stats.totalOrders,
    avgTicket: stats.avgTicket,
    'ordersByStatus.PENDENTE': stats.ordersByStatus.PENDENTE ?? 0,
  };

  return (
    <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
      {STAT_CONFIG.map((config, index) => {
        const value = statValues[config.key as keyof typeof statValues] ?? 0;
        const isCurrency = config.key === 'totalRevenue' || config.key === 'avgTicket';

        return (
          <motion.div
            key={config.key}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
          >
            <Card className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-body-sm text-gray-500 mb-2">{config.label}</p>
                  <p className="font-bold text-display-sm text-kaleo-black">
                    {isCurrency ? formatCurrency(value) : value.toLocaleString('pt-BR')}
                  </p>
                  <div className="mt-3 flex items-center gap-2">
                    <config.icon
                      className={cn('h-5 w-5', config.iconColor, config.iconBg, 'rounded-lg p-1')}
                    />
                    <span className={cn('text-body-sm font-medium', config.trendUp ? 'text-green-600' : 'text-yellow-600')}>
                      {config.trend} vs mês anterior
                    </span>
                  </div>
                </div>
                <div className={cn('p-2 rounded-xl', config.iconBg)}>
                  <config.icon className={cn('h-6 w-6', config.iconColor)} />
                </div>
              </div>
            </Card>
          </motion.div>
        );
      })}
    </div>
  );
}