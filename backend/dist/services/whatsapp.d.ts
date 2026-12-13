import { Prisma } from '@prisma/client';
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
export declare function buildWhatsAppMessage(order: OrderWithItems): string;
export declare function buildWhatsAppUrl(message: string): string;
export declare function generateOrderWhatsAppLink(order: OrderWithItems): string;
//# sourceMappingURL=whatsapp.d.ts.map