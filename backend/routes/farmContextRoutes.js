const express = require('express');
const router = express.Router();
const farmContextController = require('../controllers/farmContextController');
const { authenticate } = require('../middleware/authMiddleware');

// POST /api/farm-context/submit - Submit farming details for current session
router.post('/submit', authenticate, farmContextController.submitFarmContext);

// GET /api/farm-context/current - Get current session farming context
router.get('/current', authenticate, farmContextController.getCurrentFarmContext);

// PUT /api/farm-context/update - Update current farming context
router.put('/update', authenticate, farmContextController.updateFarmContext);

// DELETE /api/farm-context/clear - Clear farming context on logout
router.delete('/clear', authenticate, farmContextController.clearFarmContextHandler);

module.exports = router;
