import path from 'node:path';
import swaggerJsdoc from 'swagger-jsdoc';

const isProduction =
  process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

const servers = isProduction
  ? [
      {
        url: process.env.API_BASE_URL || '/api/v1',
        description: 'Production API v1 Server',
      },
    ]
  : [
      {
        url: process.env.PORT
          ? `http://localhost:${process.env.PORT}/api/v1`
          : '/api/v1',
        description: 'Development API v1 Server',
      },
    ];

const routesGlob = path
  .resolve(import.meta.dirname, '../modules/**/*.routes.js')
  .replaceAll('\\', '/');

const swaggerOptions = {
  definition: {
    openapi: '3.0.3',
    info: {
      title: 'Restaurant Menu Management System API',
      version: '1.0.0',
      description:
        'RESTful backend API for managing restaurant menus using Express.js, MongoDB, and Mongoose.',
    },
    servers,
    tags: [
      {
        name: 'Menu',
        description: 'Menu item CRUD operations',
      },
    ],
    components: {
      schemas: {
        MenuItem: {
          type: 'object',
          properties: {
            _id: {
              type: 'string',
              example: '67560f4a1c9d440000123456',
            },
            name: {
              type: 'string',
              example: 'Classic Burger',
            },
            description: {
              type: 'string',
              example: 'Beef burger with cheese and lettuce',
            },
            price: {
              type: 'number',
              minimum: 0,
              example: 150,
            },
            category: {
              type: 'string',
              example: 'Burgers',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              example: 'https://example.com/burger.jpg',
            },
            isAvailable: {
              type: 'boolean',
              example: true,
            },
            createdAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-12-08T12:00:00.000Z',
            },
            updatedAt: {
              type: 'string',
              format: 'date-time',
              example: '2026-12-08T12:00:00.000Z',
            },
          },
          required: ['_id', 'name', 'price', 'category', 'isAvailable', 'createdAt', 'updatedAt'],
        },
        CreateMenuItem: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              description: 'Trimmed, non-empty menu item name',
              example: 'Classic Burger',
            },
            description: {
              type: 'string',
              description: 'Optional trimmed description',
              example: 'Beef burger with cheese and lettuce',
            },
            price: {
              type: 'number',
              minimum: 0,
              description: 'Non-negative price',
              example: 150,
            },
            category: {
              type: 'string',
              minLength: 1,
              description: 'Trimmed, non-empty category name',
              example: 'Burgers',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              description: 'Optional valid HTTP/HTTPS image URL',
              example: 'https://example.com/burger.jpg',
            },
            isAvailable: {
              type: 'boolean',
              default: true,
              description: 'Availability flag (defaults to true)',
              example: true,
            },
          },
          required: ['name', 'price', 'category'],
        },
        UpdateMenuItem: {
          type: 'object',
          additionalProperties: false,
          minProperties: 1,
          properties: {
            name: {
              type: 'string',
              minLength: 1,
              description: 'Trimmed, non-empty menu item name',
              example: 'Double Classic Burger',
            },
            description: {
              type: 'string',
              description: 'Trimmed description',
              example: 'Double beef patty with cheddar and lettuce',
            },
            price: {
              type: 'number',
              minimum: 0,
              description: 'Non-negative price',
              example: 185,
            },
            category: {
              type: 'string',
              minLength: 1,
              description: 'Trimmed, non-empty category name',
              example: 'Burgers',
            },
            imageUrl: {
              type: 'string',
              format: 'uri',
              description: 'Valid HTTP/HTTPS image URL',
              example: 'https://example.com/double-burger.jpg',
            },
            isAvailable: {
              type: 'boolean',
              description: 'Availability flag',
              example: false,
            },
          },
        },
        PaginationMeta: {
          type: 'object',
          properties: {
            currentPage: {
              type: 'integer',
              example: 1,
            },
            totalPages: {
              type: 'integer',
              example: 1,
            },
            totalItems: {
              type: 'integer',
              example: 1,
            },
            limit: {
              type: 'integer',
              example: 10,
            },
          },
          required: ['currentPage', 'totalPages', 'totalItems', 'limit'],
        },
        MenuItemResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Menu item created successfully',
            },
            data: {
              $ref: '#/components/schemas/MenuItem',
            },
          },
          required: ['success', 'message', 'data'],
        },
        MenuListResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: true,
            },
            message: {
              type: 'string',
              example: 'Menu items retrieved successfully',
            },
            data: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/MenuItem',
              },
            },
            pagination: {
              $ref: '#/components/schemas/PaginationMeta',
            },
          },
          required: ['success', 'message', 'data', 'pagination'],
        },
        ValidationErrorItem: {
          type: 'object',
          properties: {
            field: {
              type: 'string',
              example: 'price',
            },
            message: {
              type: 'string',
              example: 'Price must be a valid number greater than or equal to 0',
            },
          },
          required: ['field', 'message'],
        },
        ErrorResponse: {
          type: 'object',
          properties: {
            success: {
              type: 'boolean',
              example: false,
            },
            message: {
              type: 'string',
              example: 'Validation failed',
            },
            errors: {
              type: 'array',
              items: {
                $ref: '#/components/schemas/ValidationErrorItem',
              },
            },
            stack: {
              type: 'string',
              description: 'Stack trace (returned only when NODE_ENV is not production)',
            },
          },
          required: ['success', 'message'],
        },
      },
    },
  },
  apis: [routesGlob],
};

export const swaggerSpec = swaggerJsdoc(swaggerOptions);
