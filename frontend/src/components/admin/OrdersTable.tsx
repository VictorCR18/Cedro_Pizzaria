'use client';

import { useRef, useState } from 'react';
import { MoreVertical, Search, ArrowUpDown } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '../ui/Table';
import { Button } from '../ui/Button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Input } from '../ui/Input';
import { StatusBadge, getNextStatuses } from './StatusBadge';
import { formatCurrency, formatDate } from '../../lib/utils';
import type { Order, OrderStatus } from '../../types';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/Dialog';

interface OrdersTableProps {
  orders: Order[];
  isLoading?: boolean;
  onRefresh: () => void;
  showRefresh?: boolean;
}

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: 'PENDENTE', label: 'Pendente' },
  { value: 'EM_PREPARO', label: 'Em preparo' },
  { value: 'EM_ENTREGA', label: 'Em entrega' },
  { value: 'CONCLUIDO', label: 'Concluído' },
  { value: 'CANCELADO', label: 'Cancelado' },
];

export function OrdersTable({ orders, isLoading, onRefresh, showRefresh = true }: OrdersTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Order; direction: 'asc' | 'desc' }>({
    key: 'createdAt',
    direction: 'desc',
  });
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [pendingStatus, setPendingStatus] = useState<OrderStatus | null>(null);
  const statusChangeInFlight = useRef(false);

  const filteredOrders = orders
    .filter((order) => {
      const matchesSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customerName.toLowerCase().includes(search.toLowerCase()) ||
        order.customerPhone.includes(search);
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => {
      const aVal = a[sortConfig.key];
      const bVal = b[sortConfig.key];
      if (aVal == null && bVal == null) return 0;
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

  const handleSort = (key: keyof Order) => {
    setSortConfig((prev) => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc',
    }));
  };

  const handleStatusChange = async (order: Order, newStatus: OrderStatus) => {
    if (statusChangeInFlight.current) return;
    statusChangeInFlight.current = true;
    setPendingStatus(newStatus);

    try {
      const updated = await api.updateOrderStatus(order.id, newStatus);
      setEditingOrder(null);
      const label = STATUS_OPTIONS.find((s) => s.value === newStatus)?.label;
      if (updated.whatsappNotification === 'failed') {
        toast.warning(`Status atualizado para ${label}`, {
          description: 'Não foi possível avisar o cliente no WhatsApp.',
        });
      } else {
        toast.success(`Status atualizado para ${label}`);
      }
      onRefresh();
    } catch (error) {
      toast.error('Erro ao atualizar status');
    } finally {
      statusChangeInFlight.current = false;
      setPendingStatus(null);
    }
  };

  const nextStatuses = editingOrder ? getNextStatuses(editingOrder.status) : [];

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative max-w-xs w-full">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar por ID, nome ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-4"
            />
          </div>
          <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value as OrderStatus | 'all')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Todos os status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos</SelectItem>
              {STATUS_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {showRefresh && (
          <Button variant="outline" size="sm" onClick={onRefresh} disabled={isLoading}>
            <ArrowUpDown className="h-4 w-4 mr-2" />
            Atualizar
          </Button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900">
        {isLoading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-100 dark:bg-gray-800" />
              ))}
            </div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">Nenhum pedido encontrado</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-36 cursor-pointer" onClick={() => handleSort('id')}>
                  Pedido <ArrowUpDown className="h-4 w-4 inline ml-1" />
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('customerName')}>
                  Cliente <ArrowUpDown className="h-4 w-4 inline ml-1" />
                </TableHead>
                <TableHead>Itens</TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('total')}>
                  Total <ArrowUpDown className="h-4 w-4 inline ml-1" />
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('status')}>
                  Status <ArrowUpDown className="h-4 w-4 inline ml-1" />
                </TableHead>
                <TableHead className="cursor-pointer" onClick={() => handleSort('createdAt')}>
                  Data <ArrowUpDown className="h-4 w-4 inline ml-1" />
                </TableHead>
                <TableHead className="w-48">Pagamento</TableHead>
                <TableHead className="w-24 text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredOrders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-mono text-body-sm font-medium">
                    #{order.id.slice(0, 8).toUpperCase()}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-cedro-black dark:text-gray-100">{order.customerName}</p>
                      <p className="text-body-sm text-gray-500 dark:text-gray-400">{order.customerPhone}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-body-sm text-gray-600 dark:text-gray-300">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                  </TableCell>
                  <TableCell className="font-semibold text-cedro-black dark:text-gray-100">
                    {formatCurrency(order.total)}
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-body-sm text-gray-600 dark:text-gray-300">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-body-sm capitalize text-gray-600 dark:text-gray-300">
                    {order.paymentMethod.replace('_', ' ').toLowerCase()}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setEditingOrder(order)}
                        aria-label={`Alterar status do pedido ${order.id}`}
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Status Change Dialog */}
      <Dialog
        open={!!editingOrder}
        onOpenChange={(open) => {
          if (!open && !statusChangeInFlight.current) setEditingOrder(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Alterar status do pedido #{editingOrder?.id.slice(0, 8).toUpperCase()}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-body text-gray-600 dark:text-gray-300">
              Status atual:{' '}
              <span className="font-semibold text-cedro-black dark:text-gray-100">{editingOrder?.status}</span>
            </p>
            <p className="text-body-sm text-gray-500 dark:text-gray-400">
              Selecione o novo status:
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {nextStatuses.map((status) => (
                <Button
                  key={status}
                  variant="outline"
                  className="w-full"
                  onClick={() => handleStatusChange(editingOrder!, status)}
                  isLoading={pendingStatus === status}
                  disabled={pendingStatus !== null}
                >
                  {STATUS_OPTIONS.find(s => s.value === status)?.label}
                </Button>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                if (!statusChangeInFlight.current) setEditingOrder(null);
              }}
              disabled={pendingStatus !== null}
            >
              Cancelar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}