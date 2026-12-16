"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productQuerySchema = exports.productParamsSchema = exports.updateProductSchema = exports.createProductSchema = void 0;
const zod_1 = require("zod");
exports.createProductSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(100),
        description: zod_1.z.string().min(10, 'Descrição deve ter pelo menos 10 caracteres').max(500),
        price: zod_1.z.number().positive('Preço deve ser positivo').max(9999.99),
        imageUrl: zod_1.z.string().url('URL da imagem inválida').optional().or(zod_1.z.literal('')),
        categoryId: zod_1.z.string().uuid('ID da categoria inválido'),
        isAvailable: zod_1.z.boolean().default(true),
    }),
});
exports.updateProductSchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2).max(100).optional(),
        description: zod_1.z.string().min(10).max(500).optional(),
        price: zod_1.z.number().positive().max(9999.99).optional(),
        imageUrl: zod_1.z.string().url().optional().or(zod_1.z.literal('')).nullable(),
        categoryId: zod_1.z.string().uuid().optional(),
        isAvailable: zod_1.z.boolean().optional(),
    }),
    params: zod_1.z.object({
        id: zod_1.z.string().uuid('ID inválido'),
    }),
});
exports.productParamsSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().uuid('ID inválido'),
    }),
});
exports.productQuerySchema = zod_1.z.object({
    query: zod_1.z.object({
        categoryId: zod_1.z.string().uuid().optional(),
        categoryType: zod_1.z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA']).optional(),
        isAvailable: zod_1.z.enum(['true', 'false']).transform((value) => value === 'true').optional(),
        search: zod_1.z.string().optional(),
        sortBy: zod_1.z.enum(['popular']).optional(),
        page: zod_1.z.coerce.number().int().positive().default(1),
        limit: zod_1.z.coerce.number().int().positive().max(50).default(20),
    }),
});
