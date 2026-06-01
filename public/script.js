'use strict';

let WHATSAPP_NUMBER = '5599999999999';

// Catálogo padrão (fallback quando o servidor não está disponível)
let products = [];
const DEFAULT_PRODUCTS = [
  {
    id: 'anel-aurora',
    name: 'Anel Aurora',
    category: 'Semi Joias',
    subcategory: 'Anéis',
    description: 'Anel delicado em banho de ouro 18k, com acabamento sofisticado para composições elegantes do dia a dia.',
    badge: 'Coleção Aurora',
    bestSeller: true,
    rating: 4.9,
    reviews: 64,
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'brinco-lumiere',
    name: 'Brinco Lumière',
    category: 'Semi Joias',
    subcategory: 'Brincos',
    description: 'Brinco com pérola natural e detalhe em ouro champagne. Peça feminina e atemporal.',
    badge: 'Atemporal',
    bestSeller: true,
    rating: 5.0,
    reviews: 38,
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'colar-ponto-luz',
    name: 'Colar Ponto de Luz',
    category: 'Semi Joias',
    subcategory: 'Colares',
    description: 'Colar minimalista com brilho sutil para valorizar o colo com delicadeza. Corrente cadeado fina.',
    badge: 'Delicado',
    bestSeller: false,
    rating: 4.8,
    reviews: 21,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'pulseira-riviera',
    name: 'Pulseira Riviera',
    category: 'Semi Joias',
    subcategory: 'Pulseiras',
    description: 'Pulseira versátil com presença refinada e toque de luxo acessível. Ajuste deslizante.',
    badge: 'Versátil',
    bestSeller: false,
    rating: 4.7,
    reviews: 17,
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'conjunto-golden',
    name: 'Conjunto Golden Essence',
    category: 'Semi Joias',
    subcategory: 'Conjuntos',
    description: 'Conjunto harmonioso de colar e brinco. Sofisticação em uma escolha completa para presente.',
    badge: 'Edição Limitada',
    bestSeller: true,
    rating: 4.9,
    reviews: 42,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'perfume-nude',
    name: 'Mini Perfume Flor de Nude',
    category: 'Mini Perfumes',
    subcategory: 'Feminino',
    description: 'Fragrância floral envolvente, com notas de jasmim e baunilha. Acompanha frasco de bolsa 10ml.',
    badge: 'Bestseller',
    bestSeller: true,
    rating: 4.9,
    reviews: 88,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'perfume-ambar',
    name: 'Mini Perfume Âmbar Chic',
    category: 'Mini Perfumes',
    subcategory: 'Masculino',
    description: 'Aroma amadeirado e marcante. Inspirado em fragrâncias clássicas masculinas.',
    badge: 'Marcante',
    bestSeller: false,
    rating: 4.8,
    reviews: 26,
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'perfume-belle',
    name: 'Mini Perfume Belle Nuit',
    category: 'Mini Perfumes',
    subcategory: 'Feminino',
    description: 'Fragrância oriental com toque glamouroso. Para momentos especiais e noites memoráveis.',
    badge: 'Mais Vendido',
    bestSeller: true,
    rating: 5.0,
    reviews: 102,
    image: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'perfume-fresh',
    name: 'Mini Perfume Fresh Gold',
    category: 'Mini Perfumes',
    subcategory: 'Feminino',
    description: 'Aroma cítrico, leve e elegante. Perfeito para a rotina, com fixação prolongada.',
    badge: 'Novo',
    bestSeller: false,
    rating: 4.7,
    reviews: 14,
    image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85'
  }
];

const $ = (sel, ctx = document) => ctx.querySelector(sel);

const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

const state = {
  filter: 'Todos',
  subcategory: '',
  sort: 'default',
  query: '',
  favorites: new Set(JSON.parse(localStorage.getItem('nathalia:favs') || '[]'))
};

function escapeHtml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const els = {
  grid: $('#catalogGrid'),
  empty: $('[data-empty]'),
  filterButtons: $$('.filter-btn'),
  filterLinks: $$('[data-filter-link]'),
  sortSelect: $('[data-sort]'),
  header: $('.site-header'),
  menuToggle: $('.menu-toggle'),
  navMenu: $('[data-menu]'),
  primaryNav: $('.primary-nav'),
  loader: $('.page-loader'),
  reveal: $$('.section-reveal'),
  searchToggle: $('.search-toggle'),
  searchClose: $('.search-close'),
  searchBar: $('[data-search-bar]'),
  searchInput: $('[data-search-input]'),
  favCount: $('[data-favorites-count]'),
  heroSlides: $$('.hero-slide'),
  heroDots: $('[data-hero-dots]'),
  heroPrev: $('[data-hero-prev]'),
  heroNext: $('[data-hero-next]'),
  quickview: $('[data-quickview]'),
  qvImage: $('[data-qv-image]'),
  qvTitle: $('[data-qv-title]'),
  qvMeta: $('[data-qv-meta]'),
  qvDesc: $('[data-qv-desc]'),
  qvCta: $('[data-qv-cta]'),
  qvFav: $('[data-qv-fav]'),
  qvClose: $$('[data-quickview-close]'),
  newsletter: $('[data-newsletter]'),
  newsletterFeedback: $('[data-newsletter-feedback]'),
  announcementTrack: $('[data-announcement]'),
  storeNameNodes: $$('[data-store-name]'),
  qvStars: $('[data-qv-stars]'),
  qvFeatures: $('[data-qv-features]'),
  statsGrid: $('[data-stats]'),
  testimonialsGrid: $('[data-testimonials]'),
  testimonialsSection: $('.testimonials-section')
};

// Avisos padrão (fallback enquanto as configurações do servidor não chegam)
const DEFAULT_ANNOUNCEMENTS = [
  'Frete grátis em pedidos acima de R$ 299',
  'Atendimento personalizado por WhatsApp',
  'Parcele em até 6x sem juros',
  'Curadoria exclusiva de semi joias e mini perfumes'
];

// Diferenciais exibidos na visão rápida, por categoria — para fazer sentido
// tanto para joias quanto para perfumes.
const QV_FEATURES = {
  'Semi Joias': [
    'Banho de ouro 18k antialérgico',
    'Embalagem premium para presente',
    'Garantia de 6 meses'
  ],
  'Mini Perfumes': [
    'Inspirado nas grandes maisons',
    'Frasco de bolsa prático para levar com você',
    'Alta fixação e projeção'
  ]
};

let currentQv = null;
let heroIndex = 0;
let heroTimer = null;

/* ---------- WhatsApp ---------- */
function whatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
function openWhatsApp(message) {
  window.open(whatsappUrl(message), '_blank', 'noopener,noreferrer');
}

/* ---------- Favorites ---------- */
function saveFavs() {
  localStorage.setItem('nathalia:favs', JSON.stringify([...state.favorites]));
  if (els.favCount) {
    els.favCount.textContent = state.favorites.size;
    els.favCount.classList.toggle('show', state.favorites.size > 0);
  }
}
function toggleFavorite(id) {
  if (state.favorites.has(id)) {
    state.favorites.delete(id);
    showToast('Removido dos favoritos');
  } else {
    state.favorites.add(id);
    showToast('Adicionado aos favoritos ♡');
  }
  saveFavs();
  renderCatalog();
}

/* ---------- Toast ---------- */
let toastTimer = null;
function showToast(message) {
  let toast = $('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

/* ---------- Store settings (announcements / name) ---------- */
function renderAnnouncements(list) {
  if (!els.announcementTrack) return;
  const items = (Array.isArray(list) && list.length) ? list : DEFAULT_ANNOUNCEMENTS;
  // Duplica os itens para que o marquee (translateX -50%) faça loop contínuo.
  els.announcementTrack.innerHTML = [...items, ...items]
    .map(t => `<span>✦ ${escapeHtml(t)}</span>`).join('');
}

function applyStoreName(name) {
  if (!name) return;
  els.storeNameNodes.forEach(n => { n.textContent = name; });
  document.title = `${name} — Semi Joias & Mini Perfumes`;
}

function renderStats(list) {
  if (!els.statsGrid || !Array.isArray(list) || !list.length) return;
  els.statsGrid.innerHTML = list.map(s =>
    `<div><strong>${escapeHtml(s.value)}</strong><span>${escapeHtml(s.label)}</span></div>`
  ).join('');
}

function renderTestimonials(list) {
  if (!els.testimonialsGrid) return;
  const items = Array.isArray(list) ? list : [];
  // Sem depoimentos cadastrados, a seção inteira é escondida — nada de espaço vazio.
  if (els.testimonialsSection) {
    els.testimonialsSection.hidden = items.length === 0;
    // Garante visibilidade caso a animação de reveal já tenha passado.
    if (items.length) els.testimonialsSection.classList.add('visible');
  }
  els.testimonialsGrid.innerHTML = items.map(t => {
    const stars = Math.max(0, Math.min(5, Math.round(Number(t.rating) || 5)));
    return `
    <article class="testimonial-card">
      <div class="stars">${'★'.repeat(stars)}${'☆'.repeat(5 - stars)}</div>
      <p>“${escapeHtml(t.text)}”</p>
      <footer><strong>${escapeHtml(t.name)}</strong><span>${escapeHtml(t.location)}</span></footer>
    </article>`;
  }).join('');
}

/* ---------- Catalog ---------- */
function getFilteredProducts() {
  let list = products.filter(p => {
    if (state.filter === 'Todos') return true;
    if (state.filter === 'Mais Vendidos') return p.bestSeller;
    if (state.filter === 'Favoritos') return state.favorites.has(p.id);
    return p.category === state.filter;
  });

  if (state.subcategory) {
    list = list.filter(p => p.subcategory === state.subcategory);
  }

  if (state.query.trim()) {
    const q = state.query.toLowerCase();
    list = list.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.subcategory.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q)
    );
  }

  switch (state.sort) {
    case 'bestsellers':
      list = [...list].sort((a, b) => (b.bestSeller - a.bestSeller) || (b.rating - a.rating));
      break;
    case 'az':
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'za':
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
      break;
  }

  return list;
}

function productCard(p) {
  const isFav = state.favorites.has(p.id);
  const badgeClass = p.bestSeller ? 'is-best' : '';
  return `
    <article class="product-card" data-product-id="${p.id}">
      <div class="product-image">
        <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy">
        <span class="product-badge ${badgeClass}">${p.bestSeller ? 'Best Seller' : escapeHtml(p.badge)}</span>
        <button class="product-fav ${isFav ? 'active' : ''}" type="button" aria-label="Favoritar" data-fav="${p.id}">
          <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6">
            <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>
          </svg>
        </button>
        <div class="product-overlay">
          <button type="button" data-quickview-open="${p.id}">Visão rápida</button>
          <button type="button" data-buy="${p.id}">Consultar</button>
        </div>
      </div>
      <div class="product-content">
        <span class="product-meta">${escapeHtml(p.category)} · ${escapeHtml(p.subcategory)}</span>
        <h3>${escapeHtml(p.name)}</h3>
        <div class="product-rating">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))}<span>(${p.reviews})</span></div>
        <div class="product-price">${p.price ? escapeHtml(p.price) : 'Valor sob consulta'}</div>
        <div class="product-installment">${p.price ? 'ou 6x sem juros · WhatsApp' : 'Consultar valor pelo WhatsApp'}</div>
      </div>
    </article>
  `;
}

function renderCatalog() {
  const list = getFilteredProducts();
  els.grid.innerHTML = list.map(productCard).join('');
  if (els.empty) els.empty.hidden = list.length > 0;

  els.grid.querySelectorAll('[data-fav]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(btn.dataset.fav);
    });
  });

  els.grid.querySelectorAll('[data-quickview-open]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      openQuickView(btn.dataset.quickviewOpen);
    });
  });

  els.grid.querySelectorAll('[data-buy]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const p = products.find(x => x.id === btn.dataset.buy);
      if (p) openWhatsApp(`Olá Nathalia! Tenho interesse em: ${p.name} — gostaria de consultar valor e disponibilidade.`);
    });
  });

  els.grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', () => openQuickView(card.dataset.productId));
  });
}

function setFilter(filter, subcategory = '') {
  state.filter = filter;
  state.subcategory = subcategory;
  els.filterButtons.forEach(b => b.classList.toggle('active', b.dataset.filter === filter));
  renderCatalog();
}

/* ---------- Quick View ---------- */
function openQuickView(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  currentQv = p;
  els.qvImage.src = p.image;
  els.qvImage.alt = p.name;
  els.qvTitle.textContent = p.name;
  els.qvMeta.textContent = `${p.category} · ${p.subcategory}`;
  els.qvDesc.textContent = p.description;
  els.qvFav.textContent = state.favorites.has(p.id) ? '♥ Favoritado' : '♡ Favoritar';

  if (els.qvStars) {
    const full = Math.round(p.rating);
    els.qvStars.innerHTML =
      `${'★'.repeat(full)}${'☆'.repeat(5 - full)} ` +
      `<span>${p.rating.toFixed(1)} · ${p.reviews} ${p.reviews === 1 ? 'avaliação' : 'avaliações'}</span>`;
  }
  if (els.qvFeatures) {
    const feats = QV_FEATURES[p.category] || [];
    els.qvFeatures.innerHTML = feats.map(f => `<li>${escapeHtml(f)}</li>`).join('');
  }

  const priceEl = els.quickview.querySelector('.qv-price-label');
  if (priceEl) priceEl.textContent = p.price || 'Valor sob consulta';
  els.quickview.hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeQuickView() {
  els.quickview.hidden = true;
  document.body.style.overflow = '';
  currentQv = null;
}

/* ---------- Hero carousel ---------- */
function setupHero() {
  if (!els.heroSlides.length) return;

  els.heroSlides.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', `Slide ${i + 1}`);
    if (i === 0) dot.classList.add('is-active');
    dot.addEventListener('click', () => goToSlide(i));
    els.heroDots.appendChild(dot);
  });

  els.heroPrev.addEventListener('click', () => goToSlide(heroIndex - 1));
  els.heroNext.addEventListener('click', () => goToSlide(heroIndex + 1));

  startHeroTimer();
}
function goToSlide(idx) {
  const total = els.heroSlides.length;
  heroIndex = ((idx % total) + total) % total;
  els.heroSlides.forEach((s, i) => s.classList.toggle('is-active', i === heroIndex));
  els.heroDots.querySelectorAll('button').forEach((d, i) => d.classList.toggle('is-active', i === heroIndex));
  startHeroTimer();
}
function startHeroTimer() {
  clearInterval(heroTimer);
  heroTimer = setInterval(() => goToSlide(heroIndex + 1), 6500);
}

/* ---------- Navigation ---------- */
function setupNavigation() {
  els.menuToggle.addEventListener('click', () => {
    const isOpen = els.primaryNav.classList.toggle('open');
    els.menuToggle.classList.toggle('active', isOpen);
    els.menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('menu-open', isOpen);
  });

  els.navMenu.querySelectorAll('a').forEach(a => {
    a.addEventListener('click', () => {
      els.primaryNav.classList.remove('open');
      els.menuToggle.classList.remove('active');
      els.menuToggle.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('menu-open');
    });
  });

  window.addEventListener('scroll', () => {
    els.header.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });
}

/* ---------- Search ---------- */
function setupSearch() {
  els.searchToggle.addEventListener('click', () => {
    const open = els.searchBar.classList.toggle('open');
    els.searchBar.setAttribute('aria-hidden', String(!open));
    if (open) setTimeout(() => els.searchInput.focus(), 200);
  });
  els.searchClose.addEventListener('click', () => {
    els.searchBar.classList.remove('open');
    els.searchInput.value = '';
    state.query = '';
    renderCatalog();
  });
  els.searchInput.addEventListener('input', () => {
    state.query = els.searchInput.value;
    renderCatalog();
    if (state.query.trim()) {
      document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
    }
  });
}

/* ---------- Filters & sort ---------- */
function setupFilters() {
  els.filterButtons.forEach(b => {
    b.addEventListener('click', () => setFilter(b.dataset.filter));
  });
  els.filterLinks.forEach(l => {
    l.addEventListener('click', () => setFilter(l.dataset.filterLink, l.dataset.subfilter || ''));
  });
  els.sortSelect.addEventListener('change', () => {
    state.sort = els.sortSelect.value;
    renderCatalog();
  });
}

/* ---------- WhatsApp links ---------- */
function setupWhatsAppLinks() {
  document.querySelectorAll('[data-whatsapp]').forEach(link => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const context = link.dataset.whatsapp || 'Atendimento Nathalia';
      openWhatsApp(`Olá Nathalia! Vim pelo site e gostaria de saber mais sobre ${context} ✦`);
    });
  });
}

/* ---------- Quick View setup ---------- */
function setupQuickView() {
  els.qvClose.forEach(b => b.addEventListener('click', closeQuickView));
  els.qvCta.addEventListener('click', () => {
    if (!currentQv) return;
    openWhatsApp(`Olá Nathalia! Vim pela visão rápida e tenho interesse em: ${currentQv.name}. Pode me passar mais informações?`);
  });
  els.qvFav.addEventListener('click', () => {
    if (!currentQv) return;
    toggleFavorite(currentQv.id);
    els.qvFav.textContent = state.favorites.has(currentQv.id) ? '♥ Favoritado' : '♡ Favoritar';
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !els.quickview.hidden) closeQuickView();
  });
}

/* ---------- Reveal animation ---------- */
function setupReveal() {
  if (!('IntersectionObserver' in window)) {
    els.reveal.forEach(el => el.classList.add('visible'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.reveal.forEach(el => io.observe(el));
}

/* ---------- Newsletter ---------- */
function setupNewsletter() {
  els.newsletter.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = els.newsletter.querySelector('input[type=email]');
    if (!input.value) return;
    els.newsletterFeedback.textContent = `Pronto! Em breve enviaremos novidades para ${input.value}.`;
    input.value = '';
    setTimeout(() => { els.newsletterFeedback.textContent = ''; }, 6000);
  });
}

/* ---------- Year ---------- */
function setupYear() {
  const y = $('#currentYear');
  if (y) y.textContent = new Date().getFullYear();
}

/* ---------- Init ---------- */
window.addEventListener('load', () => {
  els.loader.classList.add('hidden');
});

// Render immediately with defaults so the page is not empty
products = [...DEFAULT_PRODUCTS];
renderCatalog();
renderAnnouncements(DEFAULT_ANNOUNCEMENTS);
renderTestimonials([]); // esconde a seção até as configurações chegarem
saveFavs();
setupNavigation();
setupFilters();
setupSearch();
setupWhatsAppLinks();
setupQuickView();
setupReveal();
setupHero();
setupNewsletter();
setupYear();

// Silently update from server in the background
(async () => {
  try {
    const [pRes, sRes] = await Promise.all([
      fetch('/api/products').catch(() => null),
      fetch('/api/settings').catch(() => null),
    ]);
    let changed = false;
    if (pRes?.ok) {
      const data = await pRes.json();
      if (Array.isArray(data) && data.length) { products = data; changed = true; }
    }
    if (sRes?.ok) {
      const s = await sRes.json();
      if (s.whatsapp) WHATSAPP_NUMBER = s.whatsapp;
      renderAnnouncements(s.announcements);
      applyStoreName(s.storeName);
      renderStats(s.stats);
      renderTestimonials(s.testimonials);
    }
    if (changed) renderCatalog();
  } catch (_) {}
})();
