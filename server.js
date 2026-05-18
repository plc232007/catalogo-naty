'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const PRODUCTS_FILE = path.join(__dirname, 'data', 'products.json');
const SETTINGS_FILE = path.join(__dirname, 'data', 'settings.json');
const JWT_SECRET = process.env.JWT_SECRET || 'nathalia-secret-change-me';

function readJSON(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}
function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

function getAdminPassword() {
  if (process.env.ADMIN_PASSWORD) return process.env.ADMIN_PASSWORD;
  try {
    return readJSON(SETTINGS_FILE).adminPassword || 'nathalia2024';
  } catch {
    return 'nathalia2024';
  }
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

// ── Auth ──────────────────────────────────────────────────────
app.post('/api/auth', (req, res) => {
  if (req.body.password !== getAdminPassword()) {
    return res.status(401).json({ error: 'Senha incorreta' });
  }
  const token = jwt.sign({ admin: true }, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token });
});

app.get('/api/auth/verify', requireAuth, (_req, res) => res.json({ ok: true }));

app.put('/api/auth/password', requireAuth, (req, res) => {
  if (process.env.ADMIN_PASSWORD) {
    return res.status(400).json({ error: 'Senha controlada pela variável ADMIN_PASSWORD no .env' });
  }
  if (req.body.current !== getAdminPassword()) {
    return res.status(401).json({ error: 'Senha atual incorreta' });
  }
  if (!req.body.newPassword || req.body.newPassword.length < 4) {
    return res.status(400).json({ error: 'Nova senha deve ter pelo menos 4 caracteres' });
  }
  const settings = readJSON(SETTINGS_FILE);
  settings.adminPassword = req.body.newPassword;
  writeJSON(SETTINGS_FILE, settings);
  res.json({ ok: true });
});

// ── Products ──────────────────────────────────────────────────
app.get('/api/products', (_req, res) => res.json(readJSON(PRODUCTS_FILE)));

app.post('/api/products', requireAuth, (req, res) => {
  const products = readJSON(PRODUCTS_FILE);
  const product = {
    id: `prod-${Date.now()}`,
    name: String(req.body.name || ''),
    category: String(req.body.category || ''),
    subcategory: String(req.body.subcategory || ''),
    description: String(req.body.description || ''),
    badge: String(req.body.badge || ''),
    price: String(req.body.price || ''),
    bestSeller: Boolean(req.body.bestSeller),
    rating: Math.min(5, Math.max(0, Number(req.body.rating) || 4.5)),
    reviews: Math.max(0, Math.floor(Number(req.body.reviews) || 0)),
    image: String(req.body.image || '')
  };
  products.push(product);
  writeJSON(PRODUCTS_FILE, products);
  res.status(201).json(product);
});

app.put('/api/products/:id', requireAuth, (req, res) => {
  const products = readJSON(PRODUCTS_FILE);
  const i = products.findIndex(p => p.id === req.params.id);
  if (i === -1) return res.status(404).json({ error: 'Produto não encontrado' });
  products[i] = {
    ...products[i],
    name: String(req.body.name || products[i].name),
    category: String(req.body.category || products[i].category),
    subcategory: String(req.body.subcategory || products[i].subcategory),
    description: String(req.body.description || products[i].description),
    badge: String(req.body.badge || products[i].badge),
    price: String(req.body.price || ''),
    bestSeller: Boolean(req.body.bestSeller),
    rating: Math.min(5, Math.max(0, Number(req.body.rating) || products[i].rating)),
    reviews: Math.max(0, Math.floor(Number(req.body.reviews) || products[i].reviews)),
    image: String(req.body.image || products[i].image)
  };
  writeJSON(PRODUCTS_FILE, products);
  res.json(products[i]);
});

app.delete('/api/products/:id', requireAuth, (req, res) => {
  const products = readJSON(PRODUCTS_FILE);
  const filtered = products.filter(p => p.id !== req.params.id);
  if (filtered.length === products.length) {
    return res.status(404).json({ error: 'Produto não encontrado' });
  }
  writeJSON(PRODUCTS_FILE, filtered);
  res.json({ ok: true });
});

// ── Settings ──────────────────────────────────────────────────
app.get('/api/settings', (_req, res) => {
  const s = readJSON(SETTINGS_FILE);
  const { adminPassword: _pw, ...safe } = s;
  res.json(safe);
});

app.put('/api/settings', requireAuth, (req, res) => {
  const current = readJSON(SETTINGS_FILE);
  const { adminPassword: _pw, ...updates } = req.body;
  const updated = { ...current, ...updates };
  writeJSON(SETTINGS_FILE, updated);
  const { adminPassword: _pw2, ...safe } = updated;
  res.json(safe);
});

// ── Admin SPA ─────────────────────────────────────────────────
app.get('/admin', (_req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'admin.html'))
);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n✦  Nathalia Joalheria`);
  console.log(`   Site:  http://localhost:${PORT}`);
  console.log(`   Admin: http://localhost:${PORT}/admin\n`);
});
