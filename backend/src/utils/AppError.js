/**
 * Custom operational error class.
 * Thrown intentionally in controllers/services when business rules are violated.
 * The global error handler recognises instances of this class and uses
 * the attached statusCode + message for the response.
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

export default AppError;
