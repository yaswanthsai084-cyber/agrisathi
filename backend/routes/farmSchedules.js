const express = require('express');
const router = express.Router();
const farmController = require('../controllers/farmController');
const { authenticate } = require('../middleware/authMiddleware');

// GET /api/farm-schedules - List all schedules for authenticated farmer
router.get('/', authenticate, farmController.getSchedules);

// GET /api/farm-schedules/:id - Get specific schedule
router.get('/:id', authenticate, farmController.getSchedule);

// POST /api/farm-schedules - Create new schedule
router.post('/', authenticate, farmController.createSchedule);

// PUT /api/farm-schedules/:id/activate - Activate a schedule
router.put('/:id/activate', authenticate, farmController.activateSchedule);

// PUT /api/farm-schedules/:id - Update schedule
router.put('/:id', authenticate, farmController.updateSchedule);

// DELETE /api/farm-schedules/:id - Delete schedule
router.delete('/:id', authenticate, farmController.deleteSchedule);

module.exports = router;