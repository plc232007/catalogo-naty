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
    inStock: true,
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
  sort: 'default',
  query: '',
  favorites: new Set(JSON.parse(localStorage.getItem('nathalia:favs') || '[]'))
};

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
  newsletterFeedback: $('[data-newsletter-feedback]')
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

/* ---------- Catalog ---------- */
function getFilteredProducts() {
  let list = products.filter(p => {
    if (state.filter === 'Todos') return true;
    if (state.filter === 'Mais Vendidos') return p.bestSeller;
    return p.category === state.filter;
  });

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
  const out = p.inStock === false;
  const badgeClass = p.bestSeller ? 'is-best' : '';
  return `
    <article class="product-card ${out ? 'is-sold-out' : ''}" data-product-id="${p.id}">
      <div class="product-image">
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        ${out ? '<span class="product-soldout">Esgotado</span>' : `<span class="product-badge ${badgeClass}">${p.bestSeller ? 'Best Seller' : p.badge}</span>`}
        <button class="product-fav ${isFav ? 'active' : ''}" type="button" aria-label="Favoritar" data-fav="${p.id}">
          <svg viewBox="0 0 24 24" fill="${isFav ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.6">
            <path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/>
          </svg>
        </button>
        <div class="product-overlay">
          <button type="button" data-quickview-open="${p.id}">Visão rápida</button>
          <button type="button" data-buy="${p.id}">${out ? 'Aviso de retorno' : 'Consultar'}</button>
        </div>
      </div>
      <div class="product-content">
        <span class="product-meta">${p.category} · ${p.subcategory}</span>
        <h3>${p.name}</h3>
        <div class="product-rating">${'★'.repeat(Math.round(p.rating))}${'☆'.repeat(5 - Math.round(p.rating))}<span>(${p.reviews})</span></div>
        <div class="product-price">${p.price || 'Valor sob consulta'}</div>
        <div class="product-installment">${out ? 'Item indisponível no momento' : 'ou 6x sem juros · WhatsApp'}</div>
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
      if (!p) return;
      const msg = p.inStock === false
        ? `Olá Nathalia! Gostaria de ser avisada quando o ${p.name} voltar ao estoque ✦`
        : `Olá Nathalia! Tenho interesse em: ${p.name} — gostaria de consultar valor e disponibilidade.`;
      openWhatsApp(msg);
    });
  });

  els.grid.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', () => openQuickView(card.dataset.productId));
  });
}

function setFilter(filter) {
  state.filter = filter;
  els.filterButtons.forEach(b => {
    const isActive = b.dataset.filter === filter;
    b.classList.toggle('active', isActive);
    if (isActive) b.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  });
  renderCatalog();
}

/* ---------- Quick View ---------- */
function openQuickView(id) {
  const p = products.find(x => x.id === id);
  if (!p) return;
  currentQv = p;
  const out = p.inStock === false;
  els.qvImage.src = p.image;
  els.qvImage.alt = p.name;
  els.qvTitle.textContent = p.name;
  els.qvMeta.textContent = `${p.category} · ${p.subcategory}${out ? ' · Esgotado' : ''}`;
  els.qvDesc.textContent = p.description;
  els.qvFav.textContent = state.favorites.has(p.id) ? '♥ Favoritado' : '♡ Favoritar';
  els.qvCta.textContent = out ? 'Avise-me quando voltar' : 'Consultar pelo WhatsApp';
  els.quickview.classList.toggle('is-sold-out', out);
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

/* ---------- Hero swipe (touch) ---------- */
function setupHeroSwipe() {
  const hero = $('.hero');
  const hint = $('[data-hero-swipe-hint]');
  if (!hero) return;

  let startX = 0, startY = 0, tracking = false;

  function dismissHint() {
    if (hint && !hint.classList.contains('dismissed')) hint.classList.add('dismissed');
  }

  hero.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  hero.addEventListener('touchmove', (e) => {
    if (!tracking) return;
    dismissHint();
  }, { passive: true });

  hero.addEventListener('touchend', (e) => {
    if (!tracking) return;
    tracking = false;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - startX;
    const dy = touch.clientY - startY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      goToSlide(heroIndex + (dx < 0 ? 1 : -1));
    }
  });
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
    l.addEventListener('click', () => setFilter(l.dataset.filterLink));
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
    const msg = currentQv.inStock === false
      ? `Olá Nathalia! Quero ser avisada quando o ${currentQv.name} voltar ao estoque ✦`
      : `Olá Nathalia! Vim pela visão rápida e tenho interesse em: ${currentQv.name}. Pode me passar mais informações?`;
    openWhatsApp(msg);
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

/* ---------- Motion capability check ---------- */
const canAnimate = window.matchMedia('(pointer: fine)').matches &&
  !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Hero parallax + first-interaction sparkle ---------- */
function setupHeroInteractions() {
  const hero = $('.hero');
  const sparkleLayer = $('[data-hero-sparkles]');
  if (!hero || !sparkleLayer) return;

  function spawnSparkle(x, y, big) {
    const s = document.createElement('span');
    s.className = 'sparkle';
    const size = big ? (10 + Math.random() * 10) : (4 + Math.random() * 5);
    s.style.width = `${size}px`;
    s.style.height = `${size}px`;
    s.style.left = `${x}px`;
    s.style.top = `${y}px`;
    sparkleLayer.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }

  let firstInteractionDone = false;
  function triggerFirstInteraction(x, y) {
    if (firstInteractionDone) return;
    firstInteractionDone = true;
    const count = 18;
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const dist = 40 + Math.random() * 70;
      setTimeout(() => spawnSparkle(x + Math.cos(angle) * dist, y + Math.sin(angle) * dist, true), i * 12);
    }
    const activeH1 = document.querySelector('.hero-slide.is-active h1');
    if (activeH1) {
      activeH1.classList.add('shimmer-sweep');
      setTimeout(() => activeH1.classList.remove('shimmer-sweep'), 1200);
    }
  }

  if (!canAnimate) {
    hero.addEventListener('pointerdown', (e) => {
      const rect = hero.getBoundingClientRect();
      triggerFirstInteraction(e.clientX - rect.left, e.clientY - rect.top);
    }, { once: true });
    return;
  }

  let rafId = null;
  let targetX = 0, targetY = 0, curX = 0, curY = 0;
  let sparkleThrottle = 0;

  function updateParallax() {
    curX += (targetX - curX) * 0.08;
    curY += (targetY - curY) * 0.08;

    const activeSlide = document.querySelector('.hero-slide.is-active');
    if (activeSlide) {
      activeSlide.style.transform = `scale(1.06) translate3d(${(curX * -16).toFixed(2)}px, ${(curY * -12).toFixed(2)}px, 0)`;
    }
    const activeInner = document.querySelector('.hero-slide.is-active .hero-inner');
    if (activeInner) {
      activeInner.style.transform = `translate3d(${(curX * 10).toFixed(2)}px, ${(curY * 6).toFixed(2)}px, 0)`;
    }

    if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) {
      rafId = requestAnimationFrame(updateParallax);
    } else {
      rafId = null;
    }
  }

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    triggerFirstInteraction(x, y);

    targetX = (x / rect.width - 0.5) * 2;
    targetY = (y / rect.height - 0.5) * 2;

    sparkleThrottle++;
    if (sparkleThrottle % 4 === 0) spawnSparkle(x, y, false);

    if (!rafId) rafId = requestAnimationFrame(updateParallax);
  });

  hero.addEventListener('mouseleave', () => {
    targetX = 0; targetY = 0;
    if (!rafId) rafId = requestAnimationFrame(updateParallax);
  });
}

/* ---------- Tilt effect (product & collection cards) ---------- */
function setupTilt() {
  if (!canAnimate) return;
  [$('.catalog-grid'), $('.collections-grid')].forEach(container => {
    if (!container) return;
    container.addEventListener('mousemove', (e) => {
      const card = e.target.closest('.product-card, .collection-card');
      if (card) applyTilt(card, e);
    });
    container.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.product-card, .collection-card');
      if (!card || card.contains(e.relatedTarget)) return;
      resetTilt(card);
    });
  });
}
function applyTilt(card, e) {
  card.style.transition = 'transform 0.05s linear';
  const rect = card.getBoundingClientRect();
  const px = (e.clientX - rect.left) / rect.width - 0.5;
  const py = (e.clientY - rect.top) / rect.height - 0.5;
  const isCollection = card.classList.contains('collection-card');
  const maxTilt = isCollection ? 4 : 7;
  const lift = isCollection ? 0 : -6;
  card.style.transform = `perspective(900px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translateY(${lift}px)`;
}
function resetTilt(card) {
  card.style.transition = 'transform 0.5s cubic-bezier(0.16,1,0.3,1)';
  card.style.transform = '';
  setTimeout(() => { card.style.transition = ''; }, 500);
}

/* ---------- Scroll parallax (lookbook & about images) ---------- */
function setupScrollParallax() {
  if (!canAnimate) return;
  const looks = $$('.look');
  const aboutImg = $('.about-image');
  if (!looks.length && !aboutImg) return;

  const baseOffset = (el) => (el.classList.contains('look-2') || el.classList.contains('look-4')) ? 40 : 0;

  let ticking = false;
  function update() {
    const vh = window.innerHeight;
    looks.forEach(el => {
      const rect = el.getBoundingClientRect();
      const ratio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const py = Math.max(-18, Math.min(18, ratio * 30));
      el.style.transform = `translateY(${(baseOffset(el) + py).toFixed(1)}px)`;
    });
    if (aboutImg) {
      const rect = aboutImg.getBoundingClientRect();
      const ratio = (rect.top + rect.height / 2 - vh / 2) / vh;
      const py = Math.max(-16, Math.min(16, ratio * 26));
      aboutImg.style.transform = `translateY(${py.toFixed(1)}px)`;
    }
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener('resize', update);
  update();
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

/* ---------- Back to top ---------- */
function setupBackToTop() {
  const btn = $('[data-back-to-top]');
  if (!btn) return;
  btn.hidden = false;
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      btn.classList.toggle('show', window.scrollY > window.innerHeight * 0.8);
      ticking = false;
    });
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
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
saveFavs();
setupNavigation();
setupFilters();
setupSearch();
setupWhatsAppLinks();
setupQuickView();
setupReveal();
setupHero();
setupHeroSwipe();
setupHeroInteractions();
setupTilt();
setupScrollParallax();
setupNewsletter();
setupBackToTop();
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
    }
    if (changed) renderCatalog();
  } catch (_) {}
})();
