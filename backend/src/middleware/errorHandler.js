const { error } = require('../utils/response');

/**
 * Global error handler
 */
const errorHandler = (err, _req, res, _next) => {
  console.error('Error:', err.message);

  if (err.name === 'MulterError') {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return error(res, 'File size exceeds 5MB limit', 400);
    }
    return error(res, err.message, 400);
  }

  if (err.code === 'P2002') {
    const field = err.meta?.target?.[0] || 'field';
    return error(res, `A record with this ${field} already exists`, 409);
  }

  if (err.code === 'P2025') {
    return error(res, 'Record not found', 404);
  }

  if (err.code === 'P2003') {
    return error(res, 'Related record not found or cannot be deleted due to existing references', 400);
  }

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  return error(res, message, statusCode);
};

module.exports = errorHandler;
