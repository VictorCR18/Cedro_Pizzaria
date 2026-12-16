'use client';

import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { isAxiosError } from 'axios';
import { AlertCircle, Edit, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../../components/ui/Table';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../../components/ui/Dialog';
import { CategoryForm } from '../../components/admin/CategoryForm';
import { useCategories } from '../../hooks/useCategories';
import { api } from '../../services/api';
import type { Category } from '../../types';

export function AdminCategories() {
  const { data: categories = [], isLoading, isFetching, isError, refetch } = useCategories();
  const [search, setSearch] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteInFlight = useRef(false);

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(search.toLowerCase()) ||
    category.slug.toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditingCategory(null);
    setIsFormOpen(true);
  };

  const openEdit = (category: Category) => {
    setEditingCategory(category);
    setIsFormOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingCategory || deleteInFlight.current) return;
    deleteInFlight.current = true;
    setIsDeleting(true);
    try {
      await api.deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      await refetch();
      toast.success('Categoria excluída com sucesso!');
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error) && error.response?.status && error.response.status < 500
        ? error.response.data?.error ?? 'Não foi possível excluir a categoria.'
        : 'Não foi possível excluir a categoria. Tente novamente.';
      toast.error(message);
    } finally {
      deleteInFlight.current = false;
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <h1 className="font-display font-bold text-display-lg text-cedro-black dark:text-gray-100">Gestão de Categorias</h1>
          <p className="mt-1 text-body text-gray-500 dark:text-gray-400">Cadastre categorias antes de adicionar produtos</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Nova categoria
        </Button>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="space-y-4"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Buscar por nome ou slug..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-4"
            />
          </div>
          <Button variant="outline" onClick={() => void refetch()} disabled={isLoading || isFetching}>
            <RefreshCw className={`mr-2 h-4 w-4 ${isFetching ? 'animate-spin' : ''}`} />
            Atualizar
          </Button>
        </div>

        {isError ? (
          <div className="flex min-h-48 items-center justify-center rounded-2xl border border-cedro-red/20 bg-cedro-red-bg dark:border-red-900 dark:bg-red-950/50">
            <div className="text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-cedro-red" />
              <p className="mt-2 text-body font-medium text-cedro-red">Não foi possível carregar as categorias</p>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nome</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Slug</TableHead>
                  <TableHead>Produtos</TableHead>
                  <TableHead className="w-36 text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow>
                    <TableCell className="h-32 text-center text-gray-500 dark:text-gray-400">Carregando categorias...</TableCell>
                  </TableRow>
                ) : filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell className="h-32 text-center text-gray-500 dark:text-gray-400">
                      {search ? 'Nenhuma categoria encontrada.' : 'Nenhuma categoria cadastrada.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((category) => (
                    <TableRow key={category.id}>
                      <TableCell className="font-medium text-cedro-black dark:text-gray-100">{category.name}</TableCell>
                      <TableCell>
                        <Badge variant="yellow">
                          {category.type === 'PIZZA' ? 'Pizza' : category.type === 'GALETO' ? 'Galeto' : category.type === 'SORVETE' ? 'Sorvete' : 'Bebida'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-gray-500 dark:text-gray-400">{category.slug}</TableCell>
                      <TableCell>{category._count?.products ?? 0}</TableCell>
                      <TableCell>
                        <div className="flex justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => openEdit(category)}
                            aria-label={`Editar ${category.name}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="text-cedro-red hover:bg-cedro-red-bg"
                            onClick={() => setDeletingCategory(category)}
                            aria-label={`Excluir ${category.name}`}
                            disabled={(category._count?.products ?? 0) > 0}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        )}
      </motion.div>

      <CategoryForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={() => { void refetch(); }}
        category={editingCategory}
      />

      <Dialog
        open={!!deletingCategory}
        onOpenChange={(open) => {
          if (!open && !deleteInFlight.current) setDeletingCategory(null);
        }}
      >
        <DialogContent className="w-[calc(100%-2rem)] max-w-md sm:w-full">
          <DialogHeader>
            <DialogTitle>Excluir categoria</DialogTitle>
          </DialogHeader>
          <p className="text-body text-gray-600 dark:text-gray-300">
            Tem certeza que deseja excluir <strong>{deletingCategory?.name}</strong>? Esta ação não pode ser desfeita.
          </p>
          <DialogFooter>
            <Button
              variant="ghost"
              onClick={() => {
                if (!deleteInFlight.current) setDeletingCategory(null);
              }}
              disabled={isDeleting}
            >
              Cancelar
            </Button>
            <Button variant="danger" onClick={() => void handleDelete()} isLoading={isDeleting} disabled={isDeleting}>
              Excluir categoria
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
