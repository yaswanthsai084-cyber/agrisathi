const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticate } = require('../middleware/authMiddleware');
const {
  validateMobile, validateOTP, validateLogin,
} = require('../middleware/validationMiddleware');

// POST /api/auth/request-otp
router.post('/request-otp', validateMobile, authController.requestOTP);

// POST /api/auth/verify-otp
router.post('/verify-otp', validateOTP, authController.verifyOTP);

// POST /api/auth/login
router.post('/login', validateLogin, authController.login);

// POST /api/auth/register
router.post('/register', authController.register);

// POST /api/auth/logout
router.post('/logout', authenticate, authController.logout);

// GET /api/auth/me
router.get('/me', authenticate, authController.getMe);

module.exports = router;
