import mongoose from 'mongoose';
import { AppError } from '../../utils/app-error.js';

const ALLOWED_MENU_FIELDS = new Set([
  'name',
  'description',
  'price',
  'category',
  'imageUrl',
  'isAvailable',
]);

const ALLOWED_SORT_FIELDS = new Set([
  'name',
  'price',
  'category',
  'isAvailable',
  'createdAt',
  'updatedAt',
]);

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const isPlainObject = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      Boolean(parsed.hostname)
    );
  } catch {
    return false;
  }
};

const validateFields = (body, { isUpdate }) => {
  const errors = [];
  const sanitized = {};

  if (!isPlainObject(body)) {
    throw new AppError('Validation failed', 400, [
      { field: 'body', message: 'Request body must be a JSON object' },
    ]);
  }

  const keys = Object.keys(body);

  if (isUpdate && keys.length === 0) {
    throw new AppError('Validation failed', 400, [
      { field: 'body', message: 'At least one field must be provided for update' },
    ]);
  }

  for (const key of keys) {
    if (!ALLOWED_MENU_FIELDS.has(key)) {
      errors.push({
        field: key,
        message: `Field '${key}' is not allowed`,
      });
    }
  }

  // name
  if (body.name !== undefined) {
    if (typeof body.name !== 'string' || body.name.trim().length === 0) {
      errors.push({
        field: 'name',
        message: 'Name must be a non-empty string',
      });
    } else {
      sanitized.name = body.name.trim();
    }
  } else if (!isUpdate) {
    errors.push({
      field: 'name',
      message: 'Name is required',
    });
  }

  // description
  if (body.description !== undefined) {
    if (typeof body.description !== 'string') {
      errors.push({
        field: 'description',
        message: 'Description must be a string',
      });
    } else {
      sanitized.description = body.description.trim();
    }
  }

  // price
  if (body.price !== undefined) {
    if (typeof body.price !== 'number' || !Number.isFinite(body.price) || body.price < 0) {
      errors.push({
        field: 'price',
        message: 'Price must be a valid number greater than or equal to 0',
      });
    } else {
      sanitized.price = body.price;
    }
  } else if (!isUpdate) {
    errors.push({
      field: 'price',
      message: 'Price is required',
    });
  }

  // category
  if (body.category !== undefined) {
    if (typeof body.category !== 'string' || body.category.trim().length === 0) {
      errors.push({
        field: 'category',
        message: 'Category must be a non-empty string',
      });
    } else {
      sanitized.category = body.category.trim();
    }
  } else if (!isUpdate) {
    errors.push({
      field: 'category',
      message: 'Category is required',
    });
  }

  // imageUrl
  if (body.imageUrl !== undefined) {
    if (
      typeof body.imageUrl !== 'string' ||
      body.imageUrl.trim().length === 0 ||
      !isValidHttpUrl(body.imageUrl.trim())
    ) {
      errors.push({
        field: 'imageUrl',
        message: 'Image URL must be a valid HTTP or HTTPS URL',
      });
    } else {
      sanitized.imageUrl = body.imageUrl.trim();
    }
  }

  // isAvailable
  if (body.isAvailable !== undefined) {
    if (typeof body.isAvailable !== 'boolean') {
      errors.push({
        field: 'isAvailable',
        message: 'isAvailable must be a boolean',
      });
    } else {
      sanitized.isAvailable = body.isAvailable;
    }
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, errors);
  }

  return sanitized;
};

/**
 * Validates request body when creating a menu item.
 */
export const validateCreateMenuItem = (req, _res, next) => {
  req.validatedBody = validateFields(req.body, { isUpdate: false });
  next();
};

/**
 * Validates request body when partially updating a menu item.
 */
export const validateUpdateMenuItem = (req, _res, next) => {
  req.validatedBody = validateFields(req.body, { isUpdate: true });
  next();
};

/**
 * Validates the :id route parameter as a strict MongoDB ObjectId.
 */
export const validateMenuItemId = (req, _res, next) => {
  const { id } = req.params;

  if (!id || !OBJECT_ID_REGEX.test(id) || !mongoose.isValidObjectId(id)) {
    throw new AppError('Validation failed', 400, [
      { field: 'id', message: 'Invalid menu item ID format' },
    ]);
  }

  next();
};

/**
 * Validates and sanitizes pagination, filtering, search, and sorting query parameters.
 */
export const validateMenuListQuery = (req, _res, next) => {
  const errors = [];
  const query = req.query;

  // page
  let page = 1;
  if (query.page !== undefined) {
    const parsedPage = Number(query.page);
    if (
      typeof query.page !== 'string' ||
      !/^\d+$/.test(query.page.trim()) ||
      parsedPage < 1
    ) {
      errors.push({
        field: 'page',
        message: 'page must be a positive integer starting from 1',
      });
    } else {
      page = parsedPage;
    }
  }

  // limit
  let limit = 10;
  if (query.limit !== undefined) {
    const parsedLimit = Number(query.limit);
    if (
      typeof query.limit !== 'string' ||
      !/^\d+$/.test(query.limit.trim()) ||
      parsedLimit < 1 ||
      parsedLimit > 100
    ) {
      errors.push({
        field: 'limit',
        message: 'limit must be an integer between 1 and 100',
      });
    } else {
      limit = parsedLimit;
    }
  }

  // category
  let category;
  if (query.category !== undefined) {
    if (typeof query.category !== 'string' || query.category.trim().length === 0) {
      errors.push({
        field: 'category',
        message: 'category must be a non-empty string',
      });
    } else {
      category = query.category.trim();
    }
  }

  // isAvailable
  let isAvailable;
  if (query.isAvailable !== undefined) {
    if (query.isAvailable === 'true') {
      isAvailable = true;
    } else if (query.isAvailable === 'false') {
      isAvailable = false;
    } else {
      errors.push({
        field: 'isAvailable',
        message: "isAvailable must be either 'true' or 'false'",
      });
    }
  }

  // search
  let search;
  if (query.search !== undefined) {
    if (typeof query.search !== 'string') {
      errors.push({
        field: 'search',
        message: 'search must be a string',
      });
    } else if (query.search.trim().length > 0) {
      search = query.search.trim();
    }
  }

  // sortBy
  let sortBy = 'createdAt';
  if (query.sortBy !== undefined) {
    if (typeof query.sortBy !== 'string' || !ALLOWED_SORT_FIELDS.has(query.sortBy)) {
      errors.push({
        field: 'sortBy',
        message: `sortBy must be one of: ${Array.from(ALLOWED_SORT_FIELDS).join(', ')}`,
      });
    } else {
      sortBy = query.sortBy;
    }
  }

  // sortOrder
  let sortOrder = 'desc';
  if (query.sortOrder !== undefined) {
    const normalized =
      typeof query.sortOrder === 'string' ? query.sortOrder.toLowerCase() : '';
    if (normalized !== 'asc' && normalized !== 'desc') {
      errors.push({
        field: 'sortOrder',
        message: "sortOrder must be either 'asc' or 'desc'",
      });
    } else {
      sortOrder = normalized;
    }
  }

  if (errors.length > 0) {
    throw new AppError('Validation failed', 400, errors);
  }

  req.validatedQuery = {
    page,
    limit,
    category,
    isAvailable,
    search,
    sortBy,
    sortOrder,
  };

  next();
};
