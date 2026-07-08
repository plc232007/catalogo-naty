'use strict';

const TOKEN_KEY = 'nathalia:admin-token';
const el = id => document.getElementById(id);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

// ── State ─────────────────────────────────────────────────────
const state = {
  products: [],
  settings: {},
  productSearch: '',
  productFilter: '',
  stockFilter: '',
  stockSearch: '',
  stockSectionFilter: '',
  sortKey: '',
  sortDir: 'asc',
};

// ── API ───────────────────────────────────────────────────────
const api = {
  token: () => localStorage.getItem(TOKEN_KEY),

  async request(method, path, body) {
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    const t = api.token();
    if (t) opts.headers['Authorization'] = `Bearer ${t}`;
    if (body !== undefined) opts.body = JSON.stringify(body);
    const res = await fetch(path, opts);
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) { logout(); throw new Error('Sessão expirada — faça login novamente'); }
    if (!res.ok) throw new Error(data.error || `Erro ${res.status}`);
    return data;
  },

  get:   p => api.request('GET', p),
  post:  (p, b) => api.request('POST', p, b),
  put:   (p, b) => api.request('PUT', p, b),
  patch: (p, b) => api.request('PATCH', p, b),
  del:   p => api.request('DELETE', p),
};

// ── Auth ──────────────────────────────────────────────────────
function logout() {
  localStorage.removeItem(TOKEN_KEY);
  el('app').hidden = true;
  el('loginOverlay').hidden = false;
  el('loginPassword').value = '';
  el('loginError').textContent = '';
}

async function login(password) {
  const { token } = await api.post('/api/auth', { password });
  localStorage.setItem(TOKEN_KEY, token);
  el('loginOverlay').hidden = true;
  el('app').hidden = false;
  await loadAll();
}

// ── Navigation ────────────────────────────────────────────────
const SECTIONS = ['dashboard', 'products', 'stock', 'settings'];
const TITLES = {
  dashboard: 'Dashboard',
  products: 'Produtos',
  stock: 'Gerenciamento de Estoque',
  settings: 'Configurações',
};

function navigate(section) {
  SECTIONS.forEach(s => {
    const key = s.charAt(0).toUpperCase() + s.slice(1);
    el(`section${key}`).hidden = s !== section;
  });
  $$('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.section === section));
  el('pageTitle').textContent = TITLES[section] || section;
  el('addProductBtn').hidden = section !== 'products';
  closeSidebar();
}

function openSidebar() {
  el('sidebar').classList.add('open');
  el('sidebarBackdrop').hidden = false;
  requestAnimationFrame(() => el('sidebarBackdrop').classList.add('show'));
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  el('sidebar').classList.remove('open');
  el('sidebarBackdrop').classList.remove('show');
  setTimeout(() => { el('sidebarBackdrop').hidden = true; }, 220);
  document.body.style.overflow = '';
}

// ── Toast ─────────────────────────────────────────────────────
let toastTimer;
function toast(msg, type = 'success') {
  const t = el('adminToast');
  t.textContent = msg;
  t.className = `admin-toast show toast-${type}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ── Helpers ───────────────────────────────────────────────────
function esc(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function starRating(r) {
  const full = Math.round(r);
  return '★'.repeat(full) + '☆'.repeat(5 - full);
}

function catBadge(cat) {
  const cls = cat === 'Semi Joias' ? 'badge-cat-joias' : 'badge-cat-perfumes';
  return `<span class="badge ${cls}">${esc(cat)}</span>`;
}

function stockBadge(inStock) {
  return inStock
    ? `<span class="badge badge-in"><span class="badge-dot"></span>Em estoque</span>`
    : `<span class="badge badge-out"><span class="badge-dot"></span>Esgotado</span>`;
}

// ── Dashboard ─────────────────────────────────────────────────
function renderDashboard() {
  const p = state.products;
  el('statTotal').textContent      = p.length;
  el('statJoias').textContent      = p.filter(x => x.category === 'Semi Joias').length;
  el('statPerfumes').textContent   = p.filter(x => x.category === 'Mini Perfumes').length;
  el('statBest').textContent       = p.filter(x => x.bestSeller).length;
  el('statInStock').textContent    = p.filter(x => x.inStock).length;
  el('statOutOfStock').textContent = p.filter(x => !x.inStock).length;

  el('dashboardTable').querySelector('tbody').innerHTML = p.slice(0, 8).map(x => `
    <tr>
      <td>
        <div class="product-name-cell">
          <img class="table-thumb sm" src="${esc(x.image)}" alt="" loading="lazy" />
          <div class="name-col">
            <strong>${esc(x.name)}</strong>
            <span>${esc(x.subcategory)}</span>
          </div>
        </div>
      </td>
      <td>${catBadge(x.category)}</td>
      <td>${x.price ? `<strong>${esc(x.price)}</strong>` : '<span class="text-muted">sob consulta</span>'}</td>
      <td>${stockBadge(x.inStock)}</td>
    </tr>
  `).join('') || `<tr><td colspan="4" class="empty-state">Nenhum produto cadastrado.</td></tr>`;

  // Alertas de estoque
  const outOfStock = p.filter(x => !x.inStock);
  el('alertCount').textContent = outOfStock.length > 0
    ? `${outOfStock.length} ${outOfStock.length === 1 ? 'item' : 'itens'}`
    : 'tudo certo';

  if (outOfStock.length === 0) {
    el('alertList').innerHTML = '<li class="alert-empty">Nenhum produto esgotado ✓</li>';
  } else {
    el('alertList').innerHTML = outOfStock.map(x => `
      <li>
        <img class="alert-thumb" src="${esc(x.image)}" alt="" loading="lazy" />
        <div class="alert-info">
          <span class="alert-name">${esc(x.name)}</span>
          <span class="alert-cat">${esc(x.category)} · ${esc(x.subcategory)}</span>
        </div>
        <button class="btn-icon" title="Marcar como em estoque" data-restock="${esc(x.id)}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
        </button>
      </li>
    `).join('');
    el('alertList').querySelectorAll('[data-restock]').forEach(btn =>
      btn.addEventListener('click', () => toggleStock(btn.dataset.restock, true))
    );
  }
}

// ── Sort helper ───────────────────────────────────────────────
function sortList(list, key, dir) {
  if (!key) return list;
  const mul = dir === 'desc' ? -1 : 1;
  return [...list].sort((a, b) => {
    let av = a[key], bv = b[key];
    if (typeof av === 'string') av = av.toLowerCase();
    if (typeof bv === 'string') bv = bv.toLowerCase();
    if (av < bv) return -1 * mul;
    if (av > bv) return 1 * mul;
    return 0;
  });
}

// ── Products ──────────────────────────────────────────────────
function getFiltered() {
  const q = state.productSearch.toLowerCase();
  let list = state.products.filter(p => {
    const matchCat = !state.productFilter || p.category === state.productFilter;
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.subcategory.toLowerCase().includes(q);
    const matchStock = !state.stockFilter
      || (state.stockFilter === 'in' && p.inStock)
      || (state.stockFilter === 'out' && !p.inStock);
    return matchCat && matchQ && matchStock;
  });
  return sortList(list, state.sortKey, state.sortDir);
}

function renderProducts() {
  const list = getFiltered();
  el('productsEmpty').hidden = list.length > 0;
  el('productsTable').querySelector('tbody').innerHTML = list.map(p => `
    <tr>
      <td><img class="table-thumb" src="${esc(p.image)}" alt="" loading="lazy" /></td>
      <td>
        <div class="name-col">
          <strong>${esc(p.name)}</strong>
          <span class="text-muted" style="font-size:0.74rem">${esc(p.subcategory)}</span>
        </div>
      </td>
      <td>${catBadge(p.category)}</td>
      <td>${p.price ? `<strong>${esc(p.price)}</strong>` : '<span class="text-muted">sob consulta</span>'}</td>
      <td>
        <span class="star-rating" style="font-size:0.78rem">${starRating(p.rating)}</span>
        <span class="text-muted" style="font-size:0.78rem"> ${p.rating.toFixed(1)}</span>
      </td>
      <td>${stockBadge(p.inStock)}</td>
      <td>${p.bestSeller ? '<span class="badge badge-best">Best Seller</span>' : '<span class="text-muted">—</span>'}</td>
      <td>
        <div class="action-btns">
          <button class="btn-icon" title="Editar" data-edit="${esc(p.id)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"/></svg>
          </button>
          <button class="btn-icon danger" title="Excluir" data-delete="${esc(p.id)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');

  el('productsTable').querySelectorAll('[data-edit]').forEach(btn =>
    btn.addEventListener('click', () => openModal(btn.dataset.edit))
  );
  el('productsTable').querySelectorAll('[data-delete]').forEach(btn =>
    btn.addEventListener('click', () => askDelete(btn.dataset.delete))
  );

  updateSortIndicators();
}

function updateSortIndicators() {
  $$('th.th-sortable').forEach(th => {
    th.classList.remove('sorted-asc', 'sorted-desc');
    if (th.dataset.sortKey === state.sortKey) {
      th.classList.add(state.sortDir === 'asc' ? 'sorted-asc' : 'sorted-desc');
    }
  });
}

// ── Stock section ─────────────────────────────────────────────
function getStockFiltered() {
  const q = state.stockSearch.toLowerCase();
  return state.products.filter(p => {
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.subcategory.toLowerCase().includes(q);
    const matchStock = !state.stockSectionFilter
      || (state.stockSectionFilter === 'in' && p.inStock)
      || (state.stockSectionFilter === 'out' && !p.inStock);
    return matchQ && matchStock;
  });
}

function renderStock() {
  const p = state.products;
  const inCount = p.filter(x => x.inStock).length;
  const outCount = p.filter(x => !x.inStock).length;
  const total = p.length;

  el('summaryInStock').textContent = inCount;
  el('summaryOutStock').textContent = outCount;
  el('summaryAll').textContent = total;
  el('summaryInPct').textContent = total ? `${Math.round(inCount / total * 100)}% do catálogo` : '—';
  el('summaryOutPct').textContent = total ? `${Math.round(outCount / total * 100)}% do catálogo` : '—';

  const list = getStockFiltered();
  el('stockEmpty').hidden = list.length > 0;
  el('stockTable').querySelector('tbody').innerHTML = list.map(p => `
    <tr>
      <td><img class="table-thumb" src="${esc(p.image)}" alt="" loading="lazy" /></td>
      <td>
        <div class="name-col">
          <strong>${esc(p.name)}</strong>
          <span class="text-muted" style="font-size:0.74rem">${esc(p.subcategory)}</span>
        </div>
      </td>
      <td>${catBadge(p.category)}</td>
      <td>${stockBadge(p.inStock)}</td>
      <td>
        <label class="switch compact" title="${p.inStock ? 'Marcar como esgotado' : 'Marcar como em estoque'}">
          <input type="checkbox" data-stock-toggle="${esc(p.id)}" ${p.inStock ? 'checked' : ''} />
          <span class="switch-track"><span class="switch-thumb"></span></span>
        </label>
      </td>
    </tr>
  `).join('');

  el('stockTable').querySelectorAll('[data-stock-toggle]').forEach(input =>
    input.addEventListener('change', () => toggleStock(input.dataset.stockToggle, input.checked))
  );
}

async function toggleStock(id, value) {
  try {
    await api.patch(`/api/products/${id}/stock`, { inStock: value });
    const p = state.products.find(x => x.id === id);
    if (p) p.inStock = value;
    renderDashboard();
    renderProducts();
    renderStock();
    toast(value ? 'Produto disponível em estoque' : 'Produto marcado como esgotado');
  } catch (err) {
    toast(err.message, 'error');
    // Reverte UI
    state.products = await api.get('/api/products');
    renderDashboard();
    renderProducts();
    renderStock();
  }
}

// ── Product image (upload / URL) ───────────────────────────────
let currentImageValue = '';
let activeImgTab = 'upload';

function setImgTab(tab) {
  activeImgTab = tab;
  $$('.img-tab').forEach(b => b.classList.toggle('active', b.dataset.imgTab === tab));
  $$('.img-tab-panel').forEach(p => { p.hidden = p.dataset.imgPanel !== tab; });
}

function setCurrentImage(value) {
  currentImageValue = value || '';
  updateImagePreview(currentImageValue);
}

function updateImagePreview(url) {
  const img = el('imgPreviewImg');
  const hint = el('imgPreviewHint');
  const removeBtn = el('imgRemoveBtn');
  if (url) {
    img.src = url; img.hidden = false; hint.hidden = true; removeBtn.hidden = false;
  } else {
    img.hidden = true; img.src = ''; hint.hidden = false; removeBtn.hidden = true;
  }
}

function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) { reject(new Error('Selecione um arquivo de imagem válido')); return; }
    if (file.size > 5 * 1024 * 1024) { reject(new Error('Imagem muito grande (máx. 5MB)')); return; }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Erro ao ler o arquivo'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Não foi possível carregar a imagem'));
      image.onload = () => {
        const maxDim = 1000;
        let { width, height } = image;
        if (width > maxDim || height > maxDim) {
          if (width > height) { height = Math.round(height * (maxDim / width)); width = maxDim; }
          else { width = Math.round(width * (maxDim / height)); height = maxDim; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width; canvas.height = height;
        canvas.getContext('2d').drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

async function handleImageFile(file) {
  try {
    const dataUrl = await compressImageFile(file);
    setCurrentImage(dataUrl);
  } catch (err) {
    toast(err.message, 'error');
  }
}

// ── Product Modal ─────────────────────────────────────────────
function openModal(id = null) {
  const p = id ? state.products.find(x => x.id === id) : null;
  el('modalTitle').textContent = p ? 'Editar Produto' : 'Novo Produto';
  el('modalSave').textContent = p ? 'Salvar alterações' : 'Criar produto';

  el('productId').value         = p?.id ?? '';
  el('fieldName').value         = p?.name ?? '';
  el('fieldCategory').value     = p?.category ?? '';
  el('fieldSubcategory').value  = p?.subcategory ?? '';
  el('fieldBadge').value        = p?.badge ?? '';
  el('fieldDescription').value  = p?.description ?? '';
  el('fieldPrice').value        = p?.price ?? '';
  el('fieldRating').value       = p?.rating ?? 4.5;
  el('fieldReviews').value      = p?.reviews ?? 0;
  el('fieldBestSeller').checked = p?.bestSeller ?? false;
  el('fieldInStock').checked    = p ? !!p.inStock : true;

  const img = p?.image ?? '';
  el('fieldImageFile').value = '';
  if (img && !img.startsWith('data:')) {
    el('fieldImage').value = img;
    setImgTab('url');
  } else {
    el('fieldImage').value = '';
    setImgTab('upload');
  }
  setCurrentImage(img);

  el('productModal').hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => el('fieldName').focus(), 50);
}

function closeModal() {
  el('productModal').hidden = true;
  document.body.style.overflow = '';
}

async function submitProduct(e) {
  e.preventDefault();

  if (!currentImageValue) {
    toast('Envie um arquivo ou informe uma URL de imagem', 'error');
    return;
  }

  const id = el('productId').value;
  const body = {
    name: el('fieldName').value.trim(),
    category: el('fieldCategory').value,
    subcategory: el('fieldSubcategory').value.trim(),
    badge: el('fieldBadge').value.trim(),
    description: el('fieldDescription').value.trim(),
    price: el('fieldPrice').value.trim(),
    rating: parseFloat(el('fieldRating').value) || 4.5,
    reviews: parseInt(el('fieldReviews').value, 10) || 0,
    bestSeller: el('fieldBestSeller').checked,
    inStock: el('fieldInStock').checked,
    image: currentImageValue,
  };

  const btn = el('modalSave');
  btn.disabled = true;
  const original = btn.textContent;
  btn.textContent = 'Salvando...';

  try {
    if (id) {
      await api.put(`/api/products/${id}`, body);
      toast('Produto atualizado com sucesso');
    } else {
      await api.post('/api/products', body);
      toast('Produto criado com sucesso');
    }
    closeModal();
    state.products = await api.get('/api/products');
    renderProducts();
    renderDashboard();
    renderStock();
  } catch (err) {
    toast(err.message, 'error');
  } finally {
    btn.disabled = false;
    btn.textContent = original;
  }
}

// ── Delete ────────────────────────────────────────────────────
function askDelete(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  el('confirmMessage').textContent = `Tem certeza que deseja excluir "${p.name}"? Esta ação não pode ser desfeita.`;
  el('confirmDialog').hidden = false;
  document.body.style.overflow = 'hidden';

  el('confirmOk').onclick = async () => {
    closeConfirm();
    try {
      await api.del(`/api/products/${id}`);
      toast('Produto excluído');
      state.products = await api.get('/api/products');
      renderProducts();
      renderDashboard();
      renderStock();
    } catch (err) {
      toast(err.message, 'error');
    }
  };
}

function closeConfirm() {
  el('confirmDialog').hidden = true;
  document.body.style.overflow = '';
}

// ── Settings ──────────────────────────────────────────────────
function renderSettings() {
  const s = state.settings;
  el('settingsStoreName').value = s.storeName || '';
  el('settingsWhatsapp').value = s.whatsapp || '';
  renderAnnouncements(s.announcements || []);
}

function renderAnnouncements(list) {
  el('announcementsList').innerHTML = list.map((text, i) => `
    <div class="ann-item">
      <input class="field-input" type="text" value="${esc(text)}" data-ann="${i}" />
      <button class="ann-del" type="button" data-ann-del="${i}" title="Remover">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
          <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
  `).join('');

  el('announcementsList').querySelectorAll('[data-ann-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = getAnnouncementsFromDOM();
      current.splice(parseInt(btn.dataset.annDel, 10), 1);
      renderAnnouncements(current);
    });
  });
}

function getAnnouncementsFromDOM() {
  return $$('[data-ann]').map(i => i.value.trim()).filter(Boolean);
}

async function submitSettings(e) {
  e.preventDefault();
  const body = {
    storeName: el('settingsStoreName').value.trim(),
    whatsapp: el('settingsWhatsapp').value.trim(),
    announcements: getAnnouncementsFromDOM(),
  };
  try {
    state.settings = await api.put('/api/settings', body);
    toast('Configurações salvas');
  } catch (err) {
    toast(err.message, 'error');
  }
}

async function submitPassword(e) {
  e.preventDefault();
  const current = el('pwCurrent').value;
  const newPw = el('pwNew').value;
  if (!newPw || newPw.length < 4) {
    toast('Nova senha deve ter pelo menos 4 caracteres', 'error');
    return;
  }
  try {
    await api.put('/api/auth/password', { current, newPassword: newPw });
    toast('Senha alterada com sucesso');
    el('pwCurrent').value = '';
    el('pwNew').value = '';
  } catch (err) {
    toast(err.message, 'error');
  }
}

// ── Load all ──────────────────────────────────────────────────
async function loadAll() {
  try {
    [state.products, state.settings] = await Promise.all([
      api.get('/api/products'),
      api.get('/api/settings'),
    ]);
    renderDashboard();
    renderProducts();
    renderStock();
    renderSettings();
    navigate('dashboard');
  } catch (err) {
    toast('Erro ao carregar dados: ' + err.message, 'error');
  }
}

// ── Init ──────────────────────────────────────────────────────
async function init() {
  if (api.token()) {
    try {
      await api.get('/api/auth/verify');
      el('loginOverlay').hidden = true;
      el('app').hidden = false;
      await loadAll();
    } catch {
      logout();
    }
  }

  // Login
  el('loginForm').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = el('loginBtn');
    const errEl = el('loginError');
    btn.disabled = true;
    btn.textContent = 'Entrando...';
    errEl.textContent = '';
    try {
      await login(el('loginPassword').value);
    } catch (err) {
      errEl.textContent = err.message;
    } finally {
      btn.disabled = false;
      btn.textContent = 'Entrar';
    }
  });

  // Navigation
  $$('.nav-item').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    navigate(a.dataset.section);
  }));

  // Sidebar mobile
  el('sidebarToggle').addEventListener('click', () => {
    if (el('sidebar').classList.contains('open')) closeSidebar();
    else openSidebar();
  });
  el('sidebarBackdrop').addEventListener('click', closeSidebar);

  // Logout
  el('logoutBtn').addEventListener('click', logout);

  // Add product
  el('addProductBtn').addEventListener('click', () => openModal());

  // Product form
  el('productForm').addEventListener('submit', submitProduct);
  el('modalClose').addEventListener('click', closeModal);
  el('modalCancel').addEventListener('click', closeModal);
  el('modalBackdrop').addEventListener('click', closeModal);

  // Image upload / URL tabs
  $$('.img-tab').forEach(b => b.addEventListener('click', () => setImgTab(b.dataset.imgTab)));
  el('fieldImage').addEventListener('input', () => setCurrentImage(el('fieldImage').value.trim()));
  el('fieldImageFile').addEventListener('change', () => {
    const file = el('fieldImageFile').files[0];
    if (file) handleImageFile(file);
  });
  const dz = el('dropzone');
  dz.addEventListener('dragover', e => { e.preventDefault(); dz.classList.add('dragover'); });
  dz.addEventListener('dragleave', () => dz.classList.remove('dragover'));
  dz.addEventListener('drop', e => {
    e.preventDefault();
    dz.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  });
  el('imgRemoveBtn').addEventListener('click', () => {
    setCurrentImage('');
    el('fieldImage').value = '';
    el('fieldImageFile').value = '';
  });

  // Product filters / search / sort
  el('productSearch').addEventListener('input', e => { state.productSearch = e.target.value; renderProducts(); });
  el('productFilter').addEventListener('change', e => { state.productFilter = e.target.value; renderProducts(); });
  el('stockFilter').addEventListener('change', e => { state.stockFilter = e.target.value; renderProducts(); });

  $$('th.th-sortable').forEach(th => {
    th.addEventListener('click', () => {
      const key = th.dataset.sortKey;
      if (state.sortKey === key) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortKey = key;
        state.sortDir = 'asc';
      }
      renderProducts();
    });
  });

  // Stock section
  el('stockSearch').addEventListener('input', e => { state.stockSearch = e.target.value; renderStock(); });
  el('stockSectionFilter').addEventListener('change', e => { state.stockSectionFilter = e.target.value; renderStock(); });

  // Settings
  el('settingsForm').addEventListener('submit', submitSettings);
  el('passwordForm').addEventListener('submit', submitPassword);
  el('addAnnouncementBtn').addEventListener('click', () => {
    const current = getAnnouncementsFromDOM();
    current.push('');
    renderAnnouncements(current);
    const inputs = $$('[data-ann]');
    if (inputs.length) inputs[inputs.length - 1].focus();
  });

  // Confirm dialog
  el('confirmCancel').addEventListener('click', closeConfirm);
  el('confirmBackdrop').addEventListener('click', closeConfirm);

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!el('productModal').hidden) closeModal();
      if (!el('confirmDialog').hidden) closeConfirm();
      if (el('sidebar').classList.contains('open')) closeSidebar();
    }
  });
}

init();
