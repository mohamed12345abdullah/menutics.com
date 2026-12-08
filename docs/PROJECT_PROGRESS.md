# Project Progress

## 1. Project Overview

The **Restaurant Menu Management System** is a Node.js and Express.js backend API backed by MongoDB and Mongoose. It uses JavaScript ES Modules (`import`/`export`), Swagger/OpenAPI (`swagger-jsdoc` + `swagger-ui-express`), and a Modular Layered Architecture (`routes` -> `validation` -> `controller` -> `service` -> `model`), prepared for both local execution (`src/server.js`) and Vercel Serverless Functions (`api/index.js`).

---

## 2. Current Development Phase

**Phase 3 — Vercel Serverless Deployment Configuration Complete (Local Verification Passed)**

- Added Vercel configuration (`vercel.json`), serverless entry point (`api/index.js`), serverless-safe Mongoose connection caching (`src/config/database.js`), environment-driven CORS (`src/middlewares/cors.middleware.js`), and production-ready relative Swagger server URL (`src/config/swagger.js`).
- Verified locally via `api/index.js` and `npm run dev`. Actual cloud deployment to Vercel must be executed via Vercel CLI or Dashboard with production environment variables.

---

## 3. Mandatory Development & Documentation Rule

> Every new or modified API endpoint must be implemented, documented in Swagger, and tested through Swagger UI before being considered complete.

---

## 4. Completed Tasks

### Phase 1 — Initialization, Swagger & MongoDB Setup
- [x] Verify Node.js (`v22.20.0`) and npm (`10.9.3`) environment.
- [x] Configure `package.json` with `"type": "module"`, `"start"`, and `"dev"` scripts while preserving existing dependencies.
- [x] Create modular layered folder structure under `src/`.
- [x] Configure Express application (`src/app.js`) with JSON/URL-encoded parsing, `/api/v1/menu` route prefix, 404 handler, and global error middleware.
- [x] Install `swagger-ui-express`, `swagger-jsdoc`, and `dotenv`.
- [x] Create OpenAPI 3.0.3 configuration (`src/config/swagger.js`) and mount Swagger UI at `/api-docs` in `src/app.js`.
- [x] Update MongoDB connection handling (`src/config/database.js`) and server entry point (`src/server.js`) with graceful shutdown.
- [x] Establish documentation system under `docs/` and update `README.md`.

### Phase 2 — Menu CRUD Implementation
- [x] Implement `Menu` Mongoose schema and model (`src/modules/menu/menu.model.js`).
- [x] Create `AppError` helper (`src/utils/app-error.js`) and update `src/middlewares/error.middleware.js`.
- [x] Implement strict validation middlewares (`src/modules/menu/menu.validation.js`).
- [x] Implement Menu CRUD service operations, pagination, filtering, search, and sorting (`src/modules/menu/menu.service.js`).
- [x] Implement Menu controllers (`src/modules/menu/menu.controller.js`) and routes (`src/modules/menu/menu.routes.js`).
- [x] Document all five endpoints and reusable schemas in OpenAPI/Swagger and verify against MongoDB.

### Phase 3 — Vercel Serverless Configuration
- [x] Update `src/config/database.js` to cache `conn` and `promise` on `globalThis.__mongooseCache` for serverless connection reuse and avoid logging credentials.
- [x] Create environment-driven CORS middleware (`src/middlewares/cors.middleware.js`) and register it + `app.set('trust proxy', 1)` in `src/app.js`.
- [x] Update `src/config/swagger.js` to use `/api/v1` (or `API_BASE_URL`) in production/Vercel instead of `localhost`.
- [x] Create Vercel serverless entry point (`api/index.js`) without calling `app.listen()`.
- [x] Create `vercel.json` routing `/(.*)` to `/api/index.js` and including `src/**` and `node_modules/swagger-ui-dist/**`.
- [x] Update `.env.example` (`CORS_ORIGINS`) and `.gitignore` (`.vercel/`).
- [x] Verify `vercel.json` validity, `api/index.js` serverless invocation, cached MongoDB connection reuse, production CORS allow/block/same-origin rules, Swagger UI, Menu CRUD round-trip, and `npm run dev`.
- [x] Update `README.md` and `docs/` with Vercel deployment instructions and architecture.

---

## 5. Files Created

- `api/index.js`
- `vercel.json`
- `src/app.js`
- `src/server.js`
- `src/config/database.js`
- `src/config/swagger.js`
- `src/middlewares/cors.middleware.js`
- `src/middlewares/error.middleware.js`
- `src/middlewares/not-found.middleware.js`
- `src/modules/menu/menu.model.js`
- `src/modules/menu/menu.controller.js`
- `src/modules/menu/menu.service.js`
- `src/modules/menu/menu.routes.js`
- `src/modules/menu/menu.validation.js`
- `src/utils/app-error.js`
- `src/utils/async-handler.js`
- `.env.example`
- `.gitignore`
- `README.md`
- `docs/PROJECT_PROGRESS.md`
- `docs/API_DOCUMENTATION.md`
- `docs/ARCHITECTURE.md`

---

## 6. Files Modified (Latest Feature — Vercel Deployment Prep)

- `src/config/database.js` — Added `globalThis.__mongooseCache` connection/promise reuse and safe logging (database name only).
- `src/middlewares/cors.middleware.js` — Created configurable CORS middleware (`CORS_ORIGINS`, same-origin support, strict production checking).
- `src/app.js` — Enabled `trust proxy` and registered `corsMiddleware`.
- `src/config/swagger.js` — Configured production/Vercel server URL (`/api/v1` or `API_BASE_URL`) instead of `localhost`.
- `api/index.js` — Created Vercel serverless function handler.
- `vercel.json` — Created Vercel v2 rewrite and `includeFiles` configuration.
- `.env.example` — Added `CORS_ORIGINS=http://localhost:3000`.
- `.gitignore` — Added `.vercel/`.

---

## 7. Verification & Test Results

Verified locally after final code changes:
- `vercel.json` parsed cleanly as valid JSON (`version: 2`).
- `node --check` passed on `api/index.js` and all files in `src/`.
- `http.createServer(handler)` invoking `api/index.js`:
  - Confirmed `app.listen()` was never called.
  - Confirmed `globalThis.__mongooseCache.conn` was reused identically across consecutive requests.
  - Confirmed `GET /api-docs/` (`200`), Menu `POST -> PATCH -> DELETE` round-trip (`201`, `200`, `200`), and production CORS (`OPTIONS` allowed origin -> `204`, disallowed origin -> `403`, same-origin -> allowed).
- Verified `swaggerSpec.servers[0].url === '/api/v1'` when `NODE_ENV=production`.
- Verified `npm run dev` (`nodemon src/server.js`) serves `GET /api/v1/menu` (`200`) and `GET /api-docs/` (`200`).

---

## 8. Pending Tasks & Features

- [ ] Deploy project to Vercel (`vercel --prod` or Git integration) and configure `NODE_ENV=production`, `MONGO_URI`, and `CORS_ORIGINS` in Vercel Project Settings.
- [ ] Verify live production URLs (`https://<your-vercel-domain>/api/v1/menu` and `https://<your-vercel-domain>/api-docs`) after deployment.
- [ ] Decide whether to remove the legacy root `index.js` scratch file.

---

## 9. Known Issues & Limitations

- **Cloud Deployment Not Yet Executed Locally:** Actual deployment to Vercel infrastructure and MongoDB Atlas IP allowlisting from Vercel edge/serverless IPs cannot be verified until deployed to Vercel.
- **Legacy Root File:** `index.js` from initial setup still exists at the repository root and is unused by `package.json` and `vercel.json`.

---

## 10. Next Development Steps

1. Configure `NODE_ENV=production` and `MONGO_URI` in Vercel Project Settings and deploy.
2. Verify Swagger UI (`https://<your-vercel-domain>/api-docs`) and Menu CRUD routes in production.
3. Set `CORS_ORIGINS` in Vercel once the frontend production domain is finalized.
