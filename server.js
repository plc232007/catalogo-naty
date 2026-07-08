'use strict';

const express = require('express');
const path = require('path');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const store = require('./lib/store');

const app = express();
app.use(express.json({ limit: '8mb' }));
app.use(express.static(path.join(__dirname, 'public')));

const JWT_SECRET = process.env.JWT_SECRET || 'nathalia-secret-change-me';

async function getAdminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  const s = await store.getSettings();
  return s.adminPassword || 'nathalia2024';
}

function requireAuth(req, res, next) {
  const h = req.headers.authorization;
  if (!h?.startsWith('Bearer ')) return res.status(401).json({ error: 'Não autenticado' });
  try {
    jwt.verify(h.slice(7), JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token inválido ou expirado' });
  }
}

function normalizeProduct(input, base = {}) {
  return {
    id: base.id,
    name: String(input.name ?? base.name ?? ''),
    category: String(input.category ?? base.category ?? ''),
    subcategory: String(input.subcategory ?? base.subcategory ?? ''),
    description: String(input.description ?? base.description ?? ''),
    badge: String(input.badge ?? base.badge ?? ''),
    price: String(input.price ?? ''),
    bestSeller: Boolean(input.bestSeller ?? base.bestSeller ?? false),
    inStock: input.inStock === undefined ? (base.inStock ?? true) : Boolean(input.inStock),
    rating: Math.min(5, Math.max(0, Number(input.rating ?? base.rating) || 4.5)),
    reviews: Math.max(0, Math.floor(Number(input.reviews ?? base.reviews) || 0)),
    image: String(input.image ?? base.image ?? ''),
  };
}

// ── Auth ──────────────────────────────────────────────────────
app.post('/api/auth', async (req, res) => {
  try {
    const pw = await getAdminPassword();
    if (req.body.password !== pw) {
      return res.status(401).json({ error: 'Senha incorreta' });
    }
    const token = jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno' });
  }
});

app.get('/api/auth/verify', requireAuth, (_req, res) => res.json({ ok: true }));

app.put('/api/auth/password', requireAuth, async (req, res) => {
  if (process.env.ADMIN_PASSWORD) {
    return res.status(400).json({ error: 'Senha controlada pela variável ADMIN_PASSWORD no .env' });
  }
  const current = await getAdminPassword();
  if (req.body.current !== current) {
    return res.status(401).json({ error: 'Senha atual incorreta' });
  }
  if (!req.body.newPassword || req.body.newPassword.length < 4) {
    return res.status(400).json({ error: 'Nova senha deve ter pelo menos 4 caracteres' });
  }
  const settings = await store.getSettings();
  settings.adminPassword = req.body.newPassword;
  await store.setSettings(settings);
  res.json({ ok: true });
});

// ── Products ──────────────────────────────────────────────────
app.get('/api/products', async (_req, res) => {
  const products = await store.getProducts();
  // Garante o default inStock=true para produtos antigos
  const normalized = products.map(p => ({ inStock: true, ...p }));
  res.json(normalized);
});

app.post('/api/products', requireAuth, async (req, res) => {
  const products = await store.getProducts();
  const product = normalizeProduct(req.body, { id: `prod-${Date.now()}` });
  product.id = `prod-${Date.now()}`;
  products.push(product);
  await store.setProducts(products);
  res.status(201).json(product);
});

app.put('/api/products/:id', requireAuth, async (req, res) => {
  const products = await store.getProducts();
  const i = products.findIndex(p => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Produto não encontrado' });
  const updated = normalizeProduct(req.body, products[i]);
  updated.id = products[i].id;
  products[i] = updated;
  await store.setProducts(products);
  res.json(products[i]);
});

// Quick toggle: PATCH /api/products/:id/stock { inStock: bool }
app.patch('/api/products/:id/stock', requireAuth, async (req, res) => {
  const products = await store.getProducts();
  const i = products.findIndex(p => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Produto não encontrado' });
  products[i].inStock = Boolean(req.body.inStock);
  await store.setProducts(products);
  res.json(products[i]);
});

app.delete('/api/products/:id', requireAuth, async (req, res) => {
  const products = await store.getProducts();
  const filtered = products.filter(p => p.id !== req.params.id);
  if (filtered.length === products.length) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }
  await store.setProducts(filtered);
  res.json({ ok: true });
});

// ── Settings ──────────────────────────────────────────────────
app.get('/api/settings', async (_req, res) => {
  const s = await store.getSettings();
  const { adminPassword: _pw, ...safe } = s;
  res.json(safe);
});

app.put('/api/settings', requireAuth, async (req, res) => {
  const current = await store.getSettings();
  const { adminPassword: _pw, ...updates } = req.body;
  const updated = { ...current, ...updates };
  await store.setSettings(updated);
  const { adminPassword: _pw2, ...safe } = updated;
  res.json(safe);
});

// ── Admin SPA ─────────────────────────────────────────────────
app.get('/admin', (_req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'admin.html'))
);

// ── Export for serverless / boot locally ──────────────────────
module.exports = app;

if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => {
    console.log(`\n✦  Nathalia Joalheria  (storage: ${store.backend})`);
    console.log(`   Site:  http://localhost:${PORT}`);
    console.log(`   Admin: http://localhost:${PORT}/admin\n`);
  });
}
