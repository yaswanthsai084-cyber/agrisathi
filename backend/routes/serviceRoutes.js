const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const { authenticate } = require('../middleware/authMiddleware');

// Test route
router.get('/test', (req, res) => {
  res.json({ success: true, message: 'Service routes are working' });
});

// GET /api/services/crop-advice
router.get('/crop-advice', authenticate, serviceController.getCropAdvice);

// GET /api/services
router.get('/', serviceController.getServices);

// GET /api/services/crop-recommendation
router.get('/crop-recommendation', serviceController.getCropRecommendation);

// GET /api/services/fertilizer
router.get('/fertilizer', serviceController.getFertilizer);

// GET /api/services/irrigation
router.get('/irrigation', serviceController.getIrrigation);

// GET /api/services/weather
router.get('/weather', serviceController.getWeather);

// GET /api/services/market-prices
router.get('/market-prices', serviceController.getMarketPrices);

// GET /api/services/government-schemes
router.get('/government-schemes', serviceController.getGovernmentSchemes);

// GET /api/services/disease-info
router.get('/disease-info', serviceController.getDiseaseInfo);

// GET /api/services/ollama-status
router.get('/ollama-status', serviceController.getOllamaStatus);

// GET /api/services/ai-status/:requestId - Check background AI enhancement status
router.get('/ai-status/:requestId', serviceController.getAIStatus);

// POST /api/services/chat/stream - Streaming conversational AI with Ollama
router.post('/chat/stream', serviceController.chatStream);

module.exports = router;