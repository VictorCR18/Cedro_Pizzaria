'use client';

import { useEffect, useRef } from 'react';
import { isAxiosError } from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/Select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '../ui/Dialog';
import { categorySchema, type CategoryFormData } from '../../lib/validations';
import { api } from '../../services/api';
import type { Category, CategoryType } from '../../types';
import { getErrorMessage } from '../../lib/utils';

interface CategoryFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void | Promise<void>;
  category?: Category | null;
}

function createSlug(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function CategoryForm({ isOpen, onClose, onSuccess, category }: CategoryFormProps) {
  const isEditing = !!category;
  const submitInFlight = useRef(false);
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: '',
      type: 'PIZZA',
      slug: '',
    },
  });

  const name = watch('name');
  const type = watch('type');

  useEffect(() => {
    if (category) {
      reset({
        name: category.name,
        type: category.type,
        slug: category.slug,
      });
    } else {
      reset({
        name: '',
        type: 'PIZZA',
        slug: '',
      });
    }
  }, [category, reset]);

  useEffect(() => {
    if (!isEditing && name) {
      setValue('slug', createSlug(name), { shouldValidate: true });
    }
  }, [isEditing, name, setValue]);

  const onSubmit = async (data: CategoryFormData) => {
    if (submitInFlight.current) return;
    submitInFlight.current = true;
    try {
      if (isEditing && category) {
        await api.updateCategory(category.id, data);
        toast.success('Categoria atualizada com sucesso!');
      } else {
        await api.createCategory(data);
        toast.success('Categoria criada com sucesso!');
      }
      await onSuccess();
      onClose();
    } catch (error) {
      const message = isAxiosError<{ error?: string }>(error) && error.response?.status && error.response.status < 500
        ? error.response.data?.error ?? 'Não foi possível salvar a categoria.'
        : 'Não foi possível salvar a categoria. Tente novamente.';
      toast.error(message);
    } finally {
      submitInFlight.current = false;
    }
  };

  if (!isOpen) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open && !isSubmitting && !submitInFlight.current) onClose();
      }}
    >
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg sm:w-full">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Editar Categoria' : 'Nova Categoria'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label="Nome *"
            placeholder="Ex: Pizzas doces"
            error={errors.name ? getErrorMessage(errors.name.message, 'Nome inválido') : undefined}
            {...register('name')}
            autoComplete="off"
          />
          <div>
            <label className="label">Tipo *</label>
            <Select
              value={type}
              onValueChange={(value) => setValue('type', value as CategoryType, { shouldValidate: true })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PIZZA">Pizza</SelectItem>
                <SelectItem value="GALETO">Galeto</SelectItem>
                <SelectItem value="SORVETE">Sorvete</SelectItem>
                <SelectItem value="BEBIDA">Bebida</SelectItem>
              </SelectContent>
            </Select>
            {errors.type && <p className="error-message" role="alert">{getErrorMessage(errors.type.message, 'Tipo inválido')}</p>}
          </div>
          <Input
            label="Slug *"
            placeholder="exemplo-de-categoria"
            error={errors.slug ? getErrorMessage(errors.slug.message, 'Slug inválido') : undefined}
            {...register('slug')}
            autoComplete="off"
          />
          <DialogFooter>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                if (!submitInFlight.current) onClose();
              }}
              disabled={isSubmitting}
            >
              Cancelar
            </Button>
            <Button type="submit" isLoading={isSubmitting} disabled={isSubmitting}>
              {isEditing ? 'Salvar alterações' : 'Criar categoria'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
