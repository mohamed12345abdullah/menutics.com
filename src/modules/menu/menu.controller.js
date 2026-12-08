import * as menuService from './menu.service.js';

/**
 * Handles POST /api/v1/menu
 */
export const createMenuItem = async (req, res) => {
  const menuItem = await menuService.createMenuItem(req.validatedBody);

  res.status(201).json({
    success: true,
    message: 'Menu item created successfully',
    data: menuItem,
  });
};

/**
 * Handles GET /api/v1/menu
 */
export const getAllMenuItems = async (req, res) => {
  const { items, pagination } = await menuService.getAllMenuItems(req.validatedQuery);

  res.status(200).json({
    success: true,
    message: 'Menu items retrieved successfully',
    data: items,
    pagination,
  });
};

/**
 * Handles GET /api/v1/menu/:id
 */
export const getMenuItemById = async (req, res) => {
  const menuItem = await menuService.getMenuItemById(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Menu item retrieved successfully',
    data: menuItem,
  });
};

/**
 * Handles PATCH /api/v1/menu/:id
 */
export const updateMenuItem = async (req, res) => {
  const updatedItem = await menuService.updateMenuItem(req.params.id, req.validatedBody);

  res.status(200).json({
    success: true,
    message: 'Menu item updated successfully',
    data: updatedItem,
  });
};

/**
 * Handles DELETE /api/v1/menu/:id
 */
export const deleteMenuItem = async (req, res) => {
  const deletedItem = await menuService.deleteMenuItem(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Menu item deleted successfully',
    data: deletedItem,
  });
};
