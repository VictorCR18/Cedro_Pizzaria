"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listProducts = listProducts;
exports.getProduct = getProduct;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
const prisma_1 = require("../lib/prisma");
const errorHandler_1 = require("../middleware/errorHandler");
const cloudflare_1 = require("../services/cloudflare");
async function listProducts(req, res) {
    const { categoryId, categoryType, isAvailable, search, page = 1, limit = 20 } = req.query;
    const where = {};
    if (categoryId)
        where.categoryId = categoryId;
    if (categoryType)
        where.category = { type: categoryType };
    if (isAvailable !== undefined)
        where.isAvailable = isAvailable;
    if (search) {
        where.OR = [
            { name: { contains: search, mode: 'insensitive' } },
            { description: { contains: search, mode: 'insensitive' } },
        ];
    }
    const [products, total] = await Promise.all([
        prisma_1.prisma.product.findMany({
            where,
            include: { category: { select: { id: true, name: true, type: true, slug: true } } },
            orderBy: { name: 'asc' },
            skip: (page - 1) * limit,
            take: limit,
        }),
        prisma_1.prisma.product.count({ where }),
    ]);
    res.json({
        data: products,
        pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
        },
    });
}
async function getProduct(req, res) {
    const { id } = req.params;
    const product = await prisma_1.prisma.product.findUnique({
        where: { id },
        include: { category: { select: { id: true, name: true, type: true, slug: true } } },
    });
    if (!product)
        throw new errorHandler_1.AppError('Produto não encontrado', 404);
    res.json(product);
}
async function createProduct(req, res) {
    const { name, description, price, imageUrl, categoryId, isAvailable } = req.body;
    const category = await prisma_1.prisma.category.findUnique({ where: { id: categoryId } });
    if (!category)
        throw new errorHandler_1.AppError('Categoria não encontrada', 404);
    const product = await prisma_1.prisma.product.create({
        data: {
            name,
            description,
            price,
            imageUrl: imageUrl ?? null,
            categoryId,
            isAvailable: isAvailable ?? true,
        },
        include: { category: { select: { id: true, name: true, type: true, slug: true } } },
    });
    res.status(201).json(product);
}
async function updateProduct(req, res) {
    const { id } = req.params;
    const data = req.body;
    const product = await prisma_1.prisma.product.findUnique({ where: { id } });
    if (!product)
        throw new errorHandler_1.AppError('Produto não encontrado', 404);
    if (data.categoryId) {
        const category = await prisma_1.prisma.category.findUnique({ where: { id: data.categoryId } });
        if (!category)
            throw new errorHandler_1.AppError('Categoria não encontrada', 404);
    }
    // Se a imagem mudou, deleta a antiga do Cloudflare
    if (data.imageUrl !== undefined && data.imageUrl !== product.imageUrl && product.imageUrl) {
        try {
            const oldImageId = product.imageUrl.split('/').filter(Boolean).pop();
            if (oldImageId && !oldImageId.includes('.')) {
                await (0, cloudflare_1.deleteImage)(oldImageId);
            }
        }
        catch (error) {
            console.warn('Falha ao deletar imagem antiga:', error);
            // Não falha a requisição por isso
        }
    }
    const updated = await prisma_1.prisma.product.update({
        where: { id },
        data,
        include: { category: { select: { id: true, name: true, type: true, slug: true } } },
    });
    res.json(updated);
}
async function deleteProduct(req, res) {
    const { id } = req.params;
    const product = await prisma_1.prisma.product.findUnique({ where: { id } });
    if (!product)
        throw new errorHandler_1.AppError('Produto não encontrado', 404);
    // Deleta imagem do Cloudflare se existir
    if (product.imageUrl) {
        try {
            const imageId = product.imageUrl.split('/').filter(Boolean).pop();
            if (imageId && !imageId.includes('.')) {
                await (0, cloudflare_1.deleteImage)(imageId);
            }
        }
        catch (error) {
            console.warn('Falha ao deletar imagem do produto:', error);
        }
    }
    await prisma_1.prisma.product.delete({ where: { id } });
    res.status(204).send();
}
