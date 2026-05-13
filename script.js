'use strict';

/**
 * Nathalia - Catálogo digital premium
 * Troque o número abaixo pelo WhatsApp real da marca no formato:
 * 55 + DDD + número. Exemplo: 5561999999999
 */
const WHATSAPP_NUMBER = '5599999999999';

const products = [
  {
    name: 'Anel Dourado Aurora',
    category: 'Semi Joias',
    subcategory: 'Anéis',
    description: 'Anel delicado com acabamento sofisticado para composições elegantes.',
    badge: 'Premium',
    bestSeller: true,
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Brinco Pérola Lumière',
    category: 'Semi Joias',
    subcategory: 'Brincos',
    description: 'Peça feminina e atemporal, perfeita para ocasiões especiais ou uso diário.',
    badge: 'Elegante',
    bestSeller: true,
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Colar Ponto de Luz',
    category: 'Semi Joias',
    subcategory: 'Colares',
    description: 'Colar minimalista com brilho sutil para valorizar o colo com delicadeza.',
    badge: 'Delicado',
    bestSeller: false,
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Pulseira Riviera Soft',
    category: 'Semi Joias',
    subcategory: 'Pulseiras',
    description: 'Pulseira versátil com presença refinada e toque de luxo acessível.',
    badge: 'Charmosa',
    bestSeller: false,
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Conjunto Golden Essence',
    category: 'Semi Joias',
    subcategory: 'Conjuntos',
    description: 'Conjunto harmonioso para quem busca sofisticação em uma escolha completa.',
    badge: 'Coleção',
    bestSeller: true,
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Mini Perfume Flor de Nude',
    category: 'Mini Perfumes',
    subcategory: 'Femininos',
    description: 'Fragrância feminina, delicada e envolvente para carregar na bolsa.',
    badge: 'Feminino',
    bestSeller: true,
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Mini Perfume Âmbar Chic',
    category: 'Mini Perfumes',
    subcategory: 'Masculinos',
    description: 'Aroma marcante, elegante e moderno para presença sofisticada.',
    badge: 'Marcante',
    bestSeller: false,
    image: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Mini Perfume Belle Nuit',
    category: 'Mini Perfumes',
    subcategory: 'Mais vendidos',
    description: 'Fragrância envolvente com toque glamouroso para momentos especiais.',
    badge: 'Mais vendido',
    bestSeller: true,
    image: 'https://images.unsplash.com/photo-1615634260167-c8cdede054de?auto=format&fit=crop&w=900&q=85'
  },
  {
    name: 'Mini Perfume Fresh Gold',
    category: 'Mini Perfumes',
    subcategory: 'Femininos',
    description: 'Aroma leve, fresco e elegante para uma rotina cheia de personalidade.',
    badge: 'Novo',
    bestSeller: false,
    image: 'https://images.unsplash.com/photo-1590736969955-71cc94901144?auto=format&fit=crop&w=900&q=85'
  }
];

const catalogGrid = document.querySelector('#catalogGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const filterLinks = document.querySelectorAll('[data-filter-link]');
const header = document.querySelector('.site-header');
const menuToggle = document.querySelector('.menu-toggle');
const navMenu = document.querySelector('[data-menu]');
const loader = document.querySelector('.page-loader');
const revealElements = document.querySelectorAll('.section-reveal');

function getWhatsAppUrl(message) {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodedMessage}`;
}

function openWhatsApp(message) {
  window.open(getWhatsAppUrl(message), '_blank', 'noopener,noreferrer');
}

function createProductCard(product) {
  const premiumSeal = product.bestSeller ? 'Mais vendido' : product.badge;

  return `
    <article class="product-card" data-category="${product.category}" data-best-seller="${product.bestSeller}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <span class="product-badge">${premiumSeal}</span>
      </div>
      <div class="product-content">
        <span class="product-meta">${product.category} • ${product.subcategory}</span>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <button class="product-whatsapp" type="button" data-product-name="${product.name}">
          Consultar pelo WhatsApp
        </button>
      </div>
    </article>
  `;
}

function renderCatalog(filter = 'Todos') {
  const filteredProducts = products.filter((product) => {
    if (filter === 'Todos') return true;
    if (filter === 'Mais Vendidos') return product.bestSeller;
    return product.category === filter;
  });

  catalogGrid.innerHTML = filteredProducts.map(createProductCard).join('');

  catalogGrid.querySelectorAll('[data-product-name]').forEach((button) => {
    button.addEventListener('click', () => {
      const productName = button.dataset.productName;
      openWhatsApp(`Olá Nathalia! Tenho interesse no produto: ${productName} ✨`);
    });
  });
}

function setActiveFilter(filter) {
  filterButtons.forEach((button) => {
    button.classList.toggle('active', button.dataset.filter === filter);
  });
  renderCatalog(filter);
}

function closeMenu() {
  menuToggle.classList.remove('active');
  navMenu.classList.remove('open');
  menuToggle.setAttribute('aria-expanded', 'false');
  document.body.classList.remove('menu-open');
}

function initializeNavigation() {
  menuToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    menuToggle.classList.toggle('active', isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('menu-open', isOpen);
  });

  navMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 24);
  }, { passive: true });
}

function initializeFilters() {
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      setActiveFilter(button.dataset.filter);
    });
  });

  filterLinks.forEach((link) => {
    link.addEventListener('click', () => {
      setActiveFilter(link.dataset.filterLink);
    });
  });
}

function initializeWhatsAppLinks() {
  document.querySelectorAll('[data-whatsapp]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const context = link.dataset.whatsapp || 'Atendimento Nathalia';
      openWhatsApp(`Olá Nathalia! Vim pelo site e gostaria de saber mais sobre ${context} ✨`);
    });
  });
}

function initializeRevealAnimation() {
  if (!('IntersectionObserver' in window)) {
    revealElements.forEach((element) => element.classList.add('visible'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  revealElements.forEach((element) => observer.observe(element));
}

function initializeYear() {
  const yearElement = document.querySelector('#currentYear');
  if (yearElement) {
    yearElement.textContent = new Date().getFullYear();
  }
}

window.addEventListener('load', () => {
  loader.classList.add('hidden');
});

renderCatalog();
initializeNavigation();
initializeFilters();
initializeWhatsAppLinks();
initializeRevealAnimation();
initializeYear();
