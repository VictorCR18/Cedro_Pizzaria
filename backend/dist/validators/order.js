"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.orderQuerySchema = exports.orderParamsSchema = exports.updateOrderStatusSchema = exports.createOrderSchema = void 0;
const zod_1 = require("zod");
exports.createOrderSchema = zod_1.z.object({
    body: zod_1.z.object({
        customerName: zod_1.z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
        customerPhone: zod_1.z.string().regex(/^\d{10,11}$/, 'Telefone deve ter 10 ou 11 dígitos (com DDD)'),
        address: zod_1.z.string().min(10, 'Endereço deve ter pelo menos 10 caracteres').max(300),
        paymentMethod: zod_1.z.enum(['PIX', 'CARTAO_ENTREGA', 'DINHEIRO'], {
            errorMap: () => ({ message: 'Forma de pagamento deve ser PIX, CARTAO_ENTREGA ou DINHEIRO' }),
        }),
        items: zod_1.z
            .array(zod_1.z.object({
            productId: zod_1.z.string().uuid('ID do produto inválido'),
            quantity: zod_1.z.number().int().positive('Quantidade deve ser positiva').max(50),
            observation: zod_1.z.string().max(200).optional(),
        }))
            .min(1, 'Pedido deve ter pelo menos 1 item'),
        deliveryFee: zod_1.z.number().nonnegative().default(5.0),
    }),
});
exports.updateOrderStatusSchema = zod_1.z.object({
    body: zod_1.z.object({
        status: zod_1.z.enum(['PENDENTE', 'EM_PREPARO', 'EM_ENTREGA', 'CONCLUIDO', 'CANCELADO'], {
            errorMap: () => ({ message: 'Status inválido' }),
        }),
    }),
    params: zod_1.z.object({
        id: zod_1.z.string().uuid('ID inválido'),
    }),
});
exports.orderParamsSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().uuid('ID inválido'),
    }),
});
exports.orderQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        status: zod_1.z.enum(['PENDENTE', 'EM_PREPARO', 'EM_ENTREGA', 'CONCLUIDO', 'CANCELADO']).optional(),
        page: zod_1.z.coerce.number().int().positive().default(1),
        limit: zod_1.z.coerce.number().int().positive().max(50).default(20),
        startDate: zod_1.z.string().datetime().optional(),
        endDate: zod_1.z.string().datetime().optional(),
    }),
});
