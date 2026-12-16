'use client';

import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
} from 'recharts';
import { cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTheme';
import type { SalesChartPoint } from '../../types';

interface SalesChartProps {
  data: SalesChartPoint[];
  type?: 'line' | 'area' | 'bar' | 'composed';
  className?: string;
  height?: number;
  showRevenue?: boolean;
  showOrders?: boolean;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ value: number; name: string; color: string }>; label?: string }) => {
  if (!active || !payload) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="min-w-[160px] rounded-xl border border-gray-100 bg-white p-3 shadow-strong dark:border-gray-700 dark:bg-gray-800 dark:shadow-none"
    >
      <p className="mb-2 font-semibold text-gray-700 dark:text-gray-100">{label}</p>
      {payload.map((entry, index) => (
        <div key={index} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
          <span className="text-body-sm text-gray-600 dark:text-gray-300">{entry.name}:</span>
          <span className="font-semibold text-gray-900 dark:text-gray-100">
            {entry.name === 'Receita'
              ? new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(entry.value)
              : entry.value.toLocaleString('pt-BR')}
          </span>
        </div>
      ))}
    </motion.div>
  );
};

export function SalesChart({
  data,
  type = 'composed',
  className,
  height = 300,
  showRevenue = true,
  showOrders = true,
}: SalesChartProps) {
  const isDark = useTheme((state) => state.isDark);

  if (!data.length) {
    return (
      <div className={cn('flex h-[300px] items-center justify-center rounded-2xl bg-gray-50 dark:bg-gray-800', className)}>
        <div className="text-center text-gray-500 dark:text-gray-400">
          <p className="font-medium">Sem dados para exibir</p>
          <p className="text-body-sm mt-1">Os dados aparecerão conforme os pedidos forem feitos</p>
        </div>
      </div>
    );
  }

  const chartData = data.map((d) => ({
    date: new Date(d.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
    revenue: d.revenue,
    orders: d.orders,
  }));

  const renderChart = () => {
    const commonProps = {
      data: chartData,
      margin: { top: 10, right: 30, left: 0, bottom: 0 },
    };

    switch (type) {
      case 'line':
        return (
          <LineChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#404040' : '#E5E5E5'} vertical={false} />
            <XAxis dataKey="date" stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={(value) => <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{value}</span>} />
            {showRevenue && (
              <Line
                type="monotone"
                dataKey="revenue"
                name="Receita"
                stroke="#FFD700"
                strokeWidth={2.5}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6, strokeWidth: 2 }}
              />
            )}
            {showOrders && (
              <Line
                type="monotone"
                dataKey="orders"
                name="Pedidos"
                stroke={isDark ? '#A3A3A3' : '#1A1A1A'}
                strokeWidth={2.5}
                dot={{ r: 4, strokeWidth: 2 }}
                activeDot={{ r: 6, strokeWidth: 2 }}
                yAxisId={showRevenue ? 'right' : undefined}
              />
            )}
          </LineChart>
        );

      case 'area':
        return (
          <AreaChart {...commonProps}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#FFD700" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#FFD700" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={isDark ? '#A3A3A3' : '#1A1A1A'} stopOpacity={0.15} />
                <stop offset="95%" stopColor={isDark ? '#A3A3A3' : '#1A1A1A'} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#404040' : '#E5E5E5'} vertical={false} />
            <XAxis dataKey="date" stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={(value) => <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{value}</span>} />
            {showRevenue && (
              <Area
                type="monotone"
                dataKey="revenue"
                name="Receita"
                stroke="#FFD700"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#revenueGradient)"
              />
            )}
            {showOrders && (
              <Area
                type="monotone"
                dataKey="orders"
                name="Pedidos"
                stroke={isDark ? '#A3A3A3' : '#1A1A1A'}
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#ordersGradient)"
              />
            )}
          </AreaChart>
        );

      case 'bar':
        return (
          <BarChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#404040' : '#E5E5E5'} vertical={false} />
            <XAxis dataKey="date" stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={(value) => <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{value}</span>} />
            {showRevenue && (
              <Bar
                dataKey="revenue"
                name="Receita"
                fill="#FFD700"
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            )}
            {showOrders && (
              <Bar
                dataKey="orders"
                name="Pedidos"
                fill={isDark ? '#A3A3A3' : '#1A1A1A'}
                radius={[4, 4, 0, 0]}
                maxBarSize={40}
              />
            )}
          </BarChart>
        );

      case 'composed':
      default:
        return (
          <ComposedChart {...commonProps}>
            <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#404040' : '#E5E5E5'} vertical={false} />
            <XAxis dataKey="date" stroke={isDark ? '#A3A3A3' : '#737373'} fontSize={12} tickLine={false} axisLine={false} />
            <YAxis
              yAxisId="left"
              stroke={isDark ? '#A3A3A3' : '#737373'}
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(1)}k` : v}
              orientation="left"
            />
            <YAxis
              yAxisId="right"
              stroke={isDark ? '#A3A3A3' : '#737373'}
              fontSize={12}
              tickLine={false}
              axisLine={false}
              orientation="right"
              hide={!showOrders}
            />
            <Tooltip content={<CustomTooltip />} />
            <Legend formatter={(value) => <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{value}</span>} />
            {showRevenue && (
              <>
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Receita (R$)"
                  stroke="#FFD700"
                  strokeWidth={2}
                  fillOpacity={0.15}
                  fill="#FFD700"
                  yAxisId="left"
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  name="Receita (R$)"
                  stroke="#FFD700"
                  strokeWidth={2.5}
                  dot={{ r: 4, strokeWidth: 2, fill: '#FFD700' }}
                  activeDot={{ r: 6, strokeWidth: 2 }}
                  yAxisId="left"
                />
              </>
            )}
            {showOrders && (
              <Line
                type="monotone"
                dataKey="orders"
                name="Pedidos"
                stroke={isDark ? '#A3A3A3' : '#1A1A1A'}
                strokeWidth={2.5}
                dot={{ r: 4, strokeWidth: 2, fill: isDark ? '#A3A3A3' : '#1A1A1A' }}
                activeDot={{ r: 6, strokeWidth: 2 }}
                yAxisId="right"
              />
            )}
          </ComposedChart>
        );
    }
  };

  return (
    <div className={cn('w-full', className)}>
      <ResponsiveContainer width="100%" height={height}>
        {renderChart()}
      </ResponsiveContainer>
    </div>
  );
}