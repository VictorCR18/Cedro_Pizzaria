'use client';

import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, Edit, Eye, EyeOff, Package, Plus, RefreshCw, Search, SearchX, Trash2 } from 'lucide-react';
import { isAxiosError } from 'axios';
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
import { Badge } from '../ui/Badge';
import { ProductForm } from './ProductForm';
import { formatCurrency } from '../../lib/utils';
import type { Product, Category } from '../../types';
import { api } from '../../services/api';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/Dialog';

interface ProductTableProps {
  products: Product[];
  categories: Category[];
  isLoading?: boolean;
  isRefreshing?: boolean;
  errorMessage?: string;
  onRefresh: () => void | Promise<void>;
}

type ProductAction = 'availability' | 'delete';

export function ProductTable({
  products,
  categories,
  isLoading,
  isRefreshing,
  errorMessage,
  onRefresh,
}: ProductTableProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const typeFromUrl = searchParams.get('type');
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>(
    typeFromUrl === 'PIZZA' || typeFromUrl === 'GALETO' || typeFromUrl === 'SORVETE' || typeFromUrl === 'BEBIDA'
      ? typeFromUrl
      : 'all'
  );
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [pendingProductActions, setPendingProductActions] = useState<Map<string, ProductAction>>(() => new Map());
  const pendingProductActionsRef = useRef(new Map<string, ProductAction>());
  const isDeleting = deletingProduct
    ? pendingProductActions.get(deletingProduct.id) === 'delete'
    : false;

  const startProductAction = (productId: string, action: ProductAction) => {
    if (pendingProductActionsRef.current.has(productId)) return false;
    const nextActions = new Map(pendingProductActionsRef.current);
    nextActions.set(productId, action);
    pendingProductActionsRef.current = nextActions;
    setPendingProductActions(nextActions);
    return true;
  };

  const finishProductAction = (productId: string) => {
    const nextActions = new Map(pendingProductActionsRef.current);
    nextActions.delete(productId);
    pendingProductActionsRef.current = nextActions;
    setPendingProductActions(nextActions);
  };

  useEffect(() => {
    const type = searchParams.get('type');
    setTypeFilter(
      type === 'PIZZA' || type === 'GALETO' || type === 'SORVETE' || type === 'BEBIDA'
        ? type
        : 'all'
    );
  }, [searchParams]);

  const handleDelete = async (product: Product) => {
    if (!startProductAction(product.id, 'delete')) return;
    try {
      await api.deleteProduct(product.id);
      setDeletingProduct(null);
      await onRefresh();
      toast.success('Produto excluído com sucesso!');
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error) && error.response?.status && error.response.status < 500
        ? error.response.data?.error ?? 'Não foi possível excluir o produto.'
        : 'Não foi possível excluir o produto. Tente novamente.';
      toast.error(message);
    } finally {
      finishProductAction(product.id);
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    if (!startProductAction(product.id, 'availability')) return;
    try {
      await api.updateProduct(product.id, { isAvailable: !product.isAvailable });
      await onRefresh();
      toast.success(
        product.isAvailable ? 'Produto desativado' : 'Produto ativado'
      );
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error) && error.response?.status && error.response.status < 500
        ? error.response.data?.error ?? 'Não foi possível alterar a disponibilidade.'
        : 'Não foi possível alterar a disponibilidade. Tente novamente.';
      toast.error(message);
    } finally {
      finishProductAction(product.id);
    }
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(search.toLowerCase()) ||
      product.description.toLowerCase().includes(search.toLowerCase());
    const matchesType = typeFilter === 'all' || product.category?.type === typeFilter;
    const matchesAvailability =
      availabilityFilter === 'all' ||
      (availabilityFilter === 'available' && product.isAvailable) ||
      (availabilityFilter === 'unavailable' && !product.isAvailable);
    return matchesSearch && matchesType && matchesAvailability;
  });

  const hasFilters = search.trim() !== '' || typeFilter !== 'all' || availabilityFilter !== 'all';
  const clearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setAvailabilityFilter('all');
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('type');
    setSearchParams(nextParams);
  };

  const handleTypeFilterChange = (value: string) => {
    setTypeFilter(value);
    const nextParams = new URLSearchParams(searchParams);
    if (value === 'all') {
      nextParams.delete('type');
    } else {
      nextParams.set('type', value);
    }
    setSearchParams(nextParams);
  };

  const renderActions = (product: Product) => (
    <div className="flex items-center justify-end gap-1">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => { setEditingProduct(product); setIsFormOpen(true); }}
        disabled={pendingProductActions.has(product.id)}
        aria-label={`Editar ${product.name}`}
      >
        <Edit className="h-4 w-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => handleToggleAvailability(product)}
        isLoading={pendingProductActions.get(product.id) === 'availability'}
        disabled={pendingProductActions.has(product.id)}
        aria-label={product.isAvailable ? `Desativar ${product.name}` : `Ativar ${product.name}`}
      >
        {product.isAvailable ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </Button>
      <Button
        variant="ghost"
        size="icon"
        className="text-cedro-red hover:bg-cedro-red-bg"
        onClick={() => setDeletingProduct(product)}
        disabled={pendingProductActions.has(product.id)}
        aria-label={`Excluir ${product.name}`}
      >
        <Trash2 className="h-4 w-4" />
      </Button>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar por nome ou descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-4"
            />
          </div>
          <Select value={typeFilter} onValueChange={handleTypeFilterChange}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              <SelectItem value="PIZZA">Pizzas</SelectItem>
              <SelectItem value="GALETO">Galeto</SelectItem>
              <SelectItem value="SORVETE">Sorvetes</SelectItem>
              <SelectItem value="BEBIDA">Bebidas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={availabilityFilter} onValueChange={(value) => setAvailabilityFilter(value as 'all' | 'available' | 'unavailable')}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Disponibilidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="available">Disponíveis</SelectItem>
              <SelectItem value="unavailable">Indisponíveis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row lg:justify-end">
          <Button
            variant="outline"
            onClick={() => { void onRefresh(); }}
            disabled={isLoading || isRefreshing}
            className="w-full sm:w-auto"
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} aria-hidden="true" />
            Atualizar
          </Button>
          <Button
            onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}
            disabled={isLoading || categories.length === 0}
            title={categories.length === 0 ? 'Cadastre uma categoria antes de criar produtos' : undefined}
            className="w-full sm:w-auto"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Novo produto
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900">
        {errorMessage ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center sm:p-12" role="alert">
            <AlertCircle className="h-9 w-9 text-cedro-red" aria-hidden="true" />
            <div>
              <h2 className="font-semibold text-cedro-black dark:text-gray-100">Não foi possível carregar o catálogo</h2>
              <p className="mt-1 text-body-sm text-gray-500 dark:text-gray-400">{errorMessage}</p>
            </div>
            <Button
              variant="outline"
              onClick={() => { void onRefresh(); }}
              disabled={isRefreshing}
            >
              Tentar novamente
            </Button>
          </div>
        ) : isLoading ? (
          <div className="space-y-3 p-4">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-20 animate-pulse rounded-xl bg-gray-100 dark:bg-gray-800" />
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center gap-3 p-8 text-center sm:p-12">
            {hasFilters ? (
              <SearchX className="h-9 w-9 text-gray-400" aria-hidden="true" />
            ) : (
              <Package className="h-9 w-9 text-cedro-yellow" aria-hidden="true" />
            )}
            <div>
              <h2 className="font-semibold text-cedro-black dark:text-gray-100">
                {products.length === 0 ? 'Seu cardápio ainda está vazio' : 'Nenhum produto encontrado'}
              </h2>
              <p className="mt-1 text-body-sm text-gray-500 dark:text-gray-400">
                {products.length === 0
                  ? 'Cadastre o primeiro produto para começar a montar o cardápio.'
                  : 'Tente ajustar sua busca ou os filtros selecionados.'}
              </p>
            </div>
            {products.length === 0 && categories.length > 0 ? (
              <Button onClick={() => { setEditingProduct(null); setIsFormOpen(true); }}>
                <Plus className="h-4 w-4" aria-hidden="true" />
                Cadastrar primeiro produto
              </Button>
            ) : hasFilters ? (
              <Button variant="ghost" onClick={clearFilters}>Limpar filtros</Button>
            ) : categories.length === 0 ? (
              <div className="space-y-3">
                <p className="text-body-sm text-amber-700">Cadastre uma categoria antes de adicionar produtos.</p>
                <Link to="/admin/categories" className="btn-primary inline-flex gap-2">
                  Cadastrar categoria
                </Link>
              </div>
            ) : null}
          </div>
        ) : (
          <>
            <div className="grid gap-3 p-3 sm:grid-cols-2 lg:hidden">
              {filteredProducts.map((product) => (
                <article key={product.id} className="rounded-xl border border-gray-100 p-3 dark:border-gray-800">
                  <div className="flex gap-3">
                    {product.imageUrl ? (
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="h-20 w-20 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-cedro-yellow/10">
                        <Package className="h-7 w-7 text-cedro-yellow" aria-hidden="true" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-semibold text-cedro-black dark:text-gray-100">{product.name}</h3>
                      <p className="mt-1 line-clamp-2 text-body-sm text-gray-500 dark:text-gray-400">{product.description}</p>
                      <Badge variant="yellow" size="sm" className="mt-2">
                        {product.category?.name ?? 'Sem categoria'}
                      </Badge>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                    <span className="font-semibold text-cedro-black dark:text-gray-100">{formatCurrency(product.price)}</span>
                    <Badge variant={product.isAvailable ? 'green' : 'red'} size="sm">
                      {product.isAvailable ? 'Disponível' : 'Indisponível'}
                    </Badge>
                  </div>
                  <div className="mt-2">{renderActions(product)}</div>
                </article>
              ))}
            </div>

            <div className="hidden lg:block">
              <Table className="min-w-[900px]">
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-24">Imagem</TableHead>
                    <TableHead>Produto</TableHead>
                    <TableHead>Categoria</TableHead>
                    <TableHead className="text-right">Preço</TableHead>
                    <TableHead>Disponibilidade</TableHead>
                    <TableHead className="w-48 text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProducts.map((product) => (
                    <TableRow key={product.id}>
                      <TableCell>
                        {product.imageUrl ? (
                          <img
                            src={product.imageUrl}
                            alt={product.name}
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-cedro-yellow/10">
                            <Package className="h-7 w-7 text-cedro-yellow" aria-hidden="true" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-sm">
                          <p className="font-medium text-cedro-black dark:text-gray-100">{product.name}</p>
                          <p className="line-clamp-1 text-body-sm text-gray-500 dark:text-gray-400">{product.description}</p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="yellow" size="sm">{product.category?.name ?? 'Sem categoria'}</Badge>
                      </TableCell>
                      <TableCell className="text-right font-semibold text-cedro-black dark:text-gray-100">
                        {formatCurrency(product.price)}
                      </TableCell>
                      <TableCell>
                        <Badge variant={product.isAvailable ? 'green' : 'red'} size="sm">
                          {product.isAvailable ? 'Disponível' : 'Indisponível'}
                        </Badge>
                      </TableCell>
                      <TableCell>{renderActions(product)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </>
        )}
      </div>

      {/* Product Form Dialog */}
      <ProductForm
        isOpen={isFormOpen}
        onClose={() => { setIsFormOpen(false); setEditingProduct(null); }}
        onSuccess={onRefresh}
        product={editingProduct}
        categories={categories}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={!!deletingProduct}
        onOpenChange={(open) => {
          if (!open && (!deletingProduct || !pendingProductActionsRef.current.has(deletingProduct.id))) {
            setDeletingProduct(null);
          }
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] sm:w-full">
          <DialogHeader>
            <DialogTitle>Excluir produto</DialogTitle>
          </DialogHeader>
          <p className="text-body text-gray-600 dark:text-gray-300">
            Tem certeza que deseja excluir <strong>{deletingProduct?.name}</strong>?
            Esta ação não pode ser desfeita e a imagem vinculada também será removida.
          </p>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                if (!deletingProduct || !pendingProductActionsRef.current.has(deletingProduct.id)) {
                  setDeletingProduct(null);
                }
              }}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button
              variant="danger"
              onClick={() => { if (deletingProduct) void handleDelete(deletingProduct); }}
              isLoading={isDeleting}
              disabled={isDeleting}
            >
              {isDeleting ? 'Excluindo...' : 'Excluir produto'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}