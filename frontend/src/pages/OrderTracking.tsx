'use client';

import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { isAxiosError } from 'axios';
import {
  ArrowLeft,
  Bike,
  CheckCircle2,
  ChefHat,
  Clock,
  Loader2,
  MessageCircle,
  Package,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/admin/StatusBadge';
import { useOrderTracking } from '../hooks/useOrderTracking';
import { saveOrderId } from '../lib/orderHistory';
import { cn, formatCurrency, formatDate, formatTime } from '../lib/utils';
import type { OrderStatus } from '../types';

const STATUS_LABELS: Record<OrderStatus, string> = {
  PENDENTE: 'Pendente',
  EM_PREPARO: 'Em preparo',
  EM_ENTREGA: 'Em entrega',
  CONCLUIDO: 'Concluído',
  CANCELADO: 'Cancelado',
};

const STEPS = [
  {
    status: 'PENDENTE',
    label: 'Pedido recebido',
    description: 'Recebemos seu pedido e aguardamos a confirmação.',
    icon: Clock,
  },
  {
    status: 'EM_PREPARO',
    label: 'Em preparo',
    description: 'Sua pizza está sendo preparada com carinho.',
    icon: ChefHat,
  },
  {
    status: 'EM_ENTREGA',
    label: 'Em entrega',
    description: 'Seu pedido saiu para entrega.',
    icon: Bike,
  },
  {
    status: 'CONCLUIDO',
    label: 'Concluído',
    description: 'Bom apetite! Seu pedido foi entregue.',
    icon: CheckCircle2,
  },
] as const;

export function OrderTracking() {
  const { id } = useParams<{ id: string }>();
  const prefersReducedMotion = useReducedMotion();
  const { data: order, isLoading, isError, error, refetch, isFetching } = useOrderTracking(id);
  const loadedOrderId = order?.id;
  const previousStatus = useRef<OrderStatus | null>(null);
  const [liveMessage, setLiveMessage] = useState('');

  useEffect(() => {
    previousStatus.current = null;
    setLiveMessage('');
  }, [id]);

  useEffect(() => {
    if (loadedOrderId) saveOrderId(loadedOrderId);
  }, [loadedOrderId]);

  useEffect(() => {
    if (!order) return;

    const previous = previousStatus.current;
    if (previous && previous !== order.status) {
      const label = STATUS_LABELS[order.status];
      setLiveMessage(`Status atualizado para ${label}.`);
      toast.info(`Pedido atualizado: ${label}`, {
        description: 'Acompanhe na página do pedido.',
      });
    }
    previousStatus.current = order.status;
  }, [order]);

  const isNotFound =
    !id || (isError && isAxiosError(error) && error.response?.status === 404);

  const currentIndex = order
    ? STEPS.findIndex((step) => step.status === order.status)
    : -1;

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pb-20 pt-16">
        <Container size="md" className="py-8 sm:py-12">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20" role="status">
              <Loader2 className="h-8 w-8 animate-spin text-cedro-yellow" aria-hidden="true" />
              <p className="mt-3 text-body text-gray-600">Carregando pedido…</p>
            </div>
          ) : isNotFound ? (
            <section
              aria-labelledby="order-not-found-heading"
              className="mx-auto max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-soft"
            >
              <XCircle className="mx-auto h-12 w-12 text-cedro-red" aria-hidden="true" />
              <h1
                id="order-not-found-heading"
                className="mt-4 font-display text-display-sm font-bold text-cedro-black"
              >
                Pedido não encontrado
              </h1>
              <p className="mt-2 text-body text-gray-600">
                Confira se o link está correto ou volte ao cardápio para fazer um novo pedido.
              </p>
              <Link to="/" className="btn-primary mt-6 inline-flex items-center justify-center">
                Voltar ao cardápio
              </Link>
            </section>
          ) : isError || !order ? (
            <section
              aria-labelledby="order-error-heading"
              className="mx-auto max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-soft"
            >
              <XCircle className="mx-auto h-12 w-12 text-cedro-red" aria-hidden="true" />
              <h1
                id="order-error-heading"
                className="mt-4 font-display text-display-sm font-bold text-cedro-black"
              >
                Não foi possível carregar o pedido
              </h1>
              <p role="alert" className="mt-2 text-body text-gray-600">
                Verifique sua conexão e tente novamente.
              </p>
              <Button type="button" variant="primary" className="mt-6" onClick={() => refetch()}>
                Tentar novamente
              </Button>
            </section>
          ) : (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-body-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-cedro-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cedro-yellow"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Voltar ao cardápio
                </Link>
                <Link
                  to="/meus-pedidos"
                  className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-body-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-cedro-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cedro-yellow"
                >
                  <Package className="h-4 w-4" aria-hidden="true" />
                  Meus pedidos
                </Link>
              </div>

              <section
                aria-labelledby="order-tracking-heading"
                className="rounded-2xl border border-gray-100 bg-white p-6 shadow-soft sm:p-8"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-caption font-semibold uppercase tracking-wide text-cedro-yellow-hover">
                      Acompanhe seu pedido
                    </p>
                    <h1
                      id="order-tracking-heading"
                      className="mt-1 font-display text-display-md font-bold text-cedro-black"
                    >
                      Pedido #{order.id.slice(0, 8).toUpperCase()}
                    </h1>
                    <p className="mt-1 text-body-sm text-gray-500">
                      Feito em {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={order.status} className="self-start" />
                </div>

                <div className="mt-6 flex items-baseline justify-between gap-4 rounded-xl bg-gray-50 px-4 py-3">
                  <span className="text-body font-medium text-gray-600">Total do pedido</span>
                  <span className="font-bold text-display-sm text-cedro-yellow">
                    {formatCurrency(order.total)}
                  </span>
                </div>

                <div role="status" aria-live="polite" className="sr-only">
                  {liveMessage}
                </div>

                {order.status === 'CANCELADO' ? (
                  <div
                    role="alert"
                    className="mt-6 flex items-start gap-3 rounded-xl border border-cedro-red/20 bg-cedro-red-bg p-4"
                  >
                    <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-cedro-red" aria-hidden="true" />
                    <div>
                      <h2 className="font-semibold text-body text-cedro-black">
                        Pedido cancelado
                      </h2>
                      <p className="mt-1 text-body-sm text-gray-700">
                        Este pedido foi cancelado. Se tiver dúvidas, fale com a gente pelo WhatsApp.
                      </p>
                    </div>
                  </div>
                ) : (
                  <ol className="mt-8" aria-label="Progresso do pedido">
                    {STEPS.map((step, index) => {
                      const Icon = step.icon;
                      const isDone =
                        currentIndex !== -1 &&
                        (index < currentIndex || order.status === 'CONCLUIDO');
                      const isCurrent = index === currentIndex;
                      const isLast = index === STEPS.length - 1;

                      return (
                        <li key={step.status} className="relative flex gap-4 pb-8 last:pb-0">
                          {!isLast && (
                            <span
                              className={cn(
                                'absolute bottom-0 left-5 top-10 w-0.5 -translate-x-1/2',
                                isDone ? 'bg-cedro-yellow' : 'bg-gray-200'
                              )}
                              aria-hidden="true"
                            />
                          )}
                          <span
                            className={cn(
                              'relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors',
                              isDone
                                ? 'bg-cedro-yellow text-cedro-black'
                                : isCurrent
                                  ? 'border-2 border-cedro-yellow bg-cedro-yellow/10 text-cedro-yellow-hover'
                                  : 'bg-gray-100 text-gray-400'
                            )}
                            aria-hidden="true"
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="pt-1.5">
                            <p
                              aria-current={isCurrent ? 'step' : undefined}
                              className={cn(
                                'font-semibold text-body',
                                isDone || isCurrent ? 'text-cedro-black' : 'text-gray-500'
                              )}
                            >
                              {step.label}
                            </p>
                            <p
                              className={cn(
                                'mt-0.5 text-body-sm',
                                isDone || isCurrent ? 'text-gray-600' : 'text-gray-400'
                              )}
                            >
                              {step.description}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}

                <div className="mt-8 flex flex-col gap-2 border-t border-gray-100 pt-4 text-body-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2">
                    <RefreshCw
                      className={cn('h-4 w-4 text-cedro-yellow', isFetching && 'animate-spin')}
                      aria-hidden="true"
                    />
                    Atualiza automaticamente a cada 10 segundos
                  </p>
                  <p>Última atualização: {formatTime(order.updatedAt)}</p>
                </div>
              </section>

              <aside className="flex flex-col gap-4 rounded-2xl bg-gray-50 p-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-semibold text-body text-cedro-black">Precisa de ajuda?</h2>
                  <p className="mt-1 text-body-sm text-gray-600">
                    Fale com a Cedro Pizzaria pelo WhatsApp.
                  </p>
                </div>
                <a
                  href="https://wa.me/5585999458074"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex shrink-0 items-center justify-center gap-2"
                >
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                  Falar no WhatsApp
                </a>
              </aside>
            </motion.div>
          )}
        </Container>
      </main>

      <Footer />
    </div>
  );
}
