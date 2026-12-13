'use client';

import { useState } from 'react';
import { Search, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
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
  onRefresh: () => void;
}

export function ProductTable({ products, categories, isLoading, onRefresh }: ProductTableProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [availabilityFilter, setAvailabilityFilter] = useState<'all' | 'available' | 'unavailable'>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);

  const handleDelete = async (product: Product) => {
    if (!confirm(`Tem certeza que deseja excluir "${product.name}"?`)) return;
    try {
      await api.deleteProduct(product.id);
      toast.success('Produto excluído com sucesso!');
      onRefresh();
    } catch (error) {
      toast.error('Erro ao excluir produto');
    }
  };

  const handleToggleAvailability = async (product: Product) => {
    try {
      await api.updateProduct(product.id, { isAvailable: !product.isAvailable });
      toast.success(
        product.isAvailable ? 'Produto desativado' : 'Produto ativado'
      );
      onRefresh();
    } catch (error) {
      toast.error('Erro ao alterar disponibilidade');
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

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Buscar por nome ou descrição..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={typeFilter} onValueChange={(value) => setTypeFilter(value)}>
            <SelectTrigger className="w-[160px]">
              <SelectValue placeholder="Tipo" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todos os tipos</SelectItem>
              <SelectItem value="PIZZA">Pizzas</SelectItem>
              <SelectItem value="SORVETE">Sorvetes</SelectItem>
              <SelectItem value="BEBIDA">Bebidas</SelectItem>
            </SelectContent>
          </Select>
          <Select value={availabilityFilter} onValueChange={(value) => setAvailabilityFilter(value as 'all' | 'available' | 'unavailable')}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Disponibilidade" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Todas</SelectItem>
              <SelectItem value="available">Disponíveis</SelectItem>
              <SelectItem value="unavailable">Indisponíveis</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={onRefresh} disabled={isLoading}>
            Atualizar
          </Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
        {isLoading ? (
          <div className="p-8">
            <div className="animate-pulse space-y-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-gray-100" />
              ))}
            </div>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-gray-500">Nenhum produto encontrado</p>
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-24">Imagem</TableHead>
                <TableHead>Produto</TableHead>
                <TableHead>Categoria</TableHead>
                <TableHead className="text-right">Preço</TableHead>
                <TableHead>Disponível</TableHead>
                <TableHead className="w-48">Ações</TableHead>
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
                      <div className="h-16 w-16 rounded-xl bg-kaleo-yellow/10 flex items-center justify-center">
                        <span className="text-2xl">🍕</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-kaleo-black">{product.name}</p>
                      <p className="text-body-sm text-gray-500 line-clamp-1">{product.description}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="yellow" size="sm">
                      {product.category?.name ?? 'Sem categoria'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-semibold text-kaleo-black">
                    {formatCurrency(product.price)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={product.isAvailable ? 'green' : 'red'} size="sm">
                      {product.isAvailable ? 'Sim' : 'Não'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => { setEditingProduct(product); setIsFormOpen(true); }}
                        aria-label={`Editar ${product.name}`}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleAvailability(product)}
                        aria-label={product.isAvailable ? `Desativar ${product.name}` : `Ativar ${product.name}`}
                      >
                        {product.isAvailable ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setDeletingProduct(product)}
                        className="text-kaleo-red hover:bg-kaleo-red-bg"
                        aria-label={`Excluir ${product.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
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
      <Dialog open={!!deletingProduct} onOpenChange={(open) => !open && setDeletingProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Excluir produto</DialogTitle>
          </DialogHeader>
          <p className="text-body text-gray-600">
            Tem certeza que deseja excluir <strong>{deletingProduct?.name}</strong>?
            Esta ação não pode ser desfeita e a imagem será removida do Cloudflare.
          </p>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setDeletingProduct(null)}>
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => { handleDelete(deletingProduct!); setDeletingProduct(null); }}>
              Excluir
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}