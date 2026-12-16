import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma';
import { AppError } from '../middleware/errorHandler';
import { generateOrderWhatsAppLink, sendOrderStatusNotification } from '../services/whatsapp';
import type { CreateOrderInput, UpdateOrderStatusInput, OrderParams, OrderQuery } from '../validators/order';

interface OrderItemWithPrice {
  productId: string;
  quantity: number;
  observation: string | null;
  price: Prisma.Decimal;
}

function calculateOrderTotal(items: OrderItemWithPrice[], deliveryFee: number): number {
  return items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0) + deliveryFee;
}

export async function listOrders(req: Request<{}, {}, {}, OrderQuery>, res: Response) {
  const { status, page = 1, limit = 20, startDate, endDate } = req.query;

  const where: Record<string, unknown> = {};
  if (status) where.status = status;
  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) (where.createdAt as Record<string, Date>).gte = new Date(startDate);
    if (endDate) (where.createdAt as Record<string, Date>).lte = new Date(endDate);
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        items: {
          include: { product: { select: { id: true, name: true } } },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  res.json({
    data: orders,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
}

export async function getOrderTracking(req: Request<OrderParams>, res: Response) {
  const { id } = req.params;
  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      id: true,
      status: true,
      total: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!order) throw new AppError('Pedido não encontrado', 404);

  res.json({
    ...order,
    total: Number(order.total),
  });
}

export async function getOrder(req: Request<OrderParams>, res: Response) {
  const { id } = req.params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: { product: { select: { id: true, name: true, imageUrl: true } } },
      },
    },
  });
  if (!order) throw new AppError('Pedido não encontrado', 404);
  res.json(order);
}

export async function createOrder(req: Request<{}, {}, CreateOrderInput>, res: Response) {
  const { customerName, customerPhone, address, paymentMethod, items, deliveryFee = 5.0 } = req.body;

  // Verifica produtos e busca preços atuais
  const productIds = items.map((i) => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isAvailable: true },
  });

  if (products.length !== productIds.length) {
    const foundIds = new Set(products.map((p) => p.id));
    const missing = productIds.find((id) => !foundIds.has(id));
    throw new AppError(`Produto indisponível ou não encontrado: ${missing}`, 400);
  }

  // Mapa de preços atuais
  const priceMap = new Map(products.map((p) => [p.id, p.price]));

  // Congela preços no momento do pedido
  const orderItems: OrderItemWithPrice[] = items.map((item) => ({
    productId: item.productId,
    quantity: item.quantity,
    observation: item.observation ?? null,
    price: priceMap.get(item.productId)!,
  }));

  const total = calculateOrderTotal(orderItems, deliveryFee);

  const order = await prisma.order.create({
    data: {
      customerName,
      customerPhone,
      address,
      paymentMethod,
      total,
      items: { create: orderItems },
    },
    include: {
      items: { include: { product: { select: { id: true, name: true } } } },
    },
  });

  // Gera link do WhatsApp
  const whatsappUrl = generateOrderWhatsAppLink(order as any);

  res.status(201).json({
    ...order,
    whatsappUrl,
  });
}

export async function updateOrderStatus(req: Request<OrderParams, {}, UpdateOrderStatusInput>, res: Response) {
  const { id } = req.params;
  const { status } = req.body;

  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) throw new AppError('Pedido não encontrado', 404);

  // Validação de transição de status (opcional, mas boa prática)
  const validTransitions: Record<string, string[]> = {
    PENDENTE: ['EM_PREPARO', 'CANCELADO'],
    EM_PREPARO: ['EM_ENTREGA', 'CANCELADO'],
    EM_ENTREGA: ['CONCLUIDO', 'CANCELADO'],
    CONCLUIDO: [],
    CANCELADO: [],
  };

  if (!validTransitions[order.status]?.includes(status) && order.status !== status) {
    throw new AppError(`Transição inválida: ${order.status} → ${status}`, 400);
  }

  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    include: {
      items: { include: { product: { select: { id: true, name: true } } } },
    },
  });

  const statusChanged = order.status !== updated.status;
  const whatsappNotification = statusChanged
    ? await sendOrderStatusNotification({
        id: updated.id,
        customerName: updated.customerName,
        customerPhone: updated.customerPhone,
        status: updated.status,
      })
    : 'skipped';

  res.json({ ...updated, whatsappNotification });
}

export async function getOrderStats(_req: Request, res: Response) {
  const [totalRevenue, totalOrders, avgTicket, ordersByStatus] = await Promise.all([
    prisma.order.aggregate({
      where: { status: { not: 'CANCELADO' } },
      _sum: { total: true },
    }),
    prisma.order.count({ where: { status: { not: 'CANCELADO' } } }),
    prisma.order.aggregate({
      where: { status: { not: 'CANCELADO' } },
      _avg: { total: true },
    }),
    prisma.order.groupBy({
      by: ['status'],
      _count: { id: true },
    }),
  ]);

  res.json({
    totalRevenue: Number(totalRevenue._sum.total ?? 0),
    totalOrders,
    avgTicket: Number(avgTicket._avg.total ?? 0),
    ordersByStatus: ordersByStatus.reduce((acc, item) => {
      acc[item.status] = item._count.id;
      return acc;
    }, {} as Record<string, number>),
  });
}

export async function getSalesChart(_req: Request, res: Response) {
  // Últimos 30 dias
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const orders = await prisma.order.findMany({
    where: {
      createdAt: { gte: thirtyDaysAgo },
      status: { not: 'CANCELADO' },
    },
    select: { createdAt: true, total: true },
    orderBy: { createdAt: 'asc' },
  });

  // Agrupa por dia
  const byDay: Record<string, { orders: number; revenue: number }> = {};
  orders.forEach((order) => {
    const day = order.createdAt.toISOString().split('T')[0];
    if (!byDay[day]) byDay[day] = { orders: 0, revenue: 0 };
    byDay[day].orders += 1;
    byDay[day].revenue += Number(order.total);
  });

  // Preenche dias sem pedidos
  const chartData = [];
  for (let d = new Date(thirtyDaysAgo); d <= new Date(); d.setDate(d.getDate() + 1)) {
    const day = d.toISOString().split('T')[0];
    chartData.push({
      date: day,
      orders: byDay[day]?.orders ?? 0,
      revenue: byDay[day]?.revenue ?? 0,
    });
  }

  res.json(chartData);
}