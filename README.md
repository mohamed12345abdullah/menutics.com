# Restaurant Menu Management System

Backend API for a Restaurant Menu Management System using a Modular Layered Architecture.

## Technologies

- **Node.js** (`v22.20.0`, ES Modules)
- **Express.js** (`^5.3.0`)
- **MongoDB** & **Mongoose** (`^9.13.3`)
- **Swagger / OpenAPI** (`swagger-jsdoc` `^6.3.0`, `swagger-ui-express` `^5.0.1`)
- **Dotenv** (`^18.0.10`)
- **Nodemon** (`^3.1.14`, development)

## Implemented Features

- **Menu CRUD API (`/api/v1/menu`):**
  - `POST /api/v1/menu` — Create a menu item with schema and field validation
  - `GET /api/v1/menu` — List menu items with pagination, category/availability filtering, search, and sorting
  - `GET /api/v1/menu/:id` — Get a single menu item by ObjectId
  - `PATCH /api/v1/menu/:id` — Partially update a menu item
  - `DELETE /api/v1/menu/:id` — Delete a menu item
- **Interactive Swagger UI (`/api-docs`):** OpenAPI `3.0.3` specification with "Try it out" support.
- **Centralized Error Handling:** Consistent `{ success, message, errors }` responses with production error sanitization.

## Installation

```bash
npm install
```

## Environment Configuration

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Configure the required variables in `.env`:
   - `NODE_ENV`: `development` or `production`
   - `PORT`: HTTP server port (e.g., `5000`)
   - `MONGO_URI`: MongoDB connection string (`your_mongodb_connection_string`)

## Running the Server

```bash
# Development (with Nodemon)
npm run dev

# Standard / Production
npm start
```

The application connects to MongoDB via Mongoose before listening for HTTP requests and supports graceful shutdown on `SIGINT` and `SIGTERM`.

## API & Swagger UI

- **API Base Prefix:** `/api/v1`
- **Menu Endpoints:** `/api/v1/menu`
- **Swagger UI:** `http://localhost:5000/api-docs` (configured in `src/config/swagger.js`)

## Documentation

- [Project Progress](docs/PROJECT_PROGRESS.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Architecture](docs/ARCHITECTURE.md)
