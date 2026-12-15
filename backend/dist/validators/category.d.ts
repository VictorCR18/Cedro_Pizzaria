import { z } from 'zod';
export declare const createCategorySchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodString;
        type: z.ZodEnum<["PIZZA", "GALETO", "SORVETE", "BEBIDA"]>;
        slug: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        type: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA";
        name: string;
        slug: string;
    }, {
        type: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA";
        name: string;
        slug: string;
    }>;
}, "strip", z.ZodTypeAny, {
    body: {
        type: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA";
        name: string;
        slug: string;
    };
}, {
    body: {
        type: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA";
        name: string;
        slug: string;
    };
}>;
export declare const updateCategorySchema: z.ZodObject<{
    body: z.ZodObject<{
        name: z.ZodOptional<z.ZodString>;
        type: z.ZodOptional<z.ZodEnum<["PIZZA", "GALETO", "SORVETE", "BEBIDA"]>>;
        slug: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        type?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
        name?: string | undefined;
        slug?: string | undefined;
    }, {
        type?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
        name?: string | undefined;
        slug?: string | undefined;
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
        type?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
        name?: string | undefined;
        slug?: string | undefined;
    };
    params: {
        id: string;
    };
}, {
    body: {
        type?: "PIZZA" | "GALETO" | "SORVETE" | "BEBIDA" | undefined;
        name?: string | undefined;
        slug?: string | undefined;
    };
    params: {
        id: string;
    };
}>;
export declare const categoryParamsSchema: z.ZodObject<{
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
export type CreateCategoryInput = z.infer<typeof createCategorySchema>['body'];
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>['body'];
export type CategoryParams = z.infer<typeof categoryParamsSchema>['params'];
//# sourceMappingURL=category.d.ts.map