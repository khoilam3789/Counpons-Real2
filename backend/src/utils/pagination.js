/**
 * Pagination utilities.
 *
 * getPagination(query) — extract page/limit/skip from req.query
 * getPaginationMeta(total, page, limit) — build the pagination object for responses
 */

export const getPagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

export const getPaginationMeta = (total, page, limit) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit),
});
