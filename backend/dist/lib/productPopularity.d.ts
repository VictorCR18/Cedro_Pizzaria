interface ProductSales {
    productId: string;
    _sum: {
        quantity: number | null;
    };
}
interface ProductWithSales {
    name: string;
    orderedQuantityLast30Days: number;
}
export declare function getBestSellerProductIds(productSales: ProductSales[]): Set<string>;
export declare function rankProductsByPopularity<T extends ProductWithSales>(products: T[], page: number, limit: number): T[];
export {};
//# sourceMappingURL=productPopularity.d.ts.map