'use client';

import { useEffect } from 'react';
import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { ImageUpload } from './ImageUpload';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/Dialog';
import { productSchema, type ProductFormData } from '../../lib/validations';
import { api } from '../../services/api';
import { toast } from 'sonner';
import type { Product, Category } from '../../types';
import { getErrorMessage } from '../../lib/utils';

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  product?: Product | null;
  categories: Category[];
}

export function ProductForm({ isOpen, onClose, onSuccess, product, categories }: ProductFormProps) {
  const isEditing = !!product;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      imageUrl: '',
      categoryId: '',
      isAvailable: true,
    },
  });

  const imageUrl = watch('imageUrl');

  // Preenche formulário ao editar
  useEffect(() => {
    if (product) {
      reset({
        name: product.name,
        description: product.description,
        price: product.price,
        imageUrl: product.imageUrl ?? '',
        categoryId: product.categoryId,
        isAvailable: product.isAvailable,
      });
    } else {
      reset({
        name: '',
        description: '',
        price: 0,
        imageUrl: '',
        categoryId: '',
        isAvailable: true,
      });
    }
  }, [product, reset]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      if (isEditing && product) {
        await api.updateProduct(product.id, data);
        toast.success('Produto atualizado com sucesso!');
      } else {
        await api.createProduct(data);
        toast.success('Produto criado com sucesso!');
      }
      onSuccess();
      onClose();
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error) && error.response?.status && error.response.status < 500
        ? error.response.data?.error ?? 'Não foi possível salvar o produto.'
        : 'Não foi possível salvar o produto. Tente novamente.';
      toast.error(message);
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-y-auto sm:w-full">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Produto' : 'Novo Produto'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Imagem */}
          <div>
            <label className="label">Imagem do produto</label>
            <ImageUpload
              value={imageUrl || null}
              onChange={(url) => setValue('imageUrl', url ?? '')}
              onRemove={() => setValue('imageUrl', '')}
              accept="image/*"
              maxSizeMB={5}
            />
          </div>

          {/* Nome */}
          <Input
            label="Nome *"
            placeholder="Ex: Pizza Margherita"
            error={errors.name ? getErrorMessage(errors.name.message, 'Nome inválido') : undefined}
            {...register('name')}
            autoComplete="off"
          />

          {/* Descrição */}
          <div className="space-y-1.5">
            <label htmlFor="product-description" className="label">Descrição *</label>
            <textarea
              id="product-description"
              {...register('description')}
              className="input min-h-[100px] resize-y"
              placeholder="Descreva os ingredientes e detalhes do produto..."
              aria-invalid={errors.description ? 'true' : 'false'}
            />
            {errors.description && (
              <p className="error-message" role="alert">{getErrorMessage(errors.description.message, 'Descrição inválida')}</p>
            )}
          </div>

          {/* Preço e Categoria */}
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Preço (R$) *"
              type="number"
              step="0.01"
              min="0.01"
              max="9999.99"
              placeholder="29.90"
              error={errors.price ? getErrorMessage(errors.price.message, 'Preço inválido') : undefined}
              {...register('price', { valueAsNumber: true })}
            />
            <div>
              <label className="label">Categoria *</label>
              <Select
                disabled={categories.length === 0}
                onValueChange={(value) => setValue('categoryId', value)}
                value={watch('categoryId')}
              >
                <SelectTrigger className="text-left">
                  <SelectValue placeholder={categories.length ? 'Selecione uma categoria' : 'Nenhuma categoria disponível'} />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name} ({cat.type})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {categories.length === 0 && (
                <p className="mt-1.5 text-body-sm text-amber-700" role="status">
                  Cadastre uma categoria antes de adicionar produtos ao cardápio.
                </p>
              )}
              {errors.categoryId && (
                <p className="error-message" role="alert">{getErrorMessage(errors.categoryId.message, 'Selecione uma categoria')}</p>
              )}
            </div>
          </div>

          {/* Disponibilidade */}
          <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
            <input
              type="checkbox"
              id="isAvailable"
              {...register('isAvailable')}
              className="h-5 w-5 rounded border-gray-300 text-kaleo-yellow focus:ring-kaleo-yellow"
            />
            <label htmlFor="isAvailable" className="font-medium text-gray-700 cursor-pointer">
              Produto disponível no cardápio
            </label>
          </div>

          {/* Actions */}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              {isEditing ? 'Salvar alterações' : 'Criar produto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}