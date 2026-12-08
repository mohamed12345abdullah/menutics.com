# API Documentation

**Service:** Restaurant Menu Management System Backend  
**API Base Prefix:** `/api/v1`  
**Local Base URL:** `http://localhost:5000/api/v1` (configured via `PORT` in `.env`)  
**Production Base URL:** `https://<your-vercel-domain>/api/v1`  
**Interactive Swagger UI:**
- Local: `http://localhost:5000/api-docs`
- Production (Vercel): `https://<your-vercel-domain>/api-docs`  
**Current API Status:** Menu CRUD APIs are implemented and verified locally; Vercel serverless configuration is in place for deployment.

---

## Interactive Swagger UI & CORS Notes

- **Swagger UI Endpoint:** `GET /api-docs`
- **OpenAPI Configuration:** `src/config/swagger.js` (OpenAPI `3.0.3` via `swagger-jsdoc` scanning `src/modules/**/*.routes.js`).
- **Server URL Resolution:**
  - In development (`NODE_ENV !== 'production'`): uses `http://localhost:<PORT>/api/v1` (or `/api/v1` if `PORT` is unset).
  - In production / Vercel (`NODE_ENV === 'production'` or `VERCEL` set): uses relative `/api/v1` (or `process.env.API_BASE_URL`), so Swagger UI **Try it out** targets the active deployed domain rather than `localhost`.
- **CORS Policy (`src/middlewares/cors.middleware.js`):**
  - Same-origin requests (including Swagger UI requests on the deployed host) are always allowed.
  - Cross-origin browser requests in production require the frontend origin to be listed in `CORS_ORIGINS` (comma-separated); arbitrary origins receive `403 Origin not allowed by CORS`.

---

## Global Response & Error Behavior

All JSON error responses are formatted by `src/middlewares/error.middleware.js` and `src/middlewares/not-found.middleware.js`.

### Validation Error (`400 Bad Request`)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "field": "price",
      "message": "Price must be a valid number greater than or equal to 0"
    }
  ]
}
```

### CORS Rejection (`403 Forbidden`)

```json
{
  "success": false,
  "message": "Origin not allowed by CORS"
}
```

### Resource or Route Not Found (`404 Not Found`)

```json
{
  "success": false,
  "message": "Menu item not found"
}
```

### Internal Server Error (`500`)

- **Development (`NODE_ENV !== 'production'`):** Includes `err.message` and `stack`.
- **Production (`NODE_ENV === 'production'`):** Suppresses `stack` and masks `5xx` messages:
```json
{
  "success": false,
  "message": "Internal Server Error"
}
```

---

## Implemented Endpoints

### 1. Create Menu Item

- **Description:** Validates incoming fields, sets `isAvailable` to `true` by default, and saves a new menu item in MongoDB.
- **HTTP Method:** `POST`
- **Path:** `/api/v1/menu` (Local: `http://localhost:5000/api/v1/menu`, Production: `https://<your-vercel-domain>/api/v1/menu`)
- **Required Headers:** `Content-Type: application/json`
- **Path Parameters:** None
- **Query Parameters:** None
- **Request Body:**
```json
{
  "name": "Classic Burger",
  "description": "Beef burger with cheese and lettuce",
  "price": 150,
  "category": "Burgers",
  "imageUrl": "https://example.com/burger.jpg"
}
```
- **Successful Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Menu item created successfully",
  "data": {
    "_id": "67560f4a1c9d440000123456",
    "name": "Classic Burger",
    "description": "Beef burger with cheese and lettuce",
    "price": 150,
    "category": "Burgers",
    "imageUrl": "https://example.com/burger.jpg",
    "isAvailable": true,
    "createdAt": "2026-12-08T12:00:00.000Z",
    "updatedAt": "2026-12-08T12:00:00.000Z"
  }
}
```
- **Possible Error Responses:**
  - `400 Bad Request` — Missing required fields, invalid types, negative price, invalid `imageUrl`, unsupported fields, or malformed JSON.
  - `403 Forbidden` — Disallowed cross-origin request.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `201`, `400`, `403`, `500`
- **Validation Rules:**
  - `name`: Required, string, trimmed, non-empty.
  - `description`: Optional, string, trimmed.
  - `price`: Required, finite number `>= 0`.
  - `category`: Required, string, trimmed, non-empty.
  - `imageUrl`: Optional, non-empty valid `http://` or `https://` URL string.
  - `isAvailable`: Optional, boolean (defaults to `true`).
  - Unknown/unsupported fields (including `createdAt`, `updatedAt`, `_id`) are rejected.
- **Notes for Frontend Integration:** Ensure `price` is sent as a JSON number, not a string, and register your frontend origin in `CORS_ORIGINS` before deploying.

---

### 2. Get All Menu Items

- **Description:** Retrieves menu items with pagination, filtering, search, and sorting.
- **HTTP Method:** `GET`
- **Path:** `/api/v1/menu`
- **Required Headers:** None
- **Path Parameters:** None
- **Query Parameters:**
  - `page` (optional, integer `>= 1`, default: `1`)
  - `limit` (optional, integer `1..100`, default: `10`)
  - `category` (optional, non-empty string; case-insensitive exact match)
  - `isAvailable` (optional, `'true'` or `'false'`)
  - `search` (optional, string; case-insensitive regex match on `name` and `description`)
  - `sortBy` (optional, one of `name`, `price`, `category`, `isAvailable`, `createdAt`, `updatedAt`; default: `createdAt`)
  - `sortOrder` (optional, `'asc'` or `'desc'`; default: `desc`)
- **Request Body:** None
- **Example URL:** `https://<your-vercel-domain>/api/v1/menu?page=1&limit=10&category=Burgers&isAvailable=true&sortBy=price&sortOrder=asc`
- **Successful Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Menu items retrieved successfully",
  "data": [
    {
      "_id": "67560f4a1c9d440000123456",
      "name": "Classic Burger",
      "description": "Beef burger with cheese and lettuce",
      "price": 150,
      "category": "Burgers",
      "imageUrl": "https://example.com/burger.jpg",
      "isAvailable": true,
      "createdAt": "2026-12-08T12:00:00.000Z",
      "updatedAt": "2026-12-08T12:00:00.000Z"
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 1,
    "limit": 10
  }
}
```
- **Possible Error Responses:**
  - `400 Bad Request` — Invalid `page`, `limit`, `category`, `isAvailable`, `sortBy`, or `sortOrder`.
  - `403 Forbidden` — Disallowed cross-origin request.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `403`, `500`
- **Validation Rules:** All query parameters are strictly validated before querying MongoDB.
- **Notes for Frontend Integration:** When no items match, `data` is `[]`, `totalItems` is `0`, and `totalPages` is `0`.

---

### 3. Get Menu Item By ID

- **Description:** Validates the MongoDB ObjectId and returns the matching menu item.
- **HTTP Method:** `GET`
- **Path:** `/api/v1/menu/:id`
- **Required Headers:** None
- **Path Parameters:**
  - `id` (required): 24-character hexadecimal MongoDB ObjectId.
- **Query Parameters:** None
- **Request Body:** None
- **Successful Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Menu item retrieved successfully",
  "data": {
    "_id": "67560f4a1c9d440000123456",
    "name": "Classic Burger",
    "description": "Beef burger with cheese and lettuce",
    "price": 150,
    "category": "Burgers",
    "imageUrl": "https://example.com/burger.jpg",
    "isAvailable": true,
    "createdAt": "2026-12-08T12:00:00.000Z",
    "updatedAt": "2026-12-08T12:00:00.000Z"
  }
}
```
- **Possible Error Responses:**
  - `400 Bad Request` — Invalid MongoDB ObjectId format.
  - `403 Forbidden` — Disallowed cross-origin request.
  - `404 Not Found` — No menu item exists with the specified `id`.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `403`, `404`, `500`
- **Validation Rules:** `:id` must match `/^[0-9a-fA-F]{24}$/` and pass `mongoose.isValidObjectId`.
- **Notes for Frontend Integration:** Handle `404` when navigating to deleted or non-existent items.

---

### 4. Update Menu Item

- **Description:** Partially updates an existing menu item while preserving omitted fields.
- **HTTP Method:** `PATCH`
- **Path:** `/api/v1/menu/:id`
- **Required Headers:** `Content-Type: application/json`
- **Path Parameters:**
  - `id` (required): 24-character hexadecimal MongoDB ObjectId.
- **Query Parameters:** None
- **Request Body:**
```json
{
  "price": 165,
  "isAvailable": false
}
```
- **Successful Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Menu item updated successfully",
  "data": {
    "_id": "67560f4a1c9d440000123456",
    "name": "Classic Burger",
    "description": "Beef burger with cheese and lettuce",
    "price": 165,
    "category": "Burgers",
    "imageUrl": "https://example.com/burger.jpg",
    "isAvailable": false,
    "createdAt": "2026-12-08T12:00:00.000Z",
    "updatedAt": "2026-12-08T12:05:00.000Z"
  }
}
```
- **Possible Error Responses:**
  - `400 Bad Request` — Invalid `:id`, empty request body, invalid field types/values, or disallowed fields (including `createdAt`, `updatedAt`, or unknown fields).
  - `403 Forbidden` — Disallowed cross-origin request.
  - `404 Not Found` — Menu item not found.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `403`, `404`, `500`
- **Validation Rules:**
  - At least one allowed field (`name`, `description`, `price`, `category`, `imageUrl`, `isAvailable`) must be supplied.
  - Each supplied field follows the same type and constraint rules as creation.
  - `createdAt`, `updatedAt`, and unknown fields are rejected.
- **Notes for Frontend Integration:** Send only changed fields; `updatedAt` is updated automatically by Mongoose.

---

### 5. Delete Menu Item

- **Description:** Validates the ObjectId and deletes the menu item from MongoDB.
- **HTTP Method:** `DELETE`
- **Path:** `/api/v1/menu/:id`
- **Required Headers:** None
- **Path Parameters:**
  - `id` (required): 24-character hexadecimal MongoDB ObjectId.
- **Query Parameters:** None
- **Request Body:** None
- **Successful Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Menu item deleted successfully",
  "data": {
    "_id": "67560f4a1c9d440000123456",
    "name": "Classic Burger",
    "description": "Beef burger with cheese and lettuce",
    "price": 165,
    "category": "Burgers",
    "imageUrl": "https://example.com/burger.jpg",
    "isAvailable": false,
    "createdAt": "2026-12-08T12:00:00.000Z",
    "updatedAt": "2026-12-08T12:05:00.000Z"
  }
}
```
- **Possible Error Responses:**
  - `400 Bad Request` — Invalid MongoDB ObjectId format.
  - `403 Forbidden` — Disallowed cross-origin request.
  - `404 Not Found` — Menu item not found.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `403`, `404`, `500`
- **Validation Rules:** `:id` must be a valid 24-character hexadecimal MongoDB ObjectId.
- **Notes for Frontend Integration:** Returns the deleted document in `data` alongside HTTP `200`.
