import { z } from 'zod';
export declare const createProductSchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodString;
        description: z.ZodString;
        price: z.ZodNumber;
        imageUrl: z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>;
        categoryId: z.ZodString;
        isAvailable: z.ZodDefault<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        name: string;
        isAvailable: boolean;
        description: string;
        price: number;
        categoryId: string;
        imageUrl?: string | undefined;
    }, {
        name: string;
        description: string;
        price: number;
        categoryId: string;
        isAvailable?: boolean | undefined;
        imageUrl?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name: string;
        isAvailable: boolean;
        description: string;
        price: number;
        categoryId: string;
        imageUrl?: string | undefined;
    };
}, {
    body: {
        name: string;
        description: string;
        price: number;
        categoryId: string;
        isAvailable?: boolean | undefined;
        imageUrl?: string | undefined;
    };
}>;
export declare const updateProductSchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        description: z.ZodOptional<z.ZodString>;
        price: z.ZodOptional<z.ZodNumber>;
        imageUrl: z.ZodNullable<z.ZodUnion<[z.ZodOptional<z.ZodString>, z.ZodLiteral<"">]>>;
        categoryId: z.ZodOptional<z.ZodString>;
        isAvailable: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        name?: string | undefined;
        isAvailable?: boolean | undefined;
        description?: string | undefined;
        price?: number | undefined;
        imageUrl?: string | null | undefined;
        categoryId?: string | undefined;
    }, {
        name?: string | undefined;
        isAvailable?: boolean | undefined;
        description?: string | undefined;
        price?: number | undefined;
        imageUrl?: string | null | undefined;
        categoryId?: string | undefined;
    }>;
    params: z.ZodObject<{
        id: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        id: string;
    }, {
        id: string;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        name?: string | undefined;
        isAvailable?: boolean | undefined;
        description?: string | undefined;
        price?: number | undefined;
        imageUrl?: string | null | undefined;
        categoryId?: string | undefined;
    };
    params: {
        id: string;
    };
}, {
    body: {
        name?: string | undefined;
        isAvailable?: boolean | undefined;
        description?: string | undefined;
        price?: number | undefined;
        imageUrl?: string | null | undefined;
        categoryId?: string | undefined;
    };
    params: {
        id: string;
    };
}>;
export declare const productParamsSchema: z.ZodObject<{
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
export declare const productQuerySchema: z.ZodObject<{
    query: z.ZodObject<{
        categoryId: z.ZodOptional<z.ZodString>;
        categoryType: z.ZodOptional<z.ZodEnum<["PIZZA", "GALETO", "SORVETE", "BEBIDA"]>>;
        isAvailable: z.ZodOptional<z.ZodEffects<z.ZodEnum<["true", "false"]>, boolean, "true" | "false">>;
        search: z.ZodOptional<z.ZodString>;
        page: z.ZodDefault<z.ZodNumber>;
        limit: z.ZodDefault<z.ZodNumber>;
    }, "strip", z.ZodTypeAny, {
        page: number;
        limit: number;
        search?: string | undefined;
        isAvailable?: boolean | undefined;
        categoryId?: string | undefined;
        categoryType?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
    }, {
        search?: string | undefined;
        isAvailable?: "true" | "false" | undefined;
        categoryId?: string | undefined;
        categoryType?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
        page?: number | undefined;
        limit?: number | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    query: {
        page: number;
        limit: number;
        search?: string | undefined;
        isAvailable?: boolean | undefined;
        categoryId?: string | undefined;
        categoryType?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
    };
}, {
    query: {
        search?: string | undefined;
        isAvailable?: "true" | "false" | undefined;
        categoryId?: string | undefined;
        categoryType?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
        page?: number | undefined;
        limit?: number | undefined;
    };
}>;
export type CreateProductInput = z.infer<typeof createProductSchema>['body'];
export type UpdateProductInput = z.infer<typeof updateProductSchema>['body'];
export type ProductParams = z.infer<typeof productParamsSchema>['params'];
export type ProductQuery = z.infer<typeof productQuerySchema>['query'];
//# sourceMappingURL=product.d.ts.map