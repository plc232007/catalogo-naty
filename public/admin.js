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

  get: p => api.request('GET', p),
  post: (p, b) => api.request('POST', p, b),
  put: (p, b) => api.request('PUT', p, b),
  del: p => api.request('DELETE', p),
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
const SECTIONS = ['dashboard', 'products', 'content', 'settings'];
const TITLES = { dashboard: 'Dashboard', products: 'Produtos', content: 'Conteúdo', settings: 'Configurações' };

function navigate(section) {
  SECTIONS.forEach(s => {
    const key = s.charAt(0).toUpperCase() + s.slice(1);
    el(`section${key}`).hidden = s !== section;
  });
  $$('.nav-item').forEach(a => a.classList.toggle('active', a.dataset.section === section));
  el('pageTitle').textContent = TITLES[section] || section;
  el('addProductBtn').hidden = section !== 'products';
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

// ── Dashboard ─────────────────────────────────────────────────
function renderDashboard() {
  const p = state.products;
  el('statTotal').textContent    = p.length;
  el('statJoias').textContent    = p.filter(x => x.category === 'Semi Joias').length;
  el('statPerfumes').textContent = p.filter(x => x.category === 'Mini Perfumes').length;
  el('statBest').textContent     = p.filter(x => x.bestSeller).length;

  el('dashboardTable').querySelector('tbody').innerHTML = p.map(x => `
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
      <td><span class="badge ${x.category === 'Semi Joias' ? 'badge-cat-joias' : 'badge-cat-perfumes'}">${esc(x.category)}</span></td>
      <td>${x.price ? `<strong>${esc(x.price)}</strong>` : '<span class="text-muted">sob consulta</span>'}</td>
      <td>
        <span class="star-rating" style="font-size:0.8rem">${starRating(x.rating)}</span>
        <span class="text-muted"> ${x.rating.toFixed(1)} (${x.reviews})</span>
      </td>
      <td>${x.bestSeller ? '<span class="badge badge-best">✓ Best Seller</span>' : '<span class="text-muted">—</span>'}</td>
    </tr>
  `).join('');
}

// ── Products ──────────────────────────────────────────────────
function getFiltered() {
  const q = state.productSearch.toLowerCase();
  return state.products.filter(p => {
    const matchCat = !state.productFilter || p.category === state.productFilter;
    const matchQ = !q || p.name.toLowerCase().includes(q) || p.subcategory.toLowerCase().includes(q);
    return matchCat && matchQ;
  });
}

function renderProducts() {
  const list = getFiltered();
  el('productsEmpty').hidden = list.length > 0;
  el('productsTable').querySelector('tbody').innerHTML = list.map(p => `
    <tr>
      <td><img class="table-thumb" src="${esc(p.image)}" alt="" loading="lazy" /></td>
      <td>
        <div class="product-name-cell">
          <div class="name-col">
            <strong>${esc(p.name)}</strong>
            <span>${esc(p.subcategory)}</span>
          </div>
        </div>
      </td>
      <td><span class="badge ${p.category === 'Semi Joias' ? 'badge-cat-joias' : 'badge-cat-perfumes'}">${esc(p.category)}</span></td>
      <td>${p.price ? `<strong>${esc(p.price)}</strong>` : '<span class="text-muted">sob consulta</span>'}</td>
      <td>
        <span class="star-rating" style="font-size:0.78rem">${starRating(p.rating)}</span>
        <span class="text-muted"> ${p.rating.toFixed(1)}</span>
      </td>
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
}

// ── Product Modal ─────────────────────────────────────────────
function openModal(id = null) {
  const p = id ? state.products.find(x => x.id === id) : null;
  el('modalTitle').textContent = p ? 'Editar Produto' : 'Novo Produto';
  el('modalSave').textContent = p ? 'Salvar alterações' : 'Criar produto';

  el('productId').value           = p?.id ?? '';
  el('fieldName').value           = p?.name ?? '';
  el('fieldCategory').value       = p?.category ?? '';
  el('fieldSubcategory').value    = p?.subcategory ?? '';
  el('fieldBadge').value          = p?.badge ?? '';
  el('fieldDescription').value    = p?.description ?? '';
  el('fieldPrice').value          = p?.price ?? '';
  el('fieldRating').value         = p?.rating ?? 4.5;
  el('fieldReviews').value        = p?.reviews ?? 0;
  el('fieldBestSeller').checked   = p?.bestSeller ?? false;
  el('fieldImage').value          = p?.image ?? '';

  updatePreview(p?.image ?? '');
  el('productModal').hidden = false;
  document.body.style.overflow = 'hidden';
  setTimeout(() => el('fieldName').focus(), 50);
}

function closeModal() {
  el('productModal').hidden = true;
  document.body.style.overflow = '';
}

function updatePreview(url) {
  const img = el('imgPreviewImg');
  const hint = el('imgPreviewHint');
  if (url && url.startsWith('http')) {
    img.src = url; img.hidden = false; hint.hidden = true;
  } else {
    img.hidden = true; hint.hidden = false;
  }
}

async function submitProduct(e) {
  e.preventDefault();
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
    image: el('fieldImage').value.trim(),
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

// ── Content (stats + testimonials) ────────────────────────────
function renderContent() {
  renderStatsEdit(state.settings.stats || []);
  renderTestimonialsEdit(state.settings.testimonials || []);
}

function renderStatsEdit(list) {
  el('statsList').innerHTML = list.map((s, i) => `
    <div class="repeat-item">
      <div class="repeat-fields">
        <input class="field-input" type="text" placeholder="Valor (ex: +120)" value="${esc(s.value)}" data-stat-value="${i}" />
        <input class="field-input" type="text" placeholder="Descrição (ex: clientes encantadas)" value="${esc(s.label)}" data-stat-label="${i}" />
      </div>
      <button class="ann-del" type="button" data-stat-del="${i}" title="Remover">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  `).join('');

  el('statsList').querySelectorAll('[data-stat-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = getStatsFromDOM();
      current.splice(parseInt(btn.dataset.statDel, 10), 1);
      renderStatsEdit(current);
    });
  });
}

function renderTestimonialsEdit(list) {
  el('testimonialsList').innerHTML = list.map((t, i) => `
    <div class="repeat-item repeat-item-col">
      <div class="repeat-fields">
        <input class="field-input" type="text" placeholder="Nome (ex: Camila R.)" value="${esc(t.name)}" data-tst-name="${i}" />
        <input class="field-input" type="text" placeholder="Local (ex: São Paulo · SP)" value="${esc(t.location)}" data-tst-location="${i}" />
        <input class="field-input field-rating-sm" type="number" min="1" max="5" step="1" placeholder="Nota" value="${Number(t.rating) || 5}" data-tst-rating="${i}" />
      </div>
      <textarea class="field-input" rows="2" placeholder="Depoimento..." data-tst-text="${i}">${esc(t.text)}</textarea>
      <button class="ann-del repeat-del-abs" type="button" data-tst-del="${i}" title="Remover">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      </button>
    </div>
  `).join('');

  el('testimonialsList').querySelectorAll('[data-tst-del]').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = getTestimonialsFromDOM();
      current.splice(parseInt(btn.dataset.tstDel, 10), 1);
      renderTestimonialsEdit(current);
    });
  });
}

function getStatsFromDOM() {
  return $$('[data-stat-value]').map((input, i) => ({
    value: input.value.trim(),
    label: (el('statsList').querySelector(`[data-stat-label="${i}"]`)?.value || '').trim(),
  })).filter(s => s.value || s.label);
}

function getTestimonialsFromDOM() {
  return $$('[data-tst-name]').map((input, i) => ({
    name: input.value.trim(),
    location: (el('testimonialsList').querySelector(`[data-tst-location="${i}"]`)?.value || '').trim(),
    rating: parseInt(el('testimonialsList').querySelector(`[data-tst-rating="${i}"]`)?.value, 10) || 5,
    text: (el('testimonialsList').querySelector(`[data-tst-text="${i}"]`)?.value || '').trim(),
  })).filter(t => t.name || t.text);
}

async function submitContent(e) {
  e.preventDefault();
  const body = {
    stats: getStatsFromDOM(),
    testimonials: getTestimonialsFromDOM(),
  };
  try {
    state.settings = await api.put('/api/settings', body);
    renderContent();
    toast('Conteúdo salvo');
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
    renderContent();
    renderSettings();
    navigate('dashboard');
  } catch (err) {
    toast('Erro ao carregar dados: ' + err.message, 'error');
  }
}

// ── Init ──────────────────────────────────────────────────────
async function init() {
  // Check existing token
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

  // Logout
  el('logoutBtn').addEventListener('click', logout);

  // Add product
  el('addProductBtn').addEventListener('click', () => openModal());

  // Product form
  el('productForm').addEventListener('submit', submitProduct);
  el('modalClose').addEventListener('click', closeModal);
  el('modalCancel').addEventListener('click', closeModal);
  el('modalBackdrop').addEventListener('click', closeModal);
  el('fieldImage').addEventListener('input', () => updatePreview(el('fieldImage').value.trim()));

  // Product search/filter
  el('productSearch').addEventListener('input', e => { state.productSearch = e.target.value; renderProducts(); });
  el('productFilter').addEventListener('change', e => { state.productFilter = e.target.value; renderProducts(); });

  // Content
  el('contentForm').addEventListener('submit', submitContent);
  el('addStatBtn').addEventListener('click', () => {
    const current = getStatsFromDOM();
    current.push({ value: '', label: '' });
    renderStatsEdit(current);
  });
  el('addTestimonialBtn').addEventListener('click', () => {
    const current = getTestimonialsFromDOM();
    current.push({ name: '', location: '', rating: 5, text: '' });
    renderTestimonialsEdit(current);
  });

  // Settings
  el('settingsForm').addEventListener('submit', submitSettings);
  el('passwordForm').addEventListener('submit', submitPassword);
  el('addAnnouncementBtn').addEventListener('click', () => {
    const current = getAnnouncementsFromDOM();
    current.push('');
    renderAnnouncements(current);
    const inputs = $$('[data-ann]');
    if (inputs.length) { inputs[inputs.length - 1].focus(); }
  });

  // Confirm dialog
  el('confirmCancel').addEventListener('click', closeConfirm);
  el('confirmBackdrop').addEventListener('click', closeConfirm);

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (!el('productModal').hidden) closeModal();
      if (!el('confirmDialog').hidden) closeConfirm();
    }
  });
}

init();
