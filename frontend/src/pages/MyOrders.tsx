'use client';

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { ArrowLeft, ChevronRight, Loader2, Package, RefreshCw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Container } from '../components/layout/Container';
import { Button } from '../components/ui/Button';
import { StatusBadge } from '../components/admin/StatusBadge';
import { useMyOrders } from '../hooks/useMyOrders';
import { clearOrderHistory, getOrderIds, removeOrderId } from '../lib/orderHistory';
import { formatCurrency, formatDate } from '../lib/utils';

export function MyOrders() {
  const [ids, setIds] = useState<string[]>(() => getOrderIds());
  const results = useMyOrders(ids);

  const handleRemove = (id: string) => {
    setIds(removeOrderId(id));
  };

  const handleClear = () => {
    if (!window.confirm('Limpar todos os pedidos salvos neste navegador?')) return;

    clearOrderHistory();
    setIds([]);
    toast.success('Histórico limpo');
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <main className="pb-20 pt-16">
        <Container size="md" className="py-8 sm:py-12">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-body-sm font-medium text-gray-600 transition-colors hover:bg-gray-100 hover:text-cedro-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cedro-yellow"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Voltar ao cardápio
          </Link>

          <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-caption font-semibold uppercase tracking-wide text-cedro-yellow-hover">
                Seus pedidos
              </p>
              <h1 className="mt-1 font-display text-display-md font-bold text-cedro-black">
                Meus pedidos
              </h1>
              <p className="mt-1 text-body-sm text-gray-500">
                Pedidos feitos neste navegador. Os que estão em andamento atualizam sozinhos.
              </p>
            </div>

            {ids.length > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleClear}
                className="self-start sm:self-auto"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Limpar histórico
              </Button>
            )}
          </div>

          {ids.length === 0 ? (
            <section
              aria-labelledby="no-orders-heading"
              className="mx-auto mt-8 max-w-md rounded-2xl border border-gray-100 bg-white p-8 text-center shadow-soft"
            >
              <Package className="mx-auto h-12 w-12 text-cedro-yellow" aria-hidden="true" />
              <h2
                id="no-orders-heading"
                className="mt-4 font-display text-display-sm font-bold text-cedro-black"
              >
                Nenhum pedido salvo
              </h2>
              <p className="mt-2 text-body text-gray-600">
                Quando você fizer um pedido, ele aparece aqui para acompanhar o status.
              </p>
              <Link to="/" className="btn-primary mt-6 inline-flex items-center justify-center">
                Ver cardápio
              </Link>
            </section>
          ) : (
            <ul className="mt-8 space-y-4" role="list">
              {ids.map((id, index) => {
                const result = results[index];
                const order = result?.data;
                const isNotFound =
                  result?.isError &&
                  isAxiosError(result.error) &&
                  result.error.response?.status === 404;
                const code = id.slice(0, 8).toUpperCase();

                return (
                  <li
                    key={id}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-soft transition-shadow hover:shadow-medium sm:p-6"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        {result?.isLoading ? (
                          <div className="flex items-center gap-2 text-body text-gray-500" role="status">
                            <Loader2 className="h-4 w-4 animate-spin text-cedro-yellow" aria-hidden="true" />
                            Carregando pedido…
                          </div>
                        ) : order ? (
                          <>
                            <div className="flex flex-wrap items-center gap-3">
                              <h2 className="font-display text-display-sm font-bold text-cedro-black">
                                Pedido #{code}
                              </h2>
                              <StatusBadge status={order.status} size="sm" />
                            </div>
                            <p className="mt-1 text-body-sm text-gray-500">
                              Feito em {formatDate(order.createdAt)}
                            </p>
                            <p className="mt-3 text-body-sm text-gray-600">
                              Total:{' '}
                              <span className="font-semibold text-cedro-black">
                                {formatCurrency(order.total)}
                              </span>
                            </p>
                          </>
                        ) : isNotFound ? (
                          <>
                            <h2 className="font-display text-display-sm font-bold text-cedro-black">
                              Pedido indisponível
                            </h2>
                            <p className="mt-1 text-body-sm text-gray-500">
                              O pedido #{code} não foi encontrado. Ele pode ter sido removido.
                            </p>
                          </>
                        ) : (
                          <>
                            <h2 className="font-display text-display-sm font-bold text-cedro-black">
                              Não foi possível carregar
                            </h2>
                            <p className="mt-1 text-body-sm text-gray-500">
                              Verifique sua conexão e tente novamente.
                            </p>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="mt-3"
                              onClick={() => result?.refetch()}
                            >
                              <RefreshCw className="h-4 w-4" aria-hidden="true" />
                              Tentar novamente
                            </Button>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleRemove(id)}
                        aria-label={`Remover pedido ${code} da lista`}
                        title="Remover da lista"
                        className="shrink-0 rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-cedro-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cedro-yellow"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    {order && (
                      <Link
                        to={`/pedido/${order.id}`}
                        className="mt-4 inline-flex items-center gap-1 text-body-sm font-semibold text-cedro-yellow-hover transition-colors hover:text-cedro-black"
                      >
                        Acompanhar pedido
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </Container>
      </main>

      <Footer />
    </div>
  );
}
