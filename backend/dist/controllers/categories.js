"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listCategories = listCategories;
exports.getCategory = getCategory;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const prisma_1 = require("../lib/prisma");
const errorHandler_1 = require("../middleware/errorHandler");
async function listCategories(_req, res) {
    const [categories, availableProductsByCategory] = await Promise.all([
        prisma_1.prisma.category.findMany({
            orderBy: { name: 'asc' },
            include: {
                _count: { select: { products: true } },
            },
        }),
        prisma_1.prisma.product.groupBy({
            by: ['categoryId'],
            where: { isAvailable: true },
            _count: { _all: true },
        }),
    ]);
    const availableProductCounts = new Map(availableProductsByCategory.map(({ categoryId, _count }) => [categoryId, _count._all]));
    res.json(categories.map((category) => ({
        ...category,
        availableProductCount: availableProductCounts.get(category.id) ?? 0,
    })));
}
async function getCategory(req, res) {
    const { id } = req.params;
    const category = await prisma_1.prisma.category.findUnique({
        where: { id },
        include: { products: { where: { isAvailable: true }, orderBy: { name: 'asc' } } },
    });
    if (!category)
        throw new errorHandler_1.AppError('Categoria não encontrada', 404);
    res.json(category);
}
async function createCategory(req, res) {
    const { name, type, slug } = req.body;
    const exists = await prisma_1.prisma.category.findFirst({
        where: { OR: [{ slug }, { name }] },
    });
    if (exists)
        throw new errorHandler_1.AppError('Categoria com este nome ou slug já existe', 409);
    const category = await prisma_1.prisma.category.create({
        data: { name, type, slug },
    });
    res.status(201).json(category);
}
async function updateCategory(req, res) {
    const { id } = req.params;
    const data = req.body;
    const category = await prisma_1.prisma.category.findUnique({ where: { id } });
    if (!category)
        throw new errorHandler_1.AppError('Categoria não encontrada', 404);
    if (data.slug || data.name) {
        const conflict = await prisma_1.prisma.category.findFirst({
            where: {
                OR: [{ slug: data.slug }, { name: data.name }],
                NOT: { id },
            },
        });
        if (conflict)
            throw new errorHandler_1.AppError('Categoria com este nome ou slug já existe', 409);
    }
    const updated = await prisma_1.prisma.category.update({ where: { id }, data });
    res.json(updated);
}
async function deleteCategory(req, res) {
    const { id } = req.params;
    const category = await prisma_1.prisma.category.findUnique({
        where: { id },
        include: { _count: { select: { products: true } } },
    });
    if (!category)
        throw new errorHandler_1.AppError('Categoria não encontrada', 404);
    if (category._count.products > 0) {
        throw new errorHandler_1.AppError('Não é possível excluir categoria com produtos vinculados', 400);
    }
    await prisma_1.prisma.category.delete({ where: { id } });
    res.status(204).send();
}
