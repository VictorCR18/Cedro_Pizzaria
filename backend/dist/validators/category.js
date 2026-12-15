"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.categoryParamsSchema = exports.updateCategorySchema = exports.createCategorySchema = void 0;
const zod_1 = require("zod");
exports.createCategorySchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2, 'Nome deve ter pelo menos 2 caracteres').max(50),
        type: zod_1.z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA'], {
            errorMap: () => ({ message: 'Tipo deve ser PIZZA, GALETO, SORVETE ou BEBIDA' }),
        }),
        slug: zod_1.z.string().min(2).max(50).regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens'),
    }),
});
exports.updateCategorySchema = zod_1.z.object({
    body: zod_1.z.object({
        name: zod_1.z.string().min(2).max(50).optional(),
        type: zod_1.z.enum(['PIZZA', 'GALETO', 'SORVETE', 'BEBIDA']).optional(),
        slug: zod_1.z.string().min(2).max(50).regex(/^[a-z0-9-]+$/).optional(),
    }),
    params: zod_1.z.object({
        id: zod_1.z.string().uuid('ID inválido'),
    }),
});
exports.categoryParamsSchema = zod_1.z.object({
    params: zod_1.z.object({
        id: zod_1.z.string().uuid('ID inválido'),
    }),
});
