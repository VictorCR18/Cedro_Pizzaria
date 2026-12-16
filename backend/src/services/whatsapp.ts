import { env } from '../config/env';
import { Prisma } from '@prisma/client';
import http from 'node:http';
import https from 'node:https';

export interface OrderWithItems {
  id: string;
  customerName: string;
  customerPhone: string;
  address: string;
  paymentMethod: string;
  total: Prisma.Decimal;
  status: string;
  createdAt: Date;
  items: Array<{
    id: string;
    quantity: number;
    observation: string | null;
    price: Prisma.Decimal;
    product: {
      name: string;
    };
  }>;
}

interface StatusNotificationOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  status: string;
}

export type WhatsAppNotificationResult = 'sent' | 'skipped' | 'failed';

const PAYMENT_LABELS: Record<string, string> = {
  PIX: '💳 Pix',
  CARTAO_ENTREGA: '💳 Cartão na entrega',
  DINHEIRO: '💵 Dinheiro',
};

const STATUS_LABELS: Record<string, string> = {
  PENDENTE: '⏳ Pendente',
  EM_PREPARO: '🍳 Em preparo',
  EM_ENTREGA: '🚚 Em entrega',
  CONCLUIDO: '✅ Concluído',
  CANCELADO: '❌ Cancelado',
};

function formatCurrency(value: Prisma.Decimal | number): string {
  const num = typeof value === 'number' ? value : Number(value);
  return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function formatDate(date: Date): string {
  return date.toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function buildTrackingUrl(orderId: string): string {
  return `${env.FRONTEND_URL}/pedido/${orderId}`;
}

export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }
  return digits;
}

export function buildWhatsAppMessage(order: OrderWithItems): string {
  const lines: string[] = [];

  lines.push('🍕 *NOVO PEDIDO - CEDRO PIZZARIA*');
  lines.push('');
  lines.push(`📋 *Pedido:* #${order.id.slice(0, 8).toUpperCase()}`);
  lines.push(`📅 *Data:* ${formatDate(order.createdAt)}`);
  lines.push(`📦 *Status:* ${STATUS_LABELS[order.status] ?? order.status}`);
  lines.push(`🔗 *Acompanhe:* ${buildTrackingUrl(order.id)}`);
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
  lines.push('🍕 Cedro Pizzaria - Delivery');

  return lines.join('\n');
}

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  return `https://wa.me/${env.WHATSAPP_NUMBER}?text=${encoded}`;
}

export function generateOrderWhatsAppLink(order: OrderWithItems): string {
  const message = buildWhatsAppMessage(order);
  return buildWhatsAppUrl(message);
}

function postJson(
  url: string,
  headers: Record<string, string>,
  body: unknown,
  timeoutMs = 5000
): Promise<{ statusCode: number; body: string }> {
  return new Promise((resolve, reject) => {
    const target = new URL(url);
    const payload = JSON.stringify(body);
    const client = target.protocol === 'https:' ? https : http;

    const request = client.request(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port || undefined,
        path: `${target.pathname}${target.search}`,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          ...headers,
        },
        timeout: timeoutMs,
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        response.on('end', () => {
          resolve({
            statusCode: response.statusCode ?? 0,
            body: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );

    request.on('timeout', () => request.destroy(new Error('Tempo esgotado ao chamar a WuzAPI')));
    request.on('error', reject);
    request.write(payload);
    request.end();
  });
}

export async function sendOrderStatusNotification(
  order: StatusNotificationOrder
): Promise<WhatsAppNotificationResult> {
  const baseUrl = env.WUZAPI_URL.trim().replace(/\/+$/, '');
  const token = env.WUZAPI_TOKEN.trim();

  if (!baseUrl || !token) {
    return 'skipped';
  }

  const statusLabel = STATUS_LABELS[order.status] ?? order.status;
  const message = [
    `Olá, ${order.customerName}! 👋`,
    '',
    `Seu pedido #${order.id.slice(0, 8).toUpperCase()} na Cedro Pizzaria foi atualizado.`,
    `Status: ${statusLabel}`,
    '',
    `Acompanhe em tempo real: ${buildTrackingUrl(order.id)}`,
  ].join('\n');

  try {
    const response = await postJson(
      `${baseUrl}/chat/send/text`,
      { Token: token },
      { Phone: normalizeWhatsAppPhone(order.customerPhone), Body: message }
    );

    if (response.statusCode < 200 || response.statusCode >= 300) {
      console.error('[WuzAPI] Erro HTTP ao notificar status:', response.statusCode, response.body.slice(0, 200));
      return 'failed';
    }

    let parsed: { success?: boolean } = {};
    try {
      parsed = JSON.parse(response.body) as { success?: boolean };
    } catch {
      parsed = {};
    }

    if (parsed.success === true) {
      return 'sent';
    }

    console.error('[WuzAPI] Resposta inesperada ao notificar status:', response.statusCode, response.body.slice(0, 200));
    return 'failed';
  } catch (error) {
    console.error(
      '[WuzAPI] Falha ao notificar status:',
      error instanceof Error ? error.message : error
    );
    return 'failed';
  }
}
