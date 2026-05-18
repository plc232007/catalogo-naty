# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Digital catalog for **Nathalia Joalheria** — a Brazilian semi-jewelry and mini-perfume store. Node.js + Express backend with a static frontend and a separate admin panel.

## Running locally

```bash
npm install      # first time only
npm start        # http://localhost:3000
# or for auto-restart on changes:
npm run dev
```

- Public site: `http://localhost:3000`
- Admin panel: `http://localhost:3000/admin` (default password: `nathalia2024`)

The `PORT`, `ADMIN_PASSWORD`, and `JWT_SECRET` are configured in `.env`.

## Project structure

```
/
├── public/          # Static files served by Express
│   ├── index.html   # Main site
│   ├── style.css    # Main site styles
│   ├── script.js    # Main site JS
│   ├── admin.html   # Admin panel SPA
│   ├── admin.css    # Admin styles
│   └── admin.js     # Admin logic
├── data/
│   ├── products.json  # Product catalog (source of truth)
│   └── settings.json  # Store config: whatsapp, announcements, adminPassword
├── lib/
│   └── store.js     # Storage abstraction (filesystem / Vercel KV)
├── api/
│   └── index.js     # Vercel serverless entry (re-exports Express app)
├── server.js        # Express server + REST API
├── vercel.json      # Vercel deployment config
├── package.json
└── .env             # ADMIN_PASSWORD, JWT_SECRET, PORT
```

## Architecture

### server.js

Express app serving `public/` as static files. API routes:

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| `POST` | `/api/auth` | — | Login, returns JWT |
| `GET` | `/api/auth/verify` | ✓ | Check token validity |
| `PUT` | `/api/auth/password` | ✓ | Change password (blocked if `ADMIN_PASSWORD` env var is set) |
| `GET` | `/api/products` | — | Public product list |
| `POST` | `/api/products` | ✓ | Create product |
| `PUT` | `/api/products/:id` | ✓ | Update product |
| `PATCH` | `/api/products/:id/stock` | ✓ | Toggle inStock flag |
| `DELETE` | `/api/products/:id` | ✓ | Delete product |
| `GET` | `/api/settings` | — | Store settings (adminPassword stripped) |
| `PUT` | `/api/settings` | ✓ | Update settings |

Password priority: `process.env.ADMIN_PASSWORD` > `data/settings.json.adminPassword` > `"nathalia2024"`.

### admin.js

Single-page admin panel with four sections:
- **Dashboard** — stats cards (incluindo `Em estoque` / `Esgotados`) + alertas de estoque + tabela de visão geral
- **Produtos** — searchable/filterable CRUD table com sort por colunas, badges de estoque e badge editor
- **Estoque** — visão dedicada com summary cards e toggle inline por produto (PATCH /api/products/:id/stock)
- **Configurações** — WhatsApp number, announcement bar text, password change

Sidebar vira drawer em telas ≤ 860px (botão hamburger no topbar abre/fecha).

Uses `localStorage` key `nathalia:admin-token` for the JWT. All authenticated API calls include `Authorization: Bearer <token>`. On 401, clears token and redirects to login.

### script.js

All JavaScript is vanilla ES5-compatible, loaded at the end of `<body>`.

- **`WHATSAPP_NUMBER`** — now a `let`, loaded at runtime from `/api/settings`. The `.env` value overrides the UI-managed one.
- **`DEFAULT_PRODUCTS`** — hardcoded fallback catalog used when the server is unreachable. The real catalog lives in `data/products.json` and is fetched from `/api/products` on page load. Each product has `id`, `name`, `category` (`"Semi Joias"` | `"Mini Perfumes"`), `subcategory`, `description`, `badge`, `price` (empty string = "sob consulta"), `bestSeller`, `inStock` (boolean — `false` exibe overlay "Esgotado" e troca CTA do quickview/card para "Avise-me quando voltar"), `rating`, `reviews`, `image`.
- **`state` object** (line 123) — single source of truth for active `filter`, `sort`, `query`, and `favorites` (persisted to `localStorage` under key `nathalia:favs`).
- **`els` object** (line 130) — all DOM references, resolved once at module load via `$`/`$$` helpers.
- **`renderCatalog()`** — re-renders the product grid from scratch on every filter/sort/search change. Event listeners on dynamic cards are re-attached after each render.

### HTML/JS binding convention

The HTML and JS are decoupled via `data-*` attributes — JS never queries by class for interactive elements:
- `data-filter` / `data-filter-link` → catalog filter pills and nav links
- `data-whatsapp="context string"` → any element that should open WhatsApp on click
- `data-quickview-open="product-id"` / `data-quickview-close` → modal trigger/close
- `data-fav="product-id"` / `data-buy="product-id"` → card action buttons
- `data-search-bar`, `data-search-input`, `data-sort`, etc. → singleton UI elements

### style.css

All design tokens are CSS custom properties in `:root` (line 4–34):
- Color scale: `--ink`, `--paper`, `--cream`, `--gold`, `--gold-deep`, `--gold-soft`, `--champagne`, `--rose`
- Typography: `--font-display` (Cormorant Garamond, serif), `--font-deco` (Italiana), `--font-body` (Inter)
- Layout: `--max` (1280px max-width), `--gutter` (responsive padding), `--radius` / `--radius-lg`

Responsive breakpoints: `860px` (tablet) and `760px` / `540px` / `480px` (mobile). No CSS preprocessor — plain CSS only.

## Key customization points

- **Add/edit/delete products**: use the admin panel at `/admin` — all changes persist to `data/products.json`.
- **Change WhatsApp number**: admin panel → Configurações → Número do WhatsApp. Or change `ADMIN_PASSWORD` in `.env`.
- **Update colors/fonts**: edit CSS variables in `:root` in `public/style.css`.
- **Add a filter category**: add a `<button class="filter-btn" data-filter="...">` in `public/index.html`, then handle the new value in `getFilteredProducts()` in `public/script.js`.
- **Instagram link**: hardcoded as `https://www.instagram.com/` in the footer of `public/index.html` — update to the real profile URL.

## Deploy no Vercel

O projeto está pronto para Vercel:

- `vercel.json` redireciona `/admin` e `/api/*` para a função serverless em `api/index.js`, que reexporta o app Express de `server.js`.
- Arquivos estáticos em `public/` são servidos diretamente (campo `outputDirectory`).
- `server.js` exporta o `app` e só chama `.listen()` quando rodado direto (`require.main === module`), permitindo reuso no contexto serverless.

### Persistência (importante)

O filesystem do Vercel é read-only — `data/*.json` não pode ser escrito em produção. Para CRUD funcionar online, conecte um **Upstash Redis** via Vercel Marketplace:

1. No painel do Vercel: Storage → Marketplace → Upstash Redis → Add Integration.
2. Conecte ao projeto — o Vercel injeta automaticamente `UPSTASH_REDIS_REST_URL` e `UPSTASH_REDIS_REST_TOKEN`.
3. `lib/store.js` detecta essas variáveis e ativa o backend Redis. Na primeira leitura, o conteúdo de `data/*.json` (bundleado no deploy) é usado como seed.

`lib/store.js` também aceita as env vars legadas do Vercel KV (`KV_REST_API_URL` + `KV_REST_API_TOKEN`) caso já existam.

Sem Redis configurado em produção, leituras funcionam (do bundle), mas escritas caem para um cache em memória que **se perde ao fim da invocação serverless**.

### Variáveis de ambiente (Vercel)

| Variável | Obrigatório | Descrição |
|----------|-------------|-----------|
| `JWT_SECRET` | sim | Segredo para assinar tokens JWT |
| `ADMIN_PASSWORD` | recomendado | Trava a senha do admin via env (impede alteração pela UI) |
| `UPSTASH_REDIS_REST_URL` | para persistir | Injetado pela integração Upstash Redis |
| `UPSTASH_REDIS_REST_TOKEN` | para persistir | Injetado pela integração Upstash Redis |
