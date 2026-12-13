"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildWhatsAppMessage = buildWhatsAppMessage;
exports.buildWhatsAppUrl = buildWhatsAppUrl;
exports.generateOrderWhatsAppLink = generateOrderWhatsAppLink;
const env_1 = require("../config/env");
const PAYMENT_LABELS = {
    PIX: '💳 Pix',
    CARTAO_ENTREGA: '💳 Cartão na entrega',
    DINHEIRO: '💵 Dinheiro',
};
const STATUS_LABELS = {
    PENDENTE: '⏳ Pendente',
    EM_PREPARO: '🍳 Em preparo',
    EM_ENTREGA: '🚚 Em entrega',
    CONCLUIDO: '✅ Concluído',
    CANCELADO: '❌ Cancelado',
};
function formatCurrency(value) {
    const num = typeof value === 'number' ? value : Number(value);
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}
function formatDate(date) {
    return date.toLocaleString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}
function buildWhatsAppMessage(order) {
    const lines = [];
    lines.push('🍕 *NOVO PEDIDO - KALEO PIZZARIA*');
    lines.push('');
    lines.push(`📋 *Pedido:* #${order.id.slice(0, 8).toUpperCase()}`);
    lines.push(`📅 *Data:* ${formatDate(order.createdAt)}`);
    lines.push(`📦 *Status:* ${STATUS_LABELS[order.status] ?? order.status}`);
    lines.push('');
    lines.push('👤 *CLIENTE*');
    lines.push(`Nome: ${order.customerName}`);
    lines.push(`Telefone: ${order.customerPhone}`);
    lines.push('');
    lines.push('📍 *ENDEREÇO DE ENTREGA*');
    lines.push(order.address);
    lines.push('');
    lines.push('🍽️ *ITENS DO PEDIDO*');
    order.items.forEach((item, index) => {
        const itemTotal = Number(item.price) * item.quantity;
        lines.push(`${index + 1}. ${item.product.name}`);
        lines.push(`   Qtd: ${item.quantity} × ${formatCurrency(item.price)} = ${formatCurrency(itemTotal)}`);
        if (item.observation) {
            lines.push(`   📝 Obs: ${item.observation}`);
        }
    });
    lines.push('');
    lines.push('💰 *RESUMO FINANCEIRO*');
    lines.push(`Subtotal: ${formatCurrency(Number(order.total))}`);
    lines.push(`Pagamento: ${PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}`);
    lines.push(`Total: ${formatCurrency(Number(order.total))}`);
    lines.push('');
    lines.push('---');
    lines.push('🍕 Kaleo Pizzaria - Delivery');
    return lines.join('\n');
}
function buildWhatsAppUrl(message) {
    const encoded = encodeURIComponent(message);
    return `https://wa.me/${env_1.env.WHATSAPP_NUMBER}?text=${encoded}`;
}
function generateOrderWhatsAppLink(order) {
    const message = buildWhatsAppMessage(order);
    return buildWhatsAppUrl(message);
}
