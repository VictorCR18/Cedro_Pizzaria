'use client';

import { useEffect, useRef, useState } from 'react';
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

  const pendingImageIds = useRef(new Set<string>());
  const activePendingImageId = useRef<string | null>(null);
  const submitInFlight = useRef(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const imageUrl = watch('imageUrl');

  const cleanupPendingImages = async (keepId?: string | null) => {
    let failed = false;
    for (const id of [...pendingImageIds.current]) {
      if (id === keepId) continue;
      try {
        await api.deleteUploadedImage(id);
        pendingImageIds.current.delete(id);
      } catch {
        failed = true;
      }
    }
    if (failed) {
      throw new Error('Não foi possível limpar todas as imagens temporárias.');
    }
  };

  const handleImageChange = async (url: string | null, uploadedId?: string) => {
    const previousId = activePendingImageId.current;
    activePendingImageId.current = uploadedId ?? null;
    if (uploadedId) pendingImageIds.current.add(uploadedId);
    setValue('imageUrl', url ?? '', { shouldDirty: true });

    if (previousId && previousId !== uploadedId) {
      try {
        await api.deleteUploadedImage(previousId);
        pendingImageIds.current.delete(previousId);
      } catch (error) {
        if (!uploadedId) throw error;
        toast.error('Não foi possível limpar a imagem anterior. A limpeza será tentada novamente ao salvar ou cancelar.');
      }
    }
  };

  const handleClose = async () => {
    if (isSubmitting || submitInFlight.current || isImageUploading) return;
    try {
      await cleanupPendingImages();
      activePendingImageId.current = null;
      reset();
      onClose();
    } catch {
      toast.error('Não foi possível limpar as imagens temporárias. Tente cancelar novamente.');
    }
  };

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
    if (submitInFlight.current) return;
    submitInFlight.current = true;
    try {
      if (isImageUploading) {
        toast.error('Aguarde o envio da imagem antes de salvar.');
        return;
      }

      const committedImageId = activePendingImageId.current;
      try {
        await cleanupPendingImages(committedImageId);
      } catch {
        toast.error('Não foi possível limpar as imagens substituídas. Tente salvar novamente.');
        return;
      }

      try {
        if (isEditing && product) {
          await api.updateProduct(product.id, data);
          toast.success('Produto atualizado com sucesso!');
        } else {
          await api.createProduct(data);
          toast.success('Produto criado com sucesso!');
        }
        if (committedImageId) pendingImageIds.current.delete(committedImageId);
        activePendingImageId.current = null;
        reset();
        onSuccess();
        onClose();
      } catch (error) {
        const message = isAxiosError<{ error?: string }>(error) && error.response?.status && error.response.status < 500
          ? error.response.data?.error ?? 'Não foi possível salvar o produto.'
          : 'Não foi possível salvar o produto. Tente novamente.';
        toast.error(message);
      }
    } finally {
      submitInFlight.current = false;
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) void handleClose(); }}>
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
              onChange={handleImageChange}
              onUploadingChange={setIsImageUploading}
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
          <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
            <input
              type="checkbox"
              id="isAvailable"
              {...register('isAvailable')}
              className="h-5 w-5 rounded border-gray-300 text-cedro-yellow focus:ring-cedro-yellow"
            />
            <label htmlFor="isAvailable" className="cursor-pointer font-medium text-gray-700 dark:text-gray-200">
              Produto disponível no cardápio
            </label>
          </div>

          {/* Actions */}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={() => void handleClose()} disabled={isSubmitting || isImageUploading}>
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting || isImageUploading}>
              {isEditing ? 'Salvar alterações' : 'Criar produto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}