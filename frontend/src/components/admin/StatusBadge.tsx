'use client';

import { Badge } from '../ui/Badge';
import type { OrderStatus } from '../../types';

const STATUS_CONFIG: Record<OrderStatus, { variant: 'yellow' | 'blue' | 'purple' | 'green' | 'red'; label: string }> = {
  PENDENTE: { variant: 'yellow', label: 'Pendente' },
  EM_PREPARO: { variant: 'blue', label: 'Em preparo' },
  EM_ENTREGA: { variant: 'purple', label: 'Em entrega' },
  CONCLUIDO: { variant: 'green', label: 'Concluído' },
  CANCELADO: { variant: 'red', label: 'Cancelado' },
};

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md';
  className?: string;
}

export function StatusBadge({ status, size = 'md', className }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status] ?? { variant: 'gray', label: status };
  return <Badge variant={config.variant} size={size} className={className}>{config.label}</Badge>;
}

export const STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  PENDENTE: ['EM_PREPARO', 'CANCELADO'],
  EM_PREPARO: ['EM_ENTREGA', 'CANCELADO'],
  EM_ENTREGA: ['CONCLUIDO', 'CANCELADO'],
  CONCLUIDO: [],
  CANCELADO: [],
};

export function getNextStatuses(currentStatus: OrderStatus): OrderStatus[] {
  return STATUS_TRANSITIONS[currentStatus] ?? [];
}

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return getNextStatuses(from).includes(to);
}