/**
 * Centralized error handling middleware
 */
function errorMiddleware(err, req, res, next) {
  console.error('Error:', err);

  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';

  // In production, don't expose stack traces
  const response = {
    success: false,
    message,
  };

  if (process.env.NODE_ENV === 'development') {
    response.stack = err.stack;
    response.errors = err.errors || [];
  }

  return res.status(statusCode).json(response);
}

/**
 * Not found handler
 */
function notFound(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
  });
}

module.exports = {
  errorMiddleware,
  notFound,
};
