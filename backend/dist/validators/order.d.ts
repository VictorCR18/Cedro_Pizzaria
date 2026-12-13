import { z } from 'zod';
export declare const createOrderSchema: z.ZodObject<{
    body: z.ZodObject<{
        customerName: z.ZodString;
        customerPhone: z.ZodString;
        address: z.ZodString;
        paymentMethod: z.ZodEnum<["PIX", "CARTAO_ENTREGA", "DINHEIRO"]>;
        items: z.ZodArray<z.ZodObject<{
            productId: z.ZodString;
            quantity: z.ZodNumber;
            observation: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            productId: string;
            quantity: number;
            observation?: string | undefined;
        }, {
            productId: string;
            quantity: number;
            observation?: string | undefined;
        }>, "many">;
        deliveryFee: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        customerName: string;
        customerPhone: string;
        address: string;
        paymentMethod: "PIX" | "CARTAO_ENTREGA" | "DINHEIRO";
        items: {
            productId: string;
            quantity: number;
            observation?: string | undefined;
        }[];
        deliveryFee: number;
    }, {
        customerName: string;
        customerPhone: string;
        address: string;
        paymentMethod: "PIX" | "CARTAO_ENTREGA" | "DINHEIRO";
        items: {
            productId: string;
            quantity: number;
            observation?: string | undefined;
        }[];
        deliveryFee?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        customerName: string;
        customerPhone: string;
        address: string;
        paymentMethod: "PIX" | "CARTAO_ENTREGA" | "DINHEIRO";
        items: {
            productId: string;
            quantity: number;
            observation?: string | undefined;
        }[];
        deliveryFee: number;
    };
}, {
    body: {
        customerName: string;
        customerPhone: string;
        address: string;
        paymentMethod: "PIX" | "CARTAO_ENTREGA" | "DINHEIRO";
        items: {
            productId: string;
            quantity: number;
            observation?: string | undefined;
        }[];
        deliveryFee?: number | undefined;
    };
}>;
export declare const updateOrderStatusSchema: z.ZodObject<{
    body: z.ZodObject<{
        status: z.ZodEnum<["PENDENTE", "EM_PREPARO", "EM_ENTREGA", "CONCLUIDO", "CANCELADO"]>;
    }, "strip", z.ZodTypeAny, {
        status: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO";
    }, {
        status: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO";
    }>;
    params: z.ZodObject<{
        id: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
    }, {
        id: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: string;
    };
    body: {
        status: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO";
    };
}, {
    params: {
        id: string;
    };
    body: {
        status: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO";
    };
}>;
export declare const orderParamsSchema: z.ZodObject<{
    params: z.ZodObject<{
        id: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
    }, {
        id: string;
    }>;
}, "strip", z.ZodTypeAny, {
    params: {
        id: string;
    };
}, {
    params: {
        id: string;
    };
}>;
export declare const orderQuerySchema: z.ZodObject<{
    query: z.ZodObject<{
        status: z.ZodOptional<z.ZodEnum<["PENDENTE", "EM_PREPARO", "EM_ENTREGA", "CONCLUIDO", "CANCELADO"]>>;
        page: z.ZodDefault<z.ZodNumber>;
        limit: z.ZodDefault<z.ZodNumber>;
        startDate: z.ZodOptional<z.ZodString>;
        endDate: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        page: number;
        limit: number;
        status?: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO" | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    }, {
        status?: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO" | undefined;
        page?: number | undefined;
        limit?: number | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    query: {
        page: number;
        limit: number;
        status?: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO" | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    };
}, {
    query: {
        status?: "PENDENTE" | "EM_PREPARO" | "EM_ENTREGA" | "CONCLUIDO" | "CANCELADO" | undefined;
        page?: number | undefined;
        limit?: number | undefined;
        startDate?: string | undefined;
        endDate?: string | undefined;
    };
}>;
export type CreateOrderInput = z.infer<typeof createOrderSchema>['body'];
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>['body'];
export type OrderParams = z.infer<typeof orderParamsSchema>['params'];
export type OrderQuery = z.infer<typeof orderQuerySchema>['query'];
//# sourceMappingURL=order.d.ts.map