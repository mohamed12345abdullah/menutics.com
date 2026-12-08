# Restaurant Menu Management System

Backend API for a Restaurant Menu Management System using a Modular Layered Architecture, ready for local development and Vercel Serverless deployment.

## Technologies

- **Node.js** (`v22.20.0`, ES Modules)
- **Express.js** (`^5.3.0`)
- **MongoDB** & **Mongoose** (`^9.13.3`, with cached serverless connection reuse)
- **Swagger / OpenAPI** (`swagger-jsdoc` `^6.3.0`, `swagger-ui-express` `^5.0.1`)
- **Dotenv** (`^18.0.10`)
- **Nodemon** (`^3.1.14`, development)
- **Vercel Serverless Functions** (`vercel.json`, `api/index.js`)

## Implemented Features

- **Menu CRUD API (`/api/v1/menu`):**
  - `POST /api/v1/menu` — Create a menu item with schema and field validation
  - `GET /api/v1/menu` — List menu items with pagination, category/availability filtering, search, and sorting
  - `GET /api/v1/menu/:id` — Get a single menu item by ObjectId
  - `PATCH /api/v1/menu/:id` — Partially update a menu item
  - `DELETE /api/v1/menu/:id` — Delete a menu item
- **Interactive Swagger UI (`/api-docs`):** OpenAPI `3.0.3` specification using relative `/api/v1` server URL in production and `http://localhost:<PORT>/api/v1` in development.
- **Environment-Driven CORS:** Enforces `CORS_ORIGINS` in production while allowing same-origin requests (such as Swagger UI).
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
2. Configure variables in `.env`:
   - `NODE_ENV`: `development` or `production`
   - `PORT`: HTTP server port for local runs (e.g., `5000`)
   - `MONGO_URI`: MongoDB connection string (`your_mongodb_connection_string`)
   - `CORS_ORIGINS`: Comma-separated allowed frontend origins (e.g., `http://localhost:3000`)

## Running Locally

```bash
# Development (with Nodemon)
npm run dev

# Standard / Local Production Simulation
npm start
```

## Vercel Deployment

- **Configuration:** `vercel.json` rewrites all routes (`/(.*)`) to `/api/index.js` and bundles `src/**` and `node_modules/swagger-ui-dist/**`.
- **Serverless Entry Point:** `api/index.js` reuses the cached Mongoose connection (`src/config/database.js`) and invokes the Express `app` (`src/app.js`) without calling `app.listen()`.
- **Required Vercel Environment Variables:**
  - `NODE_ENV=production`
  - `MONGO_URI=your_mongodb_connection_string`
  - `CORS_ORIGINS=https://your-frontend-domain.com` *(optional until frontend domain is known; same-origin requests remain allowed)*
- **Deploy Steps:**
  1. Push the repository to GitHub/GitLab/Bitbucket and import it into Vercel (or run `vercel` / `vercel --prod` with Vercel CLI).
  2. Set the required environment variables in the Vercel Project Settings.
  3. Ensure your MongoDB Atlas Network Access allows connections from Vercel (e.g., `0.0.0.0/0` or configured IP rules).
- **Production URLs:**
  - API Base URL: `https://<your-vercel-domain>/api/v1`
  - Swagger UI: `https://<your-vercel-domain>/api-docs`

## Documentation

- [Project Progress](docs/PROJECT_PROGRESS.md)
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Architecture](docs/ARCHITECTURE.md)
