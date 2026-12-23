export const getPaginationParams = (query = {}, defaults = { page: 1, limit: 12, maxLimit: 100 }) => {
  const page = Math.max(1, parseInt(query.page, 10) || defaults.page);
  const requestedLimit = parseInt(query.limit, 10) || defaults.limit;
  const limit = Math.min(Math.max(1, requestedLimit), defaults.maxLimit);
  const skip = (page - 1) * limit;

  return { page, limit, skip };
};

export const buildPaginationMeta = ({ total, page, limit }) => {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  return {
    total,
    page,
    limit,
    totalPages,
    hasNextPage: page < totalPages,
    hasPrevPage: page > 1,
  };
};
