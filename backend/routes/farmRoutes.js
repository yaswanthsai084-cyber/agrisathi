const express = require('express');
const router = express.Router();
const farmController = require('../controllers/farmController');
const { authenticate } = require('../middleware/authMiddleware');
const { validateFarm, validateFarmId } = require('../middleware/validationMiddleware');

// POST /api/farms
router.post('/', authenticate, validateFarm, farmController.addFarm);

// GET /api/farms
router.get('/', authenticate, farmController.getFarms);

// GET /api/farms/:id
router.get('/:id', authenticate, validateFarmId, farmController.getFarm);

// PUT /api/farms/:id
router.put('/:id', authenticate, validateFarmId, validateFarm, farmController.updateFarm);

// DELETE /api/farms/:id
router.delete('/:id', authenticate, validateFarmId, farmController.deleteFarm);

module.exports = router;
