import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import type { CreateCategoryInput, UpdateCategoryInput, CategoryParams } from '../validators/category';

export async function listCategories(_req: Request, res: Response) {
  const [categories, availableProductsByCategory] = await Promise.all([
    prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { products: true } },
      },
    }),
    prisma.product.groupBy({
      by: ['categoryId'],
      where: { isAvailable: true },
      _count: { _all: true },
    }),
  ]);
  const availableProductCounts = new Map(
    availableProductsByCategory.map(({ categoryId, _count }) => [categoryId, _count._all])
  );

  res.json(categories.map((category) => ({
    ...category,
    availableProductCount: availableProductCounts.get(category.id) ?? 0,
  })));
}

export async function getCategory(req: Request<CategoryParams>, res: Response) {
  const { id } = req.params;
  const category = await prisma.category.findUnique({
    where: { id },
    include: { products: { where: { isAvailable: true }, orderBy: { name: 'asc' } } },
  });
  if (!category) throw new AppError('Categoria não encontrada', 404);
  res.json(category);
}

export async function createCategory(req: Request<{}, {}, CreateCategoryInput>, res: Response) {
  const { name, type, slug } = req.body;

  const exists = await prisma.category.findFirst({
    where: { OR: [{ slug }, { name }] },
  });
  if (exists) throw new AppError('Categoria com este nome ou slug já existe', 409);

  const category = await prisma.category.create({
    data: { name, type, slug },
  });
  res.status(201).json(category);
}

export async function updateCategory(req: Request<CategoryParams, {}, UpdateCategoryInput>, res: Response) {
  const { id } = req.params;
  const data = req.body;

  const category = await prisma.category.findUnique({ where: { id } });
  if (!category) throw new AppError('Categoria não encontrada', 404);

  if (data.slug || data.name) {
    const conflict = await prisma.category.findFirst({
      where: {
        OR: [{ slug: data.slug }, { name: data.name }],
        NOT: { id },
      },
    });
    if (conflict) throw new AppError('Categoria com este nome ou slug já existe', 409);
  }

  const updated = await prisma.category.update({ where: { id }, data });
  res.json(updated);
}

export async function deleteCategory(req: Request<CategoryParams>, res: Response) {
  const { id } = req.params;

  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!category) throw new AppError('Categoria não encontrada', 404);

  if (category._count.products > 0) {
    throw new AppError('Não é possível excluir categoria com produtos vinculados', 400);
  }

  await prisma.category.delete({ where: { id } });
  res.status(204).send();
}