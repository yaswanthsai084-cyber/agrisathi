const express = require('express');
const router = express.Router();
const farmerController = require('../controllers/farmerController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateProfile } = require('../middleware/validationMiddleware');

// POST /api/farmers/profile
router.post('/profile', authenticate, validateProfile, farmerController.saveProfile);

// GET /api/farmers/profile
router.get('/profile', authenticate, farmerController.getProfile);

// PUT /api/farmers/profile
router.put('/profile', authenticate, validateProfile, farmerController.updateProfile);

// POST /api/farmers/onboarding/complete
router.post('/onboarding/complete', authenticate, farmerController.completeOnboarding);

module.exports = router;
