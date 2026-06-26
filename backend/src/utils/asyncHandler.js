/**
 * Wraps an async route handler so thrown errors are automatically
 * forwarded to Express's error-handling middleware via next().
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export default asyncHandler;
