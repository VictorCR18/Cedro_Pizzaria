import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getBestSellerProductIds, rankProductsByPopularity } from '../src/lib/productPopularity';

test('selects the product with the highest ordered quantity', () => {
  const bestSellerIds = getBestSellerProductIds([
    { productId: 'pizza-a', _sum: { quantity: 6 } },
    { productId: 'pizza-b', _sum: { quantity: 4 } },
  ]);

  assert.deepEqual([...bestSellerIds], ['pizza-a']);
});

test('includes every product tied for the highest quantity', () => {
  const bestSellerIds = getBestSellerProductIds([
    { productId: 'pizza-a', _sum: { quantity: 6 } },
    { productId: 'pizza-b', _sum: { quantity: 6 } },
  ]);

  assert.deepEqual([...bestSellerIds], ['pizza-a', 'pizza-b']);
});

test('returns no leaders when there are no ordered units', () => {
  assert.deepEqual([...getBestSellerProductIds([])], []);
  assert.deepEqual(
    [...getBestSellerProductIds([{ productId: 'pizza-a', _sum: { quantity: null } }])],
    []
  );
});

test('ranks by sales before selecting the requested page', () => {
  const products = [
    { name: 'A', orderedQuantityLast30Days: 1 },
    { name: 'B', orderedQuantityLast30Days: 8 },
    { name: 'C', orderedQuantityLast30Days: 5 },
  ];

  assert.deepEqual(
    rankProductsByPopularity(products, 1, 2).map((product) => product.name),
    ['B', 'C']
  );
  assert.deepEqual(
    rankProductsByPopularity(products, 2, 2).map((product) => product.name),
    ['A']
  );
});

test('orders tied and unsold products alphabetically', () => {
  const products = [
    { name: 'D', orderedQuantityLast30Days: 0 },
    { name: 'B', orderedQuantityLast30Days: 4 },
    { name: 'A', orderedQuantityLast30Days: 4 },
    { name: 'C', orderedQuantityLast30Days: 0 },
  ];

  assert.deepEqual(
    rankProductsByPopularity(products, 1, 10).map((product) => product.name),
    ['A', 'B', 'C', 'D']
  );
});
