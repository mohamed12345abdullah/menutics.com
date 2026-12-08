# Project Progress

## 1. Project Overview

The **Restaurant Menu Management System** is a Node.js and Express.js backend API backed by MongoDB and Mongoose. It uses JavaScript ES Modules (`import`/`export`), Swagger/OpenAPI (`swagger-jsdoc` + `swagger-ui-express`), and a Modular Layered Architecture (`routes` -> `validation` -> `controller` -> `service` -> `model`).

---

## 2. Current Development Phase

**Phase 2 — Menu CRUD Module Implemented & Verified**

- The Menu Mongoose model, request/query validation, service layer (CRUD, pagination, filtering, search, sorting), controllers, routes, and OpenAPI/Swagger documentation are implemented and verified against the configured MongoDB database.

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
- [x] Update MongoDB connection handling (`src/config/database.js`) with `process.env.MONGO_URI`, connection/disconnection/error event listeners, and `disconnectDatabase()`.
- [x] Update server entry point (`src/server.js`) to load environment variables via `dotenv/config`, connect to MongoDB before `app.listen`, and handle `SIGINT`/`SIGTERM` graceful shutdown.
- [x] Establish documentation system under `docs/` (`PROJECT_PROGRESS.md`, `API_DOCUMENTATION.md`, `ARCHITECTURE.md`) and update `README.md`.

### Phase 2 — Menu CRUD Implementation
- [x] Implement `Menu` Mongoose schema and model (`src/modules/menu/menu.model.js`) with `name`, `description`, `price`, `category`, `imageUrl`, `isAvailable`, timestamps, and index `{ category: 1, isAvailable: 1 }`.
- [x] Create reusable `AppError` helper (`src/utils/app-error.js`) and update `src/middlewares/error.middleware.js` to return structured `errors` arrays and handle malformed JSON, Mongoose `ValidationError`, and `CastError`.
- [x] Implement strict validation middlewares (`src/modules/menu/menu.validation.js`) for create, partial update, ObjectId parameter, and list query parameters (`page`, `limit`, `category`, `isAvailable`, `search`, `sortBy`, `sortOrder`).
- [x] Implement Menu CRUD service operations, pagination, filtering, search, and sorting (`src/modules/menu/menu.service.js`).
- [x] Implement thin Menu controllers (`src/modules/menu/menu.controller.js`) and mount all five routes with `asyncHandler` (`src/modules/menu/menu.routes.js`).
- [x] Add reusable OpenAPI schemas (`MenuItem`, `CreateMenuItem`, `UpdateMenuItem`, `MenuItemResponse`, `MenuListResponse`, `PaginationMeta`, `ValidationErrorItem`, `ErrorResponse`) in `src/config/swagger.js` and full `@openapi` annotations for all five endpoints in `src/modules/menu/menu.routes.js`.
- [x] Verify all five CRUD operations, Swagger UI spec/paths, and edge cases against the live server and configured MongoDB database.

---

## 5. Files Created

- `src/app.js`
- `src/server.js`
- `src/config/database.js`
- `src/config/swagger.js`
- `src/modules/menu/menu.model.js`
- `src/modules/menu/menu.controller.js`
- `src/modules/menu/menu.service.js`
- `src/modules/menu/menu.routes.js`
- `src/modules/menu/menu.validation.js`
- `src/middlewares/error.middleware.js`
- `src/middlewares/not-found.middleware.js`
- `src/utils/async-handler.js`
- `src/utils/app-error.js`
- `.env.example`
- `.gitignore`
- `README.md`
- `docs/PROJECT_PROGRESS.md`
- `docs/API_DOCUMENTATION.md`
- `docs/ARCHITECTURE.md`

---

## 6. Files Modified (Latest Feature)

- `src/utils/app-error.js` — Created `AppError` class with `statusCode` and `errors`.
- `src/middlewares/error.middleware.js` — Added support for `err.errors` arrays, `entity.parse.failed`, `ValidationError`, and `CastError`.
- `src/modules/menu/menu.model.js` — Implemented `Menu` schema (`name`, `description`, `price`, `category`, `imageUrl`, `isAvailable`, `timestamps`, `versionKey: false`).
- `src/modules/menu/menu.validation.js` — Implemented `validateCreateMenuItem`, `validateUpdateMenuItem`, `validateMenuItemId`, and `validateMenuListQuery`.
- `src/modules/menu/menu.service.js` — Implemented `createMenuItem`, `getAllMenuItems`, `getMenuItemById`, `updateMenuItem`, and `deleteMenuItem`.
- `src/modules/menu/menu.controller.js` — Implemented HTTP handlers for all five CRUD operations.
- `src/modules/menu/menu.routes.js` — Mounted all five CRUD routes with `asyncHandler` and complete `@openapi` annotations.
- `src/config/swagger.js` — Updated reusable OpenAPI 3.0.3 schemas for Menu CRUD and error responses.

---

## 7. Implemented Features

- **Menu Item Creation (`POST /api/v1/menu`):** Validates required/optional fields, rejects unknown fields, defaults `isAvailable` to `true`, persists in MongoDB, and returns `201`.
- **Menu Item Listing (`GET /api/v1/menu`):** Supports pagination (`page`, `limit` max `100`), filtering (`category` case-insensitive, `isAvailable`), case-insensitive search (`search` across `name` and `description`), sorting (`sortBy` allowlist, `sortOrder` `asc`/`desc`), and pagination metadata (`currentPage`, `totalPages`, `totalItems`, `limit`).
- **Get Menu Item By ID (`GET /api/v1/menu/:id`):** Strict 24-char hex ObjectId validation (`400`), returns document (`200`), or `404` when not found.
- **Partial Update (`PATCH /api/v1/menu/:id`):** Validates ObjectId and body, rejects empty bodies, timestamps (`createdAt`/`updatedAt`), and unknown fields, preserves omitted fields, and returns the updated item (`200`) or `404`.
- **Delete Menu Item (`DELETE /api/v1/menu/:id`):** Validates ObjectId, deletes from MongoDB, and returns `200` with deleted item or `404` if not found.
- **Swagger UI Documentation:** All five endpoints and schemas served at `/api-docs`.

---

## 8. Verification & Test Results

Executed against the live Express server (`http://localhost:5000`) connected to the configured MongoDB database:
- **Syntax Check:** `node --check` passed on all `.js` files under `src/`.
- **Swagger UI & OpenAPI Spec:** `GET /api-docs/` (`200`) and `GET /api-docs/swagger-ui-init.js` (`200`) confirmed all five paths (`/menu`, `/menu/{id}`) and schemas (`MenuItem`, `CreateMenuItem`, `UpdateMenuItem`, `MenuListResponse`, `ErrorResponse`).
- **CRUD Happy Paths:** Verified `POST /api/v1/menu` (`201`), `GET /api/v1/menu` (`200` + pagination), `GET /api/v1/menu/:id` (`200`), `PATCH /api/v1/menu/:id` (`200` partial update preserving omitted fields), and `DELETE /api/v1/menu/:id` (`200`, followed by `404` on re-fetch).
- **Edge Cases Verified:** Missing required fields (`400`), negative price (`400`), string price (`400`), invalid `imageUrl` (`400`), invalid ObjectId (`400`), non-existing ObjectId on GET/PATCH/DELETE (`404`), empty PATCH body (`400`), manual `createdAt` or unknown field in PATCH (`400`), invalid `page`/`limit`/`sortBy`/`sortOrder`/`isAvailable` (`400`), filtering by `category` and `isAvailable`, searching by `name` and `description`, and ascending `price` sorting.

---

## 9. Pending Tasks & Features

- [ ] Decide whether to remove the legacy root `index.js` scratch file.
- [ ] Add automated test suite (e.g., unit/integration test runner) if desired in future phases.

---

## 10. Known Issues

- **Legacy Root File:** `index.js` from initial setup still exists at the repository root and is unused by `package.json`.

---

## 11. Next Development Steps

1. Keep Swagger UI (`http://localhost:5000/api-docs`) available for frontend integration and manual testing.
2. Wait for the next feature specification before adding new modules or endpoints.
