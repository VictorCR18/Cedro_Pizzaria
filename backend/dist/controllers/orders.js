"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listOrders = listOrders;
exports.getOrder = getOrder;
exports.createOrder = createOrder;
exports.updateOrderStatus = updateOrderStatus;
exports.getOrderStats = getOrderStats;
exports.getSalesChart = getSalesChart;
const prisma_1 = require("../lib/prisma");
const errorHandler_1 = require("../middleware/errorHandler");
const whatsapp_1 = require("../services/whatsapp");
function calculateOrderTotal(items, deliveryFee) {
    return items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0) + deliveryFee;
}
async function listOrders(req, res) {
    const { status, page = 1, limit = 20, startDate, endDate } = req.query;
    const where = {};
    if (status)
        where.status = status;
    if (startDate || endDate) {
        where.createdAt = {};
        if (startDate)
            where.createdAt.gte = new Date(startDate);
        if (endDate)
            where.createdAt.lte = new Date(endDate);
    }
    const [orders, total] = await Promise.all([
        prisma_1.prisma.order.findMany({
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
        prisma_1.prisma.order.count({ where }),
    ]);
    res.json({
        data: orders,
        pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
}
async function getOrder(req, res) {
    const { id } = req.params;
    const order = await prisma_1.prisma.order.findUnique({
        where: { id },
        include: {
            items: {
                include: { product: { select: { id: true, name: true, imageUrl: true } } },
            },
        },
    });
    if (!order)
        throw new errorHandler_1.AppError('Pedido não encontrado', 404);
    res.json(order);
}
async function createOrder(req, res) {
    const { customerName, customerPhone, address, paymentMethod, items, deliveryFee = 5.0 } = req.body;
    // Verifica produtos e busca preços atuais
    const productIds = items.map((i) => i.productId);
    const products = await prisma_1.prisma.product.findMany({
        where: { id: { in: productIds }, isAvailable: true },
    });
    if (products.length !== productIds.length) {
        const foundIds = new Set(products.map((p) => p.id));
        const missing = productIds.find((id) => !foundIds.has(id));
        throw new errorHandler_1.AppError(`Produto indisponível ou não encontrado: ${missing}`, 400);
    }
    // Mapa de preços atuais
    const priceMap = new Map(products.map((p) => [p.id, p.price]));
    // Congela preços no momento do pedido
    const orderItems = items.map((item) => ({
        productId: item.productId,
        quantity: item.quantity,
        observation: item.observation ?? null,
        price: priceMap.get(item.productId),
    }));
    const total = calculateOrderTotal(orderItems, deliveryFee);
    const order = await prisma_1.prisma.order.create({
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
    const whatsappUrl = (0, whatsapp_1.generateOrderWhatsAppLink)(order);
    res.status(201).json({
        ...order,
        whatsappUrl,
    });
}
async function updateOrderStatus(req, res) {
    const { id } = req.params;
    const { status } = req.body;
    const order = await prisma_1.prisma.order.findUnique({ where: { id } });
    if (!order)
        throw new errorHandler_1.AppError('Pedido não encontrado', 404);
    // Validação de transição de status (opcional, mas boa prática)
    const validTransitions = {
        PENDENTE: ['EM_PREPARO', 'CANCELADO'],
        EM_PREPARO: ['EM_ENTREGA', 'CANCELADO'],
        EM_ENTREGA: ['CONCLUIDO', 'CANCELADO'],
        CONCLUIDO: [],
        CANCELADO: [],
    };
    if (!validTransitions[order.status]?.includes(status) && order.status !== status) {
        throw new errorHandler_1.AppError(`Transição inválida: ${order.status} → ${status}`, 400);
    }
    const updated = await prisma_1.prisma.order.update({
        where: { id },
        data: { status },
        include: {
            items: { include: { product: { select: { id: true, name: true } } } },
        },
    });
    res.json(updated);
}
async function getOrderStats(_req, res) {
    const [totalRevenue, totalOrders, avgTicket, ordersByStatus] = await Promise.all([
        prisma_1.prisma.order.aggregate({
            where: { status: { not: 'CANCELADO' } },
            _sum: { total: true },
        }),
        prisma_1.prisma.order.count({ where: { status: { not: 'CANCELADO' } } }),
        prisma_1.prisma.order.aggregate({
            where: { status: { not: 'CANCELADO' } },
            _avg: { total: true },
        }),
        prisma_1.prisma.order.groupBy({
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
        }, {}),
    });
}
async function getSalesChart(_req, res) {
    // Últimos 30 dias
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const orders = await prisma_1.prisma.order.findMany({
        where: {
            createdAt: { gte: thirtyDaysAgo },
            status: { not: 'CANCELADO' },
        },
        select: { createdAt: true, total: true },
        orderBy: { createdAt: 'asc' },
    });
    // Agrupa por dia
    const byDay = {};
    orders.forEach((order) => {
        const day = order.createdAt.toISOString().split('T')[0];
        if (!byDay[day])
            byDay[day] = { orders: 0, revenue: 0 };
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
