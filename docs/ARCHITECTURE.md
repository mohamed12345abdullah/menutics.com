# System Architecture

## 1. Technology Stack

| Component | Technology / Version | Notes |
| :--- | :--- | :--- |
| **Runtime** | Node.js `v22.20.0` | Uses ES Modules (`"type": "module"`) |
| **Web Framework** | Express.js `^5.3.0` | JSON & URL-encoded body parsing, modular routers |
| **Database** | MongoDB | Connected via `process.env.MONGO_URI` |
| **ODM** | Mongoose `^9.13.3` | Schema, model, and connection lifecycle management |
| **API Docs** | `swagger-jsdoc` `^6.3.0`, `swagger-ui-express` `^5.0.1` | OpenAPI `3.0.3` spec & interactive UI at `/api-docs` |
| **Environment** | `dotenv` `^18.0.10` | Loads `.env` at startup via `import 'dotenv/config'` |
| **Dev Runner** | Nodemon `^3.1.14` | Auto-restarts `src/server.js` during development |

---

## 2. Mandatory API Documentation Rule

> Every new or modified API endpoint must be implemented, documented in Swagger, and tested through Swagger UI before being considered complete.

---

## 3. Project Folder Structure

```text
menutics.com/
├── docs/
│   ├── API_DOCUMENTATION.md
│   ├── ARCHITECTURE.md
│   └── PROJECT_PROGRESS.md
├── src/
│   ├── config/
│   │   ├── database.js
│   │   └── swagger.js
│   ├── middlewares/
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
│   └── server.js
├── .env
├── .env.example
├── .gitignore
├── index.js                 # Legacy scratch entry file (unused by npm scripts)
├── package.json
├── package-lock.json
└── README.md
```

---

## 4. Folder & File Responsibilities

### `src/` Root Files
- **`src/app.js`**: Creates and exports the configured `express()` application. Registers `express.json()`, `express.urlencoded({ extended: true })`, mounts Swagger UI at `/api-docs` (`swaggerUi.serve`, `swaggerUi.setup(swaggerSpec)`), mounts feature routes under `API_PREFIX = '/api/v1'`, and attaches `notFoundMiddleware` followed by `errorMiddleware`.
- **`src/server.js`**: Application entry point. Imports `'dotenv/config'` first so environment variables are available before app modules load. Validates `PORT`, awaits `connectDatabase()`, starts `app.listen(port)` only after MongoDB connects, and handles HTTP errors plus `SIGINT` / `SIGTERM` graceful shutdown.

### `src/config/`
- **`src/config/database.js`**: Exports `connectDatabase()` and `disconnectDatabase()`. Reads `process.env.MONGO_URI`, registers `error`, `disconnected`, and `reconnected` listeners on `mongoose.connection`, connects with `serverSelectionTimeoutMS: 5000`, logs connection status, and closes the connection cleanly during shutdown.
- **`src/config/swagger.js`**: Builds and exports `swaggerSpec` using `swagger-jsdoc` (OpenAPI `3.0.3`), configures metadata (`Restaurant Menu Management System API`, `1.0.0`), derives the `/api/v1` server URL from `process.env.PORT`, defines reusable schemas (`MenuItem`, `CreateMenuItem`, `UpdateMenuItem`, `PaginationMeta`, `MenuItemResponse`, `MenuListResponse`, `ValidationErrorItem`, `ErrorResponse`), and scans `src/modules/**/*.routes.js`.

### `src/modules/menu/`
- **`menu.model.js`**: Defines `menuSchema` (`name`, `description`, `price`, `category`, `imageUrl`, `isAvailable`, `timestamps: true`, `versionKey: false`), a `{ category: 1, isAvailable: 1 }` index, and exports `Menu`.
- **`menu.validation.js`**: Exports `validateCreateMenuItem`, `validateUpdateMenuItem`, `validateMenuItemId`, and `validateMenuListQuery`. Enforces field rules, rejects unknown or timestamp fields, validates 24-char hex ObjectIds, and stores sanitized inputs on `req.validatedBody` / `req.validatedQuery`.
- **`menu.service.js`**: Exports `createMenuItem`, `getAllMenuItems`, `getMenuItemById`, `updateMenuItem`, and `deleteMenuItem`. Handles all Mongoose queries, pagination, category/availability filtering, regex-escaped search, sorting, and `404` `AppError` throws.
- **`menu.controller.js`**: Thin HTTP handlers (`createMenuItem`, `getAllMenuItems`, `getMenuItemById`, `updateMenuItem`, `deleteMenuItem`) that pass validated data to `menuService` and format JSON responses.
- **`menu.routes.js`**: Registers the five CRUD routes (`POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`) with validation middlewares, `asyncHandler`, and `@openapi` JSDoc annotations.

### `src/middlewares/`
- **`not-found.middleware.js`**: Exports `notFoundMiddleware(req, _res, next)`. Creates an `Error` with `statusCode = 404` for unmatched routes and forwards it to `next(error)`.
- **`error.middleware.js`**: Exports `errorMiddleware(err, _req, res, _next)`. Resolves integer `statusCode` (default `500`), handles malformed JSON (`entity.parse.failed`), Mongoose `ValidationError` and `CastError`, includes `errors` arrays when present, includes `stack` only when `NODE_ENV !== 'production'`, and masks `5xx` messages in production.

### `src/utils/`
- **`async-handler.js`**: Exports `asyncHandler(fn)`, wrapping async route/controller functions with `Promise.resolve(fn(req, res, next)).catch(next)`.
- **`app-error.js`**: Exports `AppError(message, statusCode, errors)` for operational HTTP errors (`400`, `404`, etc.).

---

## 5. Environment Variables

Required variables (defined in `.env.example`, configured locally in `.env` which is excluded by `.gitignore`):

| Variable | Purpose |
| :--- | :--- |
| `NODE_ENV` | Runtime mode (`development` or `production`) |
| `PORT` | Port for the HTTP server and Swagger server URL |
| `MONGO_URI` | MongoDB connection string read by `src/config/database.js` |

---

## 6. Modular Layered Architecture

Each domain feature lives in its own folder under `src/modules/<feature>/` and enforces strict separation of concerns:

- **Routes (`*.routes.js`)**: Map HTTP methods and paths to validation middlewares and `asyncHandler`-wrapped controllers, and carry `@openapi` Swagger annotations. Contain no business logic.
- **Validation (`*.validation.js`)**: Validate request bodies, path params, and query strings before controllers execute, writing sanitized values to `req.validatedBody` / `req.validatedQuery`.
- **Controllers (`*.controller.js`)**: Handle HTTP request/response formatting, status codes, and delegation to services. Contain no database queries or business logic.
- **Services (`*.service.js`)**: Contain business logic and execute all Mongoose database operations.
- **Models (`*.model.js`)**: Define Mongoose schemas, indexes, and model registrations.

---

## 7. Application Startup, Database Connection & Shutdown Flow

```mermaid
sequenceDiagram
    participant CLI as npm start / npm run dev
    participant Server as src/server.js
    participant Env as dotenv/config (.env)
    participant DB as src/config/database.js
    participant Mongo as MongoDB
    participant App as src/app.js

    CLI->>Server: Execute entry point
    Server->>Env: Load .env before module evaluation
    Server->>Server: Read PORT
    alt PORT missing
        Server-->>CLI: Log error & process.exit(1)
    end
    Server->>DB: await connectDatabase()
    alt MONGO_URI missing or connection fails
        DB-->>Server: Throw Error
        Server-->>CLI: Log error & process.exit(1) (HTTP server never starts)
    else Connected
        DB->>Mongo: mongoose.connect(process.env.MONGO_URI)
        Mongo-->>DB: Connection established
        DB-->>Server: Return connection & log host/db
        Server->>App: app.listen(port)
        Note over Server,App: Swagger UI ready at /api-docs
    end
    CLI->>Server: SIGINT / SIGTERM
    Server->>App: server.close()
    Server->>DB: await disconnectDatabase()
    DB->>Mongo: mongoose.connection.close()
    Server-->>CLI: process.exit(0)
```

---

## 8. HTTP Request Lifecycle & Error Handling Flow

1. Incoming HTTP requests enter `app` in `src/app.js`.
2. `express.json()` and `express.urlencoded({ extended: true })` parse request payloads (invalid JSON triggers a `400` response in `errorMiddleware`).
3. Requests to `/api-docs` are served by `swagger-ui-express` using `swaggerSpec` from `src/config/swagger.js`.
4. Requests matching `/api/v1/menu` enter `src/modules/menu/menu.routes.js`.
5. For each route, validation middleware (`validateCreateMenuItem`, `validateMenuListQuery`, `validateMenuItemId`, `validateUpdateMenuItem`) validates and sanitizes inputs before `asyncHandler(controller)` runs.
6. The controller delegates to `menu.service.js`, which queries or mutates MongoDB via the `Menu` model and returns formatted results (or throws `AppError(404)` when an item is not found).
7. **Unhandled Routes:** Requests matching no route reach `notFoundMiddleware`, which forwards a `404` error to `next(error)`.
8. **Thrown / Rejected Errors:** Any error passed to `next(err)` is formatted by `errorMiddleware` with `{ success: false, message, errors? }` (plus `stack` in non-production).

---

## 9. Modules Overview

- **Implemented Modules:**
  - `menu` (`src/modules/menu/`) — Complete Menu CRUD operations (`POST /`, `GET /`, `GET /:id`, `PATCH /:id`, `DELETE /:id`) mounted at `/api/v1/menu` with validation, pagination, filtering, search, sorting, and Swagger documentation.
- **Planned Modules:**
  - None created at this stage.
