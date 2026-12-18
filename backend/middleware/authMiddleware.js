const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'replace_with_a_long_random_secret_key_for_production';

/**
 * Authentication middleware - verifies JWT token and sets req.farmerId
 */
function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
        errors: ['No token provided'],
      });
    }

    const token = authHeader.substring(7); // Remove "Bearer " prefix

    const decoded = jwt.verify(token, JWT_SECRET);
    req.farmerId = decoded.farmerId;
    req.mobile = decoded.mobile;

    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired',
        errors: ['Token expired'],
      });
    }
    if (err.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid token',
        errors: ['Invalid authentication token'],
      });
    }
    return res.status(500).json({
      success: false,
      message: 'Authentication error',
      errors: [err.message],
    });
  }
}

module.exports = {
  authenticate,
};
