import test from 'node:test';
import assert from 'node:assert/strict';
import {
  demoProducts, createProduct, adjustStock,
  filterProducts, summarizeInventory, toCsv
} from '../src/inventory.js';

test('creates a normalized product and uppercases SKU', () => {
  const product = createProduct({ name: '  Cabo flexível ', sku: 'el-01', category: 'Cabos', location: 'A1', quantity: '8', minimum: '2', unitCost: '3.5' }, 'test-1');
  assert.equal(product.name, 'Cabo flexível');
  assert.equal(product.sku, 'EL-01');
  assert.equal(product.quantity, 8);
  assert.equal(product.id, 'test-1');
});

test('rejects missing required fields and invalid quantities', () => {
  assert.throws(() => createProduct({ name: '', sku: 'A', category: 'X', location: 'A', quantity: 1, minimum: 0, unitCost: 1 }), /obrigatórios/);
  assert.throws(() => createProduct({ name: 'A', sku: 'A', category: 'X', location: 'A', quantity: -1, minimum: 0, unitCost: 1 }), /quantidade/);
  assert.throws(() => createProduct({ name: 'A', sku: 'A', category: 'X', location: 'A', quantity: 1, minimum: 0, unitCost: -2 }), /custo/);
});

test('registers stock entry and exit without mutating the original object', () => {
  const original = { id: 'x', quantity: 5 };
  const entered = adjustStock(original, 'in', 4, '2026-11-27T12:00:00.000Z');
  assert.equal(entered.quantity, 9);
  assert.equal(original.quantity, 5);
  assert.equal(adjustStock(entered, 'out', 2).quantity, 7);
});

test('prevents negative balances and invalid movement amounts', () => {
  assert.throws(() => adjustStock({ quantity: 2 }, 'out', 3), /saldo disponível/);
  assert.throws(() => adjustStock({ quantity: 2 }, 'in', 0), /maior que zero/);
  assert.throws(() => adjustStock({ quantity: 2 }, 'transfer', 1), /inválido/);
});

test('filters by text, category and stock status', () => {
  assert.equal(filterProducts(demoProducts, { query: 'multímetro' }).length, 1);
  assert.equal(filterProducts(demoProducts, { category: 'Ferramentas' }).length, 1);
  assert.equal(filterProducts(demoProducts, { status: 'out' }).length, 1);
  assert.equal(filterProducts(demoProducts, { status: 'low' }).length, 2);
});

test('summarizes units, value and stock alerts', () => {
  const result = summarizeInventory(demoProducts);
  assert.equal(result.items, 6);
  assert.equal(result.units, 65);
  assert.equal(result.low, 2);
  assert.equal(result.out, 1);
  assert.equal(result.costValue, 883.2);
});

test('exports semicolon CSV with UTF-8 BOM and escaped quotes', () => {
  const csv = toCsv([{ sku: 'A', name: 'Peça "especial"', category: 'X', location: 'A1', quantity: 1, minimum: 0, unitCost: 2 }]);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('"Peça ""especial"""'));
  assert.ok(csv.includes(';quantity;'));
});
