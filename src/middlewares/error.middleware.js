/**
 * Global error-handling middleware.
 * Formats error responses and hides internal details in production.
 */
export const errorMiddleware = (err, _req, res, _next) => {
  const isProduction = process.env.NODE_ENV === 'production';

  let statusCode =
    err.statusCode && Number.isInteger(err.statusCode) ? err.statusCode : 500;
  let message = err.message || 'Internal Server Error';
  let errors = Array.isArray(err.errors) ? err.errors : undefined;

  // Handle malformed JSON payloads from express.json()
  if (err.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON payload';
    errors = [{ field: 'body', message: 'Malformed JSON syntax' }];
  } else if (err.name === 'ValidationError' && err.errors && !Array.isArray(err.errors)) {
    // Handle Mongoose schema validation errors if reached directly
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (isProduction && statusCode >= 500) {
    message = 'Internal Server Error';
  }

  const response = {
    success: false,
    message,
  };

  if (errors) {
    response.errors = errors;
  }

  if (!isProduction && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
