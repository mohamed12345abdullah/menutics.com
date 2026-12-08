import { AppError } from '../../utils/app-error.js';
import { Menu } from './menu.model.js';

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Creates a new menu item in MongoDB.
 */
export const createMenuItem = async (payload) => {
  return Menu.create(payload);
};

/**
 * Retrieves menu items with pagination, filtering, search, and sorting.
 */
export const getAllMenuItems = async ({
  page,
  limit,
  category,
  isAvailable,
  search,
  sortBy,
  sortOrder,
}) => {
  const filter = {};

  if (category !== undefined) {
    filter.category = {
      $regex: new RegExp(`^${escapeRegex(category)}$`, 'i'),
    };
  }

  if (isAvailable !== undefined) {
    filter.isAvailable = isAvailable;
  }

  if (search !== undefined) {
    const searchRegex = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: searchRegex }, { description: searchRegex }];
  }

  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const sort =
    sortBy === '_id'
      ? { _id: sortDirection }
      : { [sortBy]: sortDirection, _id: sortDirection };

  const skip = (page - 1) * limit;

  const [items, totalItems] = await Promise.all([
    Menu.find(filter).sort(sort).skip(skip).limit(limit),
    Menu.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalItems / limit);

  return {
    items,
    pagination: {
      currentPage: page,
      totalPages,
      totalItems,
      limit,
    },
  };
};

/**
 * Retrieves a single menu item by its MongoDB ObjectId.
 */
export const getMenuItemById = async (id) => {
  const item = await Menu.findById(id);

  if (!item) {
    throw new AppError('Menu item not found', 404);
  }

  return item;
};

/**
 * Partially updates an existing menu item by ID.
 */
export const updateMenuItem = async (id, payload) => {
  const updatedItem = await Menu.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      returnDocument: 'after',
      runValidators: true,
    }
  );

  if (!updatedItem) {
    throw new AppError('Menu item not found', 404);
  }

  return updatedItem;
};

/**
 * Deletes a menu item by ID.
 */
export const deleteMenuItem = async (id) => {
  const deletedItem = await Menu.findByIdAndDelete(id);

  if (!deletedItem) {
    throw new AppError('Menu item not found', 404);
  }

  return deletedItem;
};
