/**
 * Handles requests to undefined routes by forwarding a 404 error
 * to the global error-handling middleware.
 */
export const notFoundMiddleware = (req, _res, next) => {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
};
