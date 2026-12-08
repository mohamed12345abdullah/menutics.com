/**
 * Wraps an asynchronous Express route handler or middleware and forwards
 * any rejected promise to the next error-handling middleware.
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};
