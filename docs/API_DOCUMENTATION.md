# API Documentation

**Service:** Restaurant Menu Management System Backend  
**API Base Prefix:** `/api/v1`  
**Default Local Base URL:** `http://localhost:5000/api/v1` (configured via `PORT` in `.env`)  
**Interactive Swagger UI:** `http://localhost:5000/api-docs` (OpenAPI `3.0.3`, configured in `src/config/swagger.js`)  
**Current API Status:** Menu CRUD APIs are implemented and verified.

---

## Interactive Swagger UI

- **Swagger UI Endpoint:** `GET /api-docs` (`http://localhost:5000/api-docs`)
- **OpenAPI Configuration:** `src/config/swagger.js` (`swagger-jsdoc` scanning `src/modules/**/*.routes.js`)
- **Capabilities:** View all five Menu endpoints, inspect reusable schemas (`MenuItem`, `CreateMenuItem`, `UpdateMenuItem`, `MenuItemResponse`, `MenuListResponse`, `ErrorResponse`), execute requests with **Try it out**, and inspect live HTTP status codes and JSON responses.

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
- **Full URL:** `http://localhost:5000/api/v1/menu`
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
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `201`, `400`, `500`
- **Validation Rules:**
  - `name`: Required, string, trimmed, non-empty.
  - `description`: Optional, string, trimmed.
  - `price`: Required, finite number `>= 0`.
  - `category`: Required, string, trimmed, non-empty.
  - `imageUrl`: Optional, non-empty valid `http://` or `https://` URL string.
  - `isAvailable`: Optional, boolean (defaults to `true`).
  - Unknown/unsupported fields (including `createdAt`, `updatedAt`, `_id`) are rejected.
- **Notes for Frontend Integration:** Ensure `price` is sent as a JSON number, not a string.

---

### 2. Get All Menu Items

- **Description:** Retrieves menu items with pagination, filtering, search, and sorting.
- **HTTP Method:** `GET`
- **Full URL:** `http://localhost:5000/api/v1/menu`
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
- **Example URL:** `http://localhost:5000/api/v1/menu?page=1&limit=10&category=Burgers&isAvailable=true&sortBy=price&sortOrder=asc`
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
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `500`
- **Validation Rules:** All query parameters are strictly validated before querying MongoDB.
- **Notes for Frontend Integration:** When no items match, `data` is `[]`, `totalItems` is `0`, and `totalPages` is `0`.

---

### 3. Get Menu Item By ID

- **Description:** Validates the MongoDB ObjectId and returns the matching menu item.
- **HTTP Method:** `GET`
- **Full URL:** `http://localhost:5000/api/v1/menu/:id`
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
  - `404 Not Found` — No menu item exists with the specified `id`.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `404`, `500`
- **Validation Rules:** `:id` must match `/^[0-9a-fA-F]{24}$/` and pass `mongoose.isValidObjectId`.
- **Notes for Frontend Integration:** Handle `404` when navigating to deleted or non-existent items.

---

### 4. Update Menu Item

- **Description:** Partially updates an existing menu item while preserving omitted fields.
- **HTTP Method:** `PATCH`
- **Full URL:** `http://localhost:5000/api/v1/menu/:id`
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
  - `404 Not Found` — Menu item not found.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `404`, `500`
- **Validation Rules:**
  - At least one allowed field (`name`, `description`, `price`, `category`, `imageUrl`, `isAvailable`) must be supplied.
  - Each supplied field follows the same type and constraint rules as creation.
  - `createdAt`, `updatedAt`, and unknown fields are rejected.
- **Notes for Frontend Integration:** Send only changed fields; `updatedAt` is updated automatically by Mongoose.

---

### 5. Delete Menu Item

- **Description:** Validates the ObjectId and deletes the menu item from MongoDB.
- **HTTP Method:** `DELETE`
- **Full URL:** `http://localhost:5000/api/v1/menu/:id`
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
  - `404 Not Found` — Menu item not found.
  - `500 Internal Server Error` — Unexpected server/database error.
- **HTTP Status Codes:** `200`, `400`, `404`, `500`
- **Validation Rules:** `:id` must be a valid 24-character hexadecimal MongoDB ObjectId.
- **Notes for Frontend Integration:** Returns the deleted document in `data` alongside HTTP `200`.
