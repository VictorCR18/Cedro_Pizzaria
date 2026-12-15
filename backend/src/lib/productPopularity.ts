interface ProductSales {
  productId: string;
  _sum: { quantity: number | null };
}

interface ProductWithSales {
  name: string;
  orderedQuantityLast30Days: number;
}

export function getBestSellerProductIds(productSales: ProductSales[]): Set<string> {
  const highestQuantity = Math.max(0, ...productSales.map((sale) => sale._sum.quantity ?? 0));

  return new Set(
    highestQuantity > 0
      ? productSales
          .filter((sale) => sale._sum.quantity === highestQuantity)
          .map((sale) => sale.productId)
      : []
  );
}

export function rankProductsByPopularity<T extends ProductWithSales>(
  products: T[],
  page: number,
  limit: number
): T[] {
  return [...products]
    .sort(
      (a, b) =>
        b.orderedQuantityLast30Days - a.orderedQuantityLast30Days ||
        a.name.localeCompare(b.name, 'pt-BR')
    )
    .slice((page - 1) * limit, page * limit);
}
