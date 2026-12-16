"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listProducts = listProducts;
exports.getProduct = getProduct;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
const prisma_1 = require("../lib/prisma");
const productPopularity_1 = require("../lib/productPopularity");
const errorHandler_1 = require("../middleware/errorHandler");
const r2_1 = require("../services/r2");
async function listProducts(req, res) {
    const { categoryId, categoryType, isAvailable, search, sortBy, page = 1, limit = 20 } = req.query;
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
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    const [products, total, productSales] = await Promise.all([
        prisma_1.prisma.product.findMany({
            where,
            include: { category: { select: { id: true, name: true, type: true, slug: true } } },
            orderBy: { name: 'asc' },
            ...(sortBy === 'popular' ? {} : { skip: (page - 1) * limit, take: limit }),
        }),
        prisma_1.prisma.product.count({ where }),
        prisma_1.prisma.orderItem.groupBy({
            by: ['productId'],
            where: {
                order: {
                    is: {
                        createdAt: { gte: thirtyDaysAgo, lte: now },
                        status: { not: 'CANCELADO' },
                    },
                },
            },
            _sum: { quantity: true },
        }),
    ]);
    const bestSellerIds = (0, productPopularity_1.getBestSellerProductIds)(productSales);
    const salesByProductId = new Map(productSales.map((sale) => [sale.productId, sale._sum.quantity ?? 0]));
    const productsWithSales = products.map((product) => ({
        ...product,
        orderedQuantityLast30Days: salesByProductId.get(product.id) ?? 0,
        isBestSeller: bestSellerIds.has(product.id),
    }));
    const data = sortBy === 'popular'
        ? (0, productPopularity_1.rankProductsByPopularity)(productsWithSales, page, limit)
        : productsWithSales;
    res.json({
        data,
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
    // Se a imagem mudou, deleta a antiga do R2 quando ela pertence a este bucket.
    if (data.imageUrl !== undefined && data.imageUrl !== product.imageUrl && product.imageUrl) {
        await (0, r2_1.deleteImage)(product.imageUrl);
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
    // Deleta a imagem do R2 se ela pertencer a este bucket.
    if (product.imageUrl) {
        await (0, r2_1.deleteImage)(product.imageUrl);
    }
    await prisma_1.prisma.product.delete({ where: { id } });
    res.status(204).send();
}
