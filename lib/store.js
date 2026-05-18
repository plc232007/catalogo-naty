'use strict';

/**
 * Storage abstraction.
 * - Local dev → reads/writes JSON files under /data
 * - Upstash Redis (Vercel marketplace) → reads/writes Redis keys
 *
 * Both backends expose the same interface:
 *   getProducts() / setProducts(arr)
 *   getSettings() / setSettings(obj)
 *
 * Accepts either of the env var pairs commonly injected by hosts:
 *   UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN  (Upstash via Vercel Marketplace)
 *   KV_REST_API_URL       + KV_REST_API_TOKEN         (legacy Vercel KV; still works with @upstash/redis)
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const PRODUCTS_FILE = path.join(DATA_DIR, 'products.json');
const SETTINGS_FILE = path.join(DATA_DIR, 'settings.json');

const REDIS_PRODUCTS_KEY = 'nathalia:products';
const REDIS_SETTINGS_KEY = 'nathalia:settings';

const REDIS_URL = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const REDIS_TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;

let redisClient = null;
if (REDIS_URL && REDIS_TOKEN) {
  try {
    const { Redis } = require('@upstash/redis');
    redisClient = new Redis({ url: REDIS_URL, token: REDIS_TOKEN });
  } catch (err) {
    console.warn('[store] @upstash/redis não encontrado, voltando para filesystem');
  }
}

function readJSON(file, fallback) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch {
    return fallback;
  }
}

function writeJSON(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), 'utf8');
}

// In-memory cache used as last-resort fallback when both Redis and filesystem
// are unavailable for writes (e.g. running on Vercel without Upstash configured).
const memCache = {
  products: null,
  settings: null,
};

function defaultSettings() {
  return {
    storeName: 'Nathalia Joalheria',
    whatsapp: '5599999999999',
    announcements: [
      'Frete grátis em pedidos acima de R$ 299',
      'Atendimento personalizado por WhatsApp',
      'Parcele em até 6x sem juros',
    ],
  };
}

async function getProducts() {
  if (redisClient) {
    const data = await redisClient.get(REDIS_PRODUCTS_KEY);
    if (data) return data;
    // Seed on first access from the JSON bundled in the repo
    const seed = readJSON(PRODUCTS_FILE, []);
    if (seed.length) await redisClient.set(REDIS_PRODUCTS_KEY, seed);
    return seed;
  }
  if (memCache.products) return memCache.products;
  return readJSON(PRODUCTS_FILE, []);
}

async function setProducts(list) {
  if (redisClient) {
    await redisClient.set(REDIS_PRODUCTS_KEY, list);
    return;
  }
  try {
    writeJSON(PRODUCTS_FILE, list);
  } catch (err) {
    memCache.products = list;
    console.warn('[store] Filesystem em modo somente leitura. Mudanças mantidas apenas em memória até o próximo deploy.');
  }
}

async function getSettings() {
  if (redisClient) {
    const data = await redisClient.get(REDIS_SETTINGS_KEY);
    if (data) return data;
    const seed = readJSON(SETTINGS_FILE, defaultSettings());
    await redisClient.set(REDIS_SETTINGS_KEY, seed);
    return seed;
  }
  if (memCache.settings) return memCache.settings;
  return readJSON(SETTINGS_FILE, defaultSettings());
}

async function setSettings(s) {
  if (redisClient) {
    await redisClient.set(REDIS_SETTINGS_KEY, s);
    return;
  }
  try {
    writeJSON(SETTINGS_FILE, s);
  } catch (err) {
    memCache.settings = s;
    console.warn('[store] Filesystem em modo somente leitura. Mudanças mantidas apenas em memória até o próximo deploy.');
  }
}

module.exports = {
  getProducts,
  setProducts,
  getSettings,
  setSettings,
  backend: redisClient ? 'redis' : 'file',
};
