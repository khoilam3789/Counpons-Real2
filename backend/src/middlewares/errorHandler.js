import AppError from '../utils/AppError.js';
import { errorResponse } from '../utils/apiResponse.js';

/**
 * Global error-handling middleware.
 * Must be registered LAST with app.use(errorHandler).
 *
 * Handles:
 *  - AppError (our custom operational errors)
 *  - Mongoose ValidationError
 *  - Mongoose CastError (invalid ObjectId)
 *  - MongoDB duplicate key (code 11000)
 *  - JWT JsonWebTokenError / TokenExpiredError
 *  - Everything else → 500
 */
const errorHandler = (err, req, res, _next) => {
  // Default values
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errors = null;

  // ── Mongoose validation error ────────────────────────────────────────
  if (err.name === 'ValidationError' && err.errors) {
    statusCode = 400;
    message = 'Validation failed';
    errors = {};
    for (const [field, detail] of Object.entries(err.errors)) {
      errors[field] = detail.message;
    }
  }

  // ── Mongoose CastError (bad ObjectId) ────────────────────────────────
  if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // ── MongoDB duplicate key ────────────────────────────────────────────
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    message = `Duplicate value for "${field}". Please use another value.`;
  }

  // ── JWT errors ───────────────────────────────────────────────────────
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token. Please log in again.';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired. Please log in again.';
  }

  // ── Log in development ───────────────────────────────────────────────
  if (process.env.NODE_ENV === 'development') {
    if (err.isOperational) {
      console.warn(`⚠️  Operational Warning [${statusCode}]: ${message}`);
    } else {
      console.error('❌ Server/Database Error:', err);
    }
  }

  return errorResponse(res, statusCode, message, errors);
};

export default errorHandler;
