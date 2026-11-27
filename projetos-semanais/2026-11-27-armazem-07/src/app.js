import {
  STORAGE_KEY, MOVEMENTS_KEY, demoProducts, createProduct,
  adjustStock, filterProducts, summarizeInventory, toCsv
} from './inventory.js';

const $ = (selector) => document.querySelector(selector);
const inventoryBody = $('#inventory-rows');
const productDialog = $('#product-dialog');
const movementDialog = $('#movement-dialog');
const productForm = $('#product-form');
const movementForm = $('#movement-form');

let products = readStorage(STORAGE_KEY, demoProducts);
let movements = readStorage(MOVEMENTS_KEY, []);
let activeStatus = 'all';
let activeCategory = 'all';

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : structuredClone(fallback);
  } catch {
    return structuredClone(fallback);
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
    localStorage.setItem(MOVEMENTS_KEY, JSON.stringify(movements.slice(0, 12)));
  } catch {
    showToast('Não foi possível salvar. Verifique o espaço disponível no navegador.', 'error');
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
}

function money(value) {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}

function stockState(product) {
  if (product.quantity === 0) return { label: 'Esgotado', className: 'out' };
  if (product.quantity <= product.minimum) return { label: 'Repor', className: 'low' };
  return { label: 'Normal', className: 'ok' };
}

function render() {
  const summary = summarizeInventory(products);
  $('#metric-items').textContent = String(summary.items).padStart(2, '0');
  $('#metric-units').textContent = String(summary.units).padStart(2, '0');
  $('#metric-value').textContent = money(summary.costValue);
  $('#metric-alerts').textContent = String(summary.low + summary.out).padStart(2, '0');
  $('#count-label').textContent = `${products.length} ${products.length === 1 ? 'registro' : 'registros'}`;

  const categories = [...new Set(products.map((product) => product.category))].sort((a, b) => a.localeCompare(b, 'pt-BR'));
  const categorySelect = $('#category-filter');
  const previous = categorySelect.value || activeCategory;
  categorySelect.innerHTML = '<option value="all">Todas as categorias</option>' + categories.map((category) => `<option value="${escapeHtml(category)}">${escapeHtml(category)}</option>`).join('');
  categorySelect.value = categories.includes(previous) ? previous : 'all';
  activeCategory = categorySelect.value;

  const visibleProducts = filterProducts(products, { query: $('#search-input').value, category: activeCategory, status: activeStatus });
  inventoryBody.innerHTML = visibleProducts.length ? visibleProducts.map((product) => {
    const state = stockState(product);
    return `<tr>
      <td class="sku-cell">${escapeHtml(product.sku)}</td>
      <td><span class="product-name">${escapeHtml(product.name)}</span><span class="product-sub">${escapeHtml(product.category)} · ${escapeHtml(product.location)}</span></td>
      <td class="quantity-cell"><strong>${product.quantity}</strong><span>mín. ${product.minimum}</span></td>
      <td><span class="status status-${state.className}"><i></i>${state.label}</span></td>
      <td class="row-actions">
        <button class="icon-action" data-action="in" data-id="${escapeHtml(product.id)}" aria-label="Registrar entrada de ${escapeHtml(product.name)}" title="Entrada">＋</button>
        <button class="icon-action" data-action="out" data-id="${escapeHtml(product.id)}" aria-label="Registrar saída de ${escapeHtml(product.name)}" title="Saída">−</button>
        <button class="text-action" data-action="edit" data-id="${escapeHtml(product.id)}">Editar</button>
      </td>
    </tr>`;
  }).join('') : `<tr><td colspan="5" class="empty-state"><strong>Nenhum material encontrado.</strong><span>Ajuste os filtros ou cadastre um novo item.</span></td></tr>`;

  const lowProducts = products.filter((product) => product.quantity <= product.minimum).sort((a, b) => a.quantity - b.quantity);
  $('#reorder-list').innerHTML = lowProducts.length ? lowProducts.slice(0, 4).map((product) => `<li><span>${escapeHtml(product.name)}</span><b>${product.quantity}<small> / ${product.minimum}</small></b></li>`).join('') : '<li class="quiet-note">Tudo dentro do nível mínimo.</li>';
  $('#activity-list').innerHTML = movements.length ? movements.slice(0, 5).map((movement) => `<li><span class="activity-mark ${movement.direction}">${movement.direction === 'in' ? '＋' : '−'}</span><span class="activity-copy"><strong>${escapeHtml(movement.name)}</strong><small>${movement.direction === 'in' ? 'Entrada' : 'Saída'} · ${movement.quantity} un. · ${escapeHtml(movement.time)}</small></span></li>`).join('') : '<li class="quiet-note">As movimentações recentes aparecerão aqui.</li>';
  $('#empty-alert').hidden = lowProducts.length === 0;
  $('#alert-count').textContent = String(lowProducts.length).padStart(2, '0');
}

function showToast(message, type = 'success') {
  const toast = $('#toast');
  toast.textContent = message;
  toast.dataset.type = type;
  toast.hidden = false;
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => { toast.hidden = true; }, 3200);
}

function openProductDialog(product = null) {
  productForm.reset();
  $('#product-id').value = product?.id ?? '';
  $('#product-dialog-title').textContent = product ? 'Editar material' : 'Novo material';
  $('#save-product').textContent = product ? 'Salvar alterações' : 'Adicionar ao registro';
  if (product) {
    for (const key of ['sku', 'name', 'category', 'location', 'quantity', 'minimum', 'unitCost']) {
      productForm.elements[key].value = product[key];
    }
  }
  productDialog.showModal();
  $('#product-form [name="sku"]').focus();
}

function openMovementDialog(product, direction) {
  movementForm.reset();
  $('#movement-product-id').value = product.id;
  $('#movement-direction').value = direction;
  $('#movement-product-name').textContent = product.name;
  $('#movement-title').textContent = direction === 'in' ? 'Registrar entrada' : 'Registrar saída';
  $('#movement-current').textContent = `${product.quantity} un. disponíveis`;
  movementDialog.showModal();
  $('#movement-quantity').focus();
}

$('#new-product').addEventListener('click', () => openProductDialog());
$('#new-product-empty')?.addEventListener('click', () => openProductDialog());
$('#export-csv').addEventListener('click', () => {
  const filtered = filterProducts(products, { query: $('#search-input').value, category: activeCategory, status: activeStatus });
  const blob = new Blob([toCsv(filtered)], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'armazem-07-inventario.csv';
  anchor.click();
  URL.revokeObjectURL(url);
  showToast('Arquivo CSV preparado para exportação.');
});

productForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const formData = Object.fromEntries(new FormData(productForm).entries());
  const existingId = $('#product-id').value;
  try {
    const duplicate = products.some((product) => product.sku.toLocaleLowerCase('pt-BR') === formData.sku.trim().toLocaleLowerCase('pt-BR') && product.id !== existingId);
    if (duplicate) throw new Error('Já existe um material com esse código SKU.');
    const product = createProduct(formData, existingId || `item-${crypto.randomUUID()}`);
    if (existingId) products = products.map((item) => item.id === existingId ? product : item);
    else products = [product, ...products];
    persist();
    render();
    productDialog.close();
    showToast(existingId ? 'Cadastro atualizado.' : 'Material adicionado ao registro.');
  } catch (error) {
    showToast(error.message, 'error');
  }
});

movementForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = $('#movement-product-id').value;
  const direction = $('#movement-direction').value;
  const amount = Number($('#movement-quantity').value);
  const product = products.find((item) => item.id === id);
  if (!product) return showToast('Material não encontrado.', 'error');
  try {
    const updated = adjustStock(product, direction, amount);
    products = products.map((item) => item.id === id ? updated : item);
    movements.unshift({ id: crypto.randomUUID(), name: product.name, direction, quantity: amount, time: new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date()) });
    persist();
    render();
    movementDialog.close();
    showToast(direction === 'in' ? 'Entrada registrada.' : 'Saída registrada.');
  } catch (error) {
    showToast(error.message, 'error');
  }
});

inventoryBody.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const product = products.find((item) => item.id === button.dataset.id);
  if (!product) return;
  if (button.dataset.action === 'edit') openProductDialog(product);
  else openMovementDialog(product, button.dataset.action);
});

$('#search-input').addEventListener('input', render);
$('#category-filter').addEventListener('change', (event) => { activeCategory = event.target.value; render(); });
$('#status-tabs').addEventListener('click', (event) => {
  const button = event.target.closest('button[data-status]');
  if (!button) return;
  activeStatus = button.dataset.status;
  $('#status-tabs').querySelectorAll('button').forEach((tab) => {
    const selected = tab === button;
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-pressed', String(selected));
  });
  render();
});

for (const dialog of [productDialog, movementDialog]) {
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
document.addEventListener('click', (event) => {
  const closeButton = event.target.closest('[data-close]');
  if (closeButton) document.getElementById(closeButton.dataset.close)?.close();
});

$('#restore-demo').addEventListener('click', () => {
  if (!window.confirm('Restaurar os dados de demonstração? Os cadastros e movimentações atuais serão substituídos.')) return;
  products = structuredClone(demoProducts);
  movements = [];
  persist();
  $('#search-input').value = '';
  activeStatus = 'all';
  $('#status-tabs').querySelectorAll('button').forEach((tab) => {
    const selected = tab.dataset.status === 'all';
    tab.classList.toggle('active', selected);
    tab.setAttribute('aria-pressed', String(selected));
  });
  render();
  showToast('Dados de demonstração restaurados.');
});

$('#today-label').textContent = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date()).toUpperCase().replace('.', '');
render();
