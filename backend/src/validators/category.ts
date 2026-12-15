import { z } from 'zod';

export const createCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50),
    type: z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA'], {
      errorMap: () => ({ message: 'Tipo deve ser PIZZA, GALETO, SORVETE ou BEBIDA' }),
    }),
    slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
  }),
});

export const updateCategorySchema = z.object({
  body: z.object({
    name: z.string().min(2).max(50).optional(),
    type: z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA']).optional(),
    slug: z.string().min(2).max(50).regex(/^[a-z0-9-]+$/).optional(),
  }),
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export const categoryParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>['body'];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>['body'];
export type CategoryParams = z.infer<typeof categoryParamsSchema>['params'];