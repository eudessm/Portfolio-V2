export const STORAGE_KEY = 'armazem-07.inventory.v1';
export const MOVEMENTS_KEY = 'armazem-07.movements.v1';

export const demoProducts = [
  { id: 'p-1001', sku: 'EL-042', name: 'Cabo PP 2 × 1,5 mm', category: 'Cabos e fios', location: 'Gaveta A03', quantity: 42, minimum: 15, unitCost: 4.8, updatedAt: '2026-11-26T14:20:00.000Z' },
  { id: 'p-1002', sku: 'FE-018', name: 'Ferro de solda 60 W', category: 'Ferramentas', location: 'Painel B01', quantity: 7, minimum: 5, unitCost: 38.9, updatedAt: '2026-11-26T11:05:00.000Z' },
  { id: 'p-1003', sku: 'EL-091', name: 'Conector P4 — par', category: 'Conectores', location: 'Gaveta A08', quantity: 4, minimum: 12, unitCost: 2.2, updatedAt: '2026-11-25T16:40:00.000Z' },
  { id: 'p-1004', sku: 'MED-006', name: 'Multímetro digital', category: 'Instrumentos', location: 'Armário C02', quantity: 3, minimum: 3, unitCost: 79.5, updatedAt: '2026-11-24T09:10:00.000Z' },
  { id: 'p-1005', sku: 'EL-112', name: 'Fusível de vidro 5 A', category: 'Componentes', location: 'Gaveta A11', quantity: 0, minimum: 20, unitCost: 0.75, updatedAt: '2026-11-23T13:15:00.000Z' },
  { id: 'p-1006', sku: 'LIM-003', name: 'Álcool isopropílico 500 ml', category: 'Consumo', location: 'Prateleira D01', quantity: 9, minimum: 4, unitCost: 18.0, updatedAt: '2026-11-22T10:30:00.000Z' }
];

const cleanText = (value) => String(value ?? '').trim();

export function createProduct(input, id = `item-${Date.now()}`) {
  const name = cleanText(input.name);
  const sku = cleanText(input.sku).toUpperCase();
  const category = cleanText(input.category);
  const location = cleanText(input.location);
  const quantity = Number(input.quantity);
  const minimum = Number(input.minimum);
  const unitCost = Number(input.unitCost);

  if (!name || !sku || !category || !location) throw new Error('Preencha todos os campos obrigatórios.');
  if (!Number.isInteger(quantity) || quantity < 0) throw new Error('A quantidade deve ser um número inteiro igual ou maior que zero.');
  if (!Number.isInteger(minimum) || minimum < 0) throw new Error('O estoque mínimo deve ser um número inteiro igual ou maior que zero.');
  if (!Number.isFinite(unitCost) || unitCost < 0) throw new Error('O custo unitário deve ser igual ou maior que zero.');

  return { id, sku, name, category, location, quantity, minimum, unitCost, updatedAt: new Date().toISOString() };
}

export function adjustStock(product, direction, amount, date = new Date().toISOString()) {
  const quantity = Number(amount);
  if (!Number.isInteger(quantity) || quantity <= 0) throw new Error('Informe uma quantidade inteira maior que zero.');
  if (!['in', 'out'].includes(direction)) throw new Error('Tipo de movimentação inválido.');
  const nextQuantity = product.quantity + (direction === 'in' ? quantity : -quantity);
  if (nextQuantity < 0) throw new Error('A saída não pode ser maior que o saldo disponível.');
  return { ...product, quantity: nextQuantity, updatedAt: date };
}

export function filterProducts(products, { query = '', category = 'all', status = 'all' } = {}) {
  const term = cleanText(query).toLocaleLowerCase('pt-BR');
  return products.filter((product) => {
    const matchesTerm = !term || [product.name, product.sku, product.category, product.location]
      .some((field) => String(field).toLocaleLowerCase('pt-BR').includes(term));
    const matchesCategory = category === 'all' || product.category === category;
    const matchesStatus = status === 'all'
      || (status === 'low' && product.quantity > 0 && product.quantity <= product.minimum)
      || (status === 'out' && product.quantity === 0);
    return matchesTerm && matchesCategory && matchesStatus;
  });
}

export function summarizeInventory(products) {
  return products.reduce((summary, product) => {
    summary.items += 1;
    summary.units += product.quantity;
    summary.costValue += product.quantity * product.unitCost;
    if (product.quantity === 0) summary.out += 1;
    else if (product.quantity <= product.minimum) summary.low += 1;
    return summary;
  }, { items: 0, units: 0, costValue: 0, low: 0, out: 0 });
}

export function toCsv(products) {
  const columns = ['sku', 'name', 'category', 'location', 'quantity', 'minimum', 'unitCost'];
  const rows = [columns.join(';'), ...products.map((product) => columns.map((key) => {
    let value = String(product[key] ?? '');
    if (/^[\t\r ]*[=+\-@]/.test(value)) value = `'${value}`;
    return `"${value.replaceAll('"', '""')}"`;
  }).join(';'))];
  return `\uFEFF${rows.join('\r\n')}`;
}
