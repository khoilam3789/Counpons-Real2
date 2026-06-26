/**
 * Consistent API response helpers.
 *
 * Success:  { success: true,  message, data }
 * Error:    { success: false, message, errors }
 * Paginated:{ success: true,  message, data: { items, pagination } }
 */

export const successResponse = (res, statusCode, message, data = null) => {
  const body = { success: true, message };
  if (data !== null) body.data = data;
  return res.status(statusCode).json(body);
};

export const errorResponse = (res, statusCode, message, errors = null) => {
  const body = { success: false, message };
  if (errors !== null) body.errors = errors;
  return res.status(statusCode).json(body);
};

export const paginatedResponse = (res, message, items, pagination) => {
  return res.status(200).json({
    success: true,
    message,
    data: { items, pagination },
  });
};
