import { z } from 'zod';

export const createProductSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
    description: z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres').max(500),
    price: z.number().positive('Preço deve ser positivo').max(9999.99),
    imageUrl: z.string().url('URL da imagem inválida').optional().or(z.literal('')),
    categoryId: z.string().uuid('ID da categoria inválido'),
    isAvailable: z.boolean().default(true),
  }),
});

export const updateProductSchema = z.object({
  body: z.object({
    name: z.string().min(2).max(100).optional(),
    description: z.string().min(10).max(500).optional(),
    price: z.number().positive().max(9999.99).optional(),
    imageUrl: z.string().url().optional().or(z.literal('')).nullable(),
    categoryId: z.string().uuid().optional(),
    isAvailable: z.boolean().optional(),
  }),
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export const productParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export const productQuerySchema = z.object({
  query: z.object({
    categoryId: z.string().uuid().optional(),
    categoryType: z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA']).optional(),
    isAvailable: z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
    search: z.string().optional(),
    sortBy: z.enum(['popular']).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
  }),
});

export type CreateProductInput = z.infer<typeof createProductSchema>['body'];
export type UpdateProductInput = z.infer<typeof updateProductSchema>['body'];
export type ProductParams = z.infer<typeof productParamsSchema>['params'];
export type ProductQuery = z.infer<typeof productQuerySchema>['query'];