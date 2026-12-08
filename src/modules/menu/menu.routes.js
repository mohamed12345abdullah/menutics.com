import { Router } from 'express';
import { asyncHandler } from '../../utils/async-handler.js';
import {
  createMenuItem,
  deleteMenuItem,
  getAllMenuItems,
  getMenuItemById,
  updateMenuItem,
} from './menu.controller.js';
import {
  validateCreateMenuItem,
  validateMenuItemId,
  validateMenuListQuery,
  validateUpdateMenuItem,
} from './menu.validation.js';

const router = Router();

/**
 * @openapi
 * /menu:
 *   post:
 *     summary: Create a new menu item
 *     description: Validates incoming menu item data, defaults isAvailable to true if omitted, and persists the item in MongoDB.
 *     tags:
 *       - Menu
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateMenuItem'
 *     responses:
 *       201:
 *         description: Menu item created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemResponse'
 *       400:
 *         description: Validation failed or malformed JSON payload
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unexpected internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     summary: Get all menu items
 *     description: Retrieves menu items with pagination, filtering by category and availability, text search across name and description, and sorting.
 *     tags:
 *       - Menu
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *         description: Page number (positive integer, default 1)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *         description: Items per page (1 to 100, default 10)
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           minLength: 1
 *         description: Filter by category (case-insensitive exact match)
 *       - in: query
 *         name: isAvailable
 *         schema:
 *           type: boolean
 *         description: Filter by availability status ('true' or 'false')
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Case-insensitive search across item name and description
 *       - in: query
 *         name: sortBy
 *         schema:
 *           type: string
 *           enum:
 *             - name
 *             - price
 *             - category
 *             - isAvailable
 *             - createdAt
 *             - updatedAt
 *           default: createdAt
 *         description: Field to sort by
 *       - in: query
 *         name: sortOrder
 *         schema:
 *           type: string
 *           enum:
 *             - asc
 *             - desc
 *           default: desc
 *         description: Sort direction ('asc' or 'desc')
 *     responses:
 *       200:
 *         description: Menu items retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuListResponse'
 *       400:
 *         description: Invalid query parameter
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unexpected internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router
  .route('/')
  .post(validateCreateMenuItem, asyncHandler(createMenuItem))
  .get(validateMenuListQuery, asyncHandler(getAllMenuItems));

/**
 * @openapi
 * /menu/{id}:
 *   get:
 *     summary: Get a menu item by ID
 *     description: Validates the MongoDB ObjectId and returns a single menu item.
 *     tags:
 *       - Menu
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: 24-character hexadecimal MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Menu item retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemResponse'
 *       400:
 *         description: Invalid menu item ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Menu item not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unexpected internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   patch:
 *     summary: Update a menu item partially
 *     description: Validates the ObjectId and partial update fields, rejects unsupported or timestamp fields, preserves omitted fields, and returns the updated document.
 *     tags:
 *       - Menu
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: 24-character hexadecimal MongoDB ObjectId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateMenuItem'
 *     responses:
 *       200:
 *         description: Menu item updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemResponse'
 *       400:
 *         description: Validation failed, empty update body, unsupported fields, or invalid ID
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Menu item not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unexpected internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   delete:
 *     summary: Delete a menu item
 *     description: Validates the ObjectId and deletes the menu item from MongoDB.
 *     tags:
 *       - Menu
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           pattern: '^[0-9a-fA-F]{24}$'
 *         description: 24-character hexadecimal MongoDB ObjectId
 *     responses:
 *       200:
 *         description: Menu item deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MenuItemResponse'
 *       400:
 *         description: Invalid menu item ID format
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: Menu item not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Unexpected internal server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router
  .route('/:id')
  .get(validateMenuItemId, asyncHandler(getMenuItemById))
  .patch(validateMenuItemId, validateUpdateMenuItem, asyncHandler(updateMenuItem))
  .delete(validateMenuItemId, asyncHandler(deleteMenuItem));

export default router;
