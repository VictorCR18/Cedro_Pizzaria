import { z } from 'zod';

export const createOrderSchema = z.object({
  body: z.object({
    customerName: z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
    customerPhone: z.string().regex(/^\d{10,11}$/, 'Telefone deve ter 10 ou 11 dígitos (com DDD)'),
    address: z.string().min(10, 'Endereço deve ter pelo menos 10 caracteres').max(300),
    paymentMethod: z.enum(['PIX', 'CARTAO_ENTREGA', 'DINHEIRO'], {
      errorMap: () => ({ message: 'Forma de pagamento deve ser PIX, CARTAO_ENTREGA ou DINHEIRO' }),
    }),
    items: z
      .array(
        z.object({
          productId: z.string().uuid('ID do produto inválido'),
          quantity: z.number().int().positive('Quantidade deve ser positiva').max(50),
          observation: z.string().max(200).optional(),
        })
      )
      .min(1, 'Pedido deve ter pelo menos 1 item'),
    deliveryFee: z.number().nonnegative().default(5.0),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    status: z.enum(['PENDENTE', 'EM_PREPARO', 'EM_ENTREGA', 'CONCLUIDO', 'CANCELADO'], {
      errorMap: () => ({ message: 'Status inválido' }),
    }),
  }),
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export const orderParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid('ID inválido'),
  }),
});

export const orderQuerySchema = z.object({
  query: z.object({
    status: z.enum(['PENDENTE', 'EM_PREPARO', 'EM_ENTREGA', 'CONCLUIDO', 'CANCELADO']).optional(),
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(50).default(20),
    startDate: z.string().datetime().optional(),
    endDate: z.string().datetime().optional(),
  }),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>['body'];
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>['body'];
export type OrderParams = z.infer<typeof orderParamsSchema>['params'];
export type OrderQuery = z.infer<typeof orderQuerySchema>['query'];