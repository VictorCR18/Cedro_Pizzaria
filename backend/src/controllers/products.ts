import { Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { deleteImage } from '../services/cloudflare';
import type { CreateProductInput, UpdateProductInput, ProductParams, ProductQuery } from '../validators/product';

export async function listProducts(req: Request<{}, {}, {}, ProductQuery>, res: Response) {
  const { categoryId, categoryType, isAvailable, search, page = 1, limit = 20 } = req.query;

  const where: Record<string, unknown> = {};

  if (categoryId) where.categoryId = categoryId;
  if (categoryType) where.category = { type: categoryType };
  if (isAvailable !== undefined) where.isAvailable = isAvailable;
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: { category: { select: { id: true, name: true, type: true, slug: true } } },
      orderBy: { name: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.product.count({ where }),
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

export async function getProduct(req: Request<ProductParams>, res: Response) {
  const { id } = req.params;
  const product = await prisma.product.findUnique({
    where: { id },
    include: { category: { select: { id: true, name: true, type: true, slug: true } } },
  });
  if (!product) throw new AppError('Produto não encontrado', 404);
  res.json(product);
}

export async function createProduct(req: Request<{}, {}, CreateProductInput>, res: Response) {
  const { name, description, price, imageUrl, categoryId, isAvailable } = req.body;

  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new AppError('Categoria não encontrada', 404);

  const product = await prisma.product.create({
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

export async function updateProduct(req: Request<ProductParams, {}, UpdateProductInput>, res: Response) {
  const { id } = req.params;
  const data = req.body;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError('Produto não encontrado', 404);

  if (data.categoryId) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new AppError('Categoria não encontrada', 404);
  }

  // Se a imagem mudou, deleta a antiga do Cloudflare
  if (data.imageUrl !== undefined && data.imageUrl !== product.imageUrl && product.imageUrl) {
    try {
      const oldImageId = product.imageUrl.split('/').filter(Boolean).pop();
      if (oldImageId && !oldImageId.includes('.')) {
        await deleteImage(oldImageId);
      }
    } catch (error) {
      console.warn('Falha ao deletar imagem antiga:', error);
      // Não falha a requisição por isso
    }
  }

  const updated = await prisma.product.update({
    where: { id },
    data,
    include: { category: { select: { id: true, name: true, type: true, slug: true } } },
  });
  res.json(updated);
}

export async function deleteProduct(req: Request<ProductParams>, res: Response) {
  const { id } = req.params;

  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new AppError('Produto não encontrado', 404);

  // Deleta imagem do Cloudflare se existir
  if (product.imageUrl) {
    try {
      const imageId = product.imageUrl.split('/').filter(Boolean).pop();
      if (imageId && !imageId.includes('.')) {
        await deleteImage(imageId);
      }
    } catch (error) {
      console.warn('Falha ao deletar imagem do produto:', error);
    }
  }

  await prisma.product.delete({ where: { id } });
  res.status(204).send();
}