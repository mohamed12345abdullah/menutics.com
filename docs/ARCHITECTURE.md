# System Architecture

## 1. Technology Stack

| Component | Technology / Version | Notes |
| :--- | :--- | :--- |
| **Runtime** | Node.js `v22.20.0` | Uses ES Modules (`"type": "module"`) |
| **Web Framework** | Express.js `^5.3.0` | JSON & URL-encoded body parsing, modular routers, `trust proxy` enabled |
| **Database** | MongoDB | Connected via `process.env.MONGO_URI` |
| **ODM** | Mongoose `^9.13.3` | Schema, model, and cached serverless connection reuse |
| **API Docs** | `swagger-jsdoc` `^6.3.0`, `swagger-ui-express` `^5.0.1` | OpenAPI `3.0.3` spec & interactive UI at `/api-docs` |
| **Environment** | `dotenv` `^18.0.10` | Loads `.env` locally via `import 'dotenv/config'` |
| **Dev Runner** | Nodemon `^3.1.14` | Auto-restarts `src/server.js` during local development |
| **Deployment** | Vercel Serverless Functions | `vercel.json` + `api/index.js` |

---

## 2. Mandatory API Documentation Rule

> Every new or modified API endpoint must be implemented, documented in Swagger, and tested through Swagger UI before being considered complete.

---

## 3. Project Folder Structure

```text
menutics.com/
├── api/
│   └── index.js             # Vercel serverless function entry point (no app.listen)
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── ARCHITECTURE.md
│   └── PROJECT_PROGRESS.md
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── swagger.js
│   ├── middlewares/
│   │   ├── cors.middleware.js
│   │   ├── error.middleware.js
│   │   └── not-found.middleware.js
│   ├── modules/
│   │   └── menu/
│   │       ├── menu.controller.js
│   │       ├── menu.model.js
│   │       ├── menu.routes.js
│   │       ├── menu.service.js
│   │       └── menu.validation.js
│   ├── utils/
│   │   ├── app-error.js
│   │   └── async-handler.js
│   ├── app.js
│   └── server.js            # Local HTTP server entry point (uses app.listen)
├── .env
├── .env.example
├── .gitignore
├── index.js                 # Legacy scratch entry file (unused)
├── package.json
├── package-lock.json
├── README.md
└── vercel.json
```

---

## 4. Folder & File Responsibilities

### Root & Serverless Deployment Files
- **`vercel.json`**: Configures Vercel v2 routing (`/(.*)` -> `/api/index.js`) and `functions["api/index.js"].includeFiles` (`{src/**,node_modules/swagger-ui-dist/**}`) so Swagger UI assets and route JSDoc files are packaged in serverless deployments.
- **`api/index.js`**: Vercel Serverless Function handler (`export default async function handler(req, res)`). Ensures `await connectDatabase()` succeeds using the cached connection, then delegates `(req, res)` to `app(req, res)` and awaits `res` `finish`/`close` events without calling `app.listen()`.

### `src/` Root Files
- **`src/app.js`**: Creates and exports the configured `express()` application. Enables `trust proxy`, registers `corsMiddleware`, `express.json()`, `express.urlencoded({ extended: true })`, mounts Swagger UI at `/api-docs`, mounts `/api/v1/menu`, and attaches `notFoundMiddleware` and `errorMiddleware`.
- **`src/server.js`**: Local development/standalone server entry point. Imports `'dotenv/config'` first, validates `PORT`, awaits `connectDatabase()`, starts `app.listen(port)`, and handles `SIGINT`/`SIGTERM` graceful shutdown.

### `src/config/`
- **`src/config/database.js`**: Exports `connectDatabase()` and `disconnectDatabase()`. Uses `globalThis.__mongooseCache` (`conn`, `promise`) so warm serverless invocations reuse the existing Mongoose connection and concurrent cold-start requests share one connection promise. Reads `process.env.MONGO_URI` and never logs credentials.
- **`src/config/swagger.js`**: Builds `swaggerSpec` using `swagger-jsdoc` (OpenAPI `3.0.3`). Uses `/api/v1` (or `API_BASE_URL`) in production/Vercel and `http://localhost:<PORT>/api/v1` in development. Defines reusable schemas (`MenuItem`, `CreateMenuItem`, `UpdateMenuItem`, `PaginationMeta`, `MenuItemResponse`, `MenuListResponse`, `ValidationErrorItem`, `ErrorResponse`).

### `src/modules/menu/`
- **`menu.model.js`**: Defines `menuSchema` (`name`, `description`, `price`, `category`, `imageUrl`, `isAvailable`, `timestamps: true`, `versionKey: false`), a `{ category: 1, isAvailable: 1 }` index, and exports `Menu`.
- **`menu.validation.js`**: Exports `validateCreateMenuItem`, `validateUpdateMenuItem`, `validateMenuItemId`, and `validateMenuListQuery`. Enforces field rules, rejects unknown or timestamp fields, validates 24-char hex ObjectIds, and writes sanitized data to `req.validatedBody` / `req.validatedQuery`.
- **`menu.service.js`**: Exports `createMenuItem`, `getAllMenuItems`, `getMenuItemById`, `updateMenuItem`, and `deleteMenuItem`.
- **`menu.controller.js`**: Thin HTTP handlers delegating to `menuService` and formatting JSON responses.
- **`menu.routes.js`**: Registers the five CRUD routes (`POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`) with validation middlewares, `asyncHandler`, and `@openapi` JSDoc annotations.

### `src/middlewares/`
- **`cors.middleware.js`**: Environment-driven CORS middleware. Allows requests without `Origin`, allows same-origin requests (such as Swagger UI), checks `CORS_ORIGINS` (comma-separated) in production, and rejects unauthorized origins with `403`.
- **`not-found.middleware.js`**: Forwards unmatched routes as `404` errors to `errorMiddleware`.
- **`error.middleware.js`**: Formats JSON errors (`{ success: false, message, errors? }`), handles malformed JSON (`entity.parse.failed`), Mongoose `ValidationError` and `CastError`, and masks `5xx` details and `stack` when `NODE_ENV === 'production'`.

### `src/utils/`
- **`async-handler.js`**: Wraps async handlers and forwards rejections to `next`.
- **`app-error.js`**: `AppError(message, statusCode, errors)` for operational HTTP errors.

---

## 5. Environment Variables

| Variable | Required | Environment | Purpose |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Yes | Local & Vercel (`production`) | Controls error detail masking, CORS strictness, and Swagger server URL |
| `MONGO_URI` | Yes | Local & Vercel | MongoDB connection string read by `src/config/database.js` |
| `PORT` | Local only | Local (`5000`) | Port for `src/server.js` and local Swagger URL (not required on Vercel) |
| `CORS_ORIGINS` | Recommended | Local & Vercel | Comma-separated allowed frontend origins (e.g., `https://app.example.com`) |
| `API_BASE_URL` | Optional | Vercel | Optional override for Swagger server URL (defaults to `/api/v1` in production) |

---

## 6. Deployment & Execution Flows

### Local Startup Flow (`src/server.js`)
1. `import 'dotenv/config'` loads `.env`.
2. `PORT` is validated; `await connectDatabase()` connects to MongoDB before `app.listen(port)` starts.
3. `SIGINT` / `SIGTERM` closes the HTTP server and calls `disconnectDatabase()`.

### Vercel Serverless Flow (`api/index.js`)
1. Incoming HTTP request hits Vercel rewrite (`/(.*)` -> `/api/index.js`).
2. `handler(req, res)` calls `await connectDatabase()`, returning the cached `globalThis.__mongooseCache.conn` on warm invocations or opening a single shared connection on cold start.
3. `handler(req, res)` delegates `(req, res)` to `app(req, res)` and waits for `res` `finish`/`close` before resolving.
4. Production API URL: `https://<your-vercel-domain>/api/v1`
5. Production Swagger UI URL: `https://<your-vercel-domain>/api-docs`

---

## 7. HTTP Request Lifecycle & Error Handling Flow

1. Incoming HTTP requests enter `app` in `src/app.js` (`trust proxy` resolves `https` protocol on Vercel).
2. `corsMiddleware` validates `Origin` against same-origin, `CORS_ORIGINS`, or local dev rules and handles `OPTIONS` preflight (`204`).
3. `express.json()` and `express.urlencoded({ extended: true })` parse payloads.
4. `/api-docs` serves Swagger UI (`swagger-ui-express`) using `swaggerSpec`.
5. `/api/v1/menu` enters `menu.routes.js` -> validation middleware -> `asyncHandler(controller)` -> `menu.service.js` -> `Menu` model.
6. Unmatched routes reach `notFoundMiddleware` (`404`); any thrown/forwarded error is formatted by `errorMiddleware`.

---

## 8. Modules Overview

- **Implemented Modules:**
  - `menu` (`src/modules/menu/`) — Complete Menu CRUD operations (`POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`) mounted at `/api/v1/menu` with validation, pagination, filtering, search, sorting, and Swagger documentation.
- **Planned Modules:**
  - None created at this stage.
