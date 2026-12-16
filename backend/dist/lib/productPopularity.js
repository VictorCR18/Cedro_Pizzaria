"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getBestSellerProductIds = getBestSellerProductIds;
exports.rankProductsByPopularity = rankProductsByPopularity;
function getBestSellerProductIds(productSales) {
    const highestQuantity = Math.max(0, ...productSales.map((sale) => sale._sum.quantity ?? 0));
    return new Set(highestQuantity > 0
        ? productSales
            .filter((sale) => sale._sum.quantity === highestQuantity)
            .map((sale) => sale.productId)
        : []);
}
function rankProductsByPopularity(products, page, limit) {
    return [...products]
        .sort((a, b) => b.orderedQuantityLast30Days - a.orderedQuantityLast30Days ||
        a.name.localeCompare(b.name, 'pt-BR'))
        .slice((page - 1) * limit, page * limit);
}
