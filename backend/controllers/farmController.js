const { success, error } = require('../utils/ApiResponse');
const { query } = require('../config/db');
const {
  createFarmerSchedule,
  getFarmerSchedules,
  getScheduleById,
  getActiveSchedule,
  updateScheduleStatus,
  deleteSchedule: deleteScheduleSvc,
} = require('../services/farmerService');

/**
 * POST /api/farms
 * Add a new farm for the authenticated farmer
 */
async function addFarm(req, res) {
  try {
    const farmerId = req.farmerId;
    const {
      farmName, farmLocation, state, district, mandal, village,
      surveyNumber, totalLandArea, landAreaUnit, soilType, irrigationType,
    } = req.body;

    if (!farmLocation || !totalLandArea) {
      return error(res, 'Farm location and total land area are required', [], 400);
    }

    const result = await query(
      `INSERT INTO farms (
        farmer_id, farm_name, farm_location, state, district,
        mandal, village, survey_number, total_land_area,
        land_area_unit, soil_type, irrigation_type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
      RETURNING *`,
      [
        farmerId, farmName, farmLocation, state, district,
        mandal, village, surveyNumber, totalLandArea,
        landAreaUnit || 'acres', soilType, irrigationType,
      ],
    );

    return success(res, 'Farm added successfully', { farm: result.rows[0] }, 201);
  } catch (err) {
    console.error('Add farm error:', err);
    return error(res, 'Failed to add farm', [], 500);
  }
}

/**
 * GET /api/farms
 * Get all farms for the authenticated farmer
 */
async function getFarms(req, res) {
  try {
    const farmerId = req.farmerId;
    const result = await query(
      'SELECT * FROM farms WHERE farmer_id = $1 ORDER BY created_at DESC',
      [farmerId],
    );

    return success(res, 'Farms retrieved successfully', {
      farms: result.rows,
    }, 200);
  } catch (err) {
    console.error('Get farms error:', err);
    return error(res, 'Failed to get farms', [], 500);
  }
}

/**
 * GET /api/farms/:id
 * Get individual farm details
 */
async function getFarm(req, res) {
  try {
    const farmerId = req.farmerId;
    const { id } = req.params;

    const result = await query(
      'SELECT * FROM farms WHERE id = $1 AND farmer_id = $2',
      [id, farmerId],
    );

    if (result.rows.length === 0) {
      return error(res, 'Farm not found', [], 404);
    }

    return success(res, 'Farm retrieved successfully', { farm: result.rows[0] }, 200);
  } catch (err) {
    console.error('Get farm error:', err);
    return error(res, 'Failed to get farm', [], 500);
  }
}

/**
 * PUT /api/farms/:id
 * Update farm details
 */
async function updateFarm(req, res) {
  try {
    const farmerId = req.farmerId;
    const { id } = req.params;
    const {
      farmName, farmLocation, state, district, mandal, village,
      surveyNumber, totalLandArea, landAreaUnit, soilType, irrigationType,
    } = req.body;

    const fields = [];
    const values = [];
    let paramIndex = 1;

    const allowedFields = {
      farm_name: farmName, farm_location: farmLocation, state, district,
      mandal, village, survey_number: surveyNumber,
      total_land_area: totalLandArea, land_area_unit: landAreaUnit,
      soil_type: soilType, irrigation_type: irrigationType,
    };

    for (const [field, value] of Object.entries(allowedFields)) {
      if (value !== undefined) {
        fields.push(`${field} = $${paramIndex}`);
        values.push(value);
        paramIndex++;
      }
    }

    if (fields.length === 0) {
      return error(res, 'No fields to update', [], 400);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id, farmerId);

    const result = await query(
      `UPDATE farms SET ${fields.join(', ')} WHERE id = $${paramIndex} AND farmer_id = $${paramIndex + 1}
       RETURNING *`,
      values,
    );

    if (result.rows.length === 0) {
      return error(res, 'Farm not found', [], 404);
    }

    return success(res, 'Farm updated successfully', { farm: result.rows[0] }, 200);
  } catch (err) {
    console.error('Update farm error:', err);
    return error(res, 'Failed to update farm', [], 500);
  }
}

/**
 * DELETE /api/farms/:id
 * Delete a farm (with ownership validation)
 */
async function deleteFarm(req, res) {
  try {
    const farmerId = req.farmerId;
    const { id } = req.params;

    const result = await query(
      'DELETE FROM farms WHERE id = $1 AND farmer_id = $2 RETURNING id',
      [id, farmerId],
    );

    if (result.rows.length === 0) {
      return error(res, 'Farm not found', [], 404);
    }

    return success(res, 'Farm deleted successfully', {}, 200);
  } catch (err) {
    console.error('Delete farm error:', err);
    return error(res, 'Failed to delete farm', [], 500);
  }
}

module.exports = {
  addFarm,
  getFarms,
  getFarm,
  updateFarm,
  deleteFarm,

  // Farm Schedules
  getSchedules,
  getSchedule,
  createSchedule,
  activateSchedule,
  updateSchedule,
  deleteSchedule,
};

/* GET /api/farm-schedules - List all schedules for authenticated farmer */
async function getSchedules(req, res) {
  try {
    const farmerId = req.farmerId;
    const schedules = await getFarmerSchedules(farmerId);
    return success(res, 'Schedules retrieved successfully', { schedules }, 200);
  } catch (err) {
    console.error('Get schedules error:', err);
    return error(res, 'Failed to retrieve schedules', [], 500);
  }
}

/* GET /api/farm-schedules/:id - Get specific schedule */
async function getSchedule(req, res) {
  try {
    const farmerId = req.farmerId;
    const schedule = await getScheduleById(farmerId, req.params.id);
    if (!schedule) {
      return error(res, 'Schedule not found or access denied', [], 404);
    }
    return success(res, 'Schedule retrieved successfully', { schedule }, 200);
  } catch (err) {
    console.error('Get schedule error:', err);
    return error(res, 'Failed to retrieve schedule', [], 500);
  }
}

/* POST /api/farm-schedules - Create new schedule */
async function createSchedule(req, res) {
  try {
    const farmerId = req.farmerId;
    const scheduleData = {
      ...req.body,
      farmer_id: farmerId,
      status: req.body.status || 'Active',
    };

    const schedule = await createFarmerSchedule(scheduleData);
    return success(res, 'Schedule created successfully', { schedule }, 201);
  } catch (err) {
    console.error('Create schedule error:', err);
    return error(res, 'Failed to create schedule', [], 500);
  }
}

/* PUT /api/farm-schedules/:id/activate - Activate a schedule */
async function activateSchedule(req, res) {
  try {
    const farmerId = req.farmerId;
    const schedule = await updateScheduleStatus(req.params.id, farmerId, true);
    if (!schedule) {
      return error(res, 'Schedule not found or access denied', [], 404);
    }
    return success(res, 'Schedule activated successfully', { schedule }, 200);
  } catch (err) {
    console.error('Activate schedule error:', err);
    return error(res, 'Failed to activate schedule', [], 500);
  }
}

/* PUT /api/farm-schedules/:id - Update schedule */
async function updateSchedule(req, res) {
  try {
    const farmerId = req.farmerId;
    const schedule = await getScheduleById(farmerId, req.params.id);
    if (!schedule) {
      return error(res, 'Schedule not found or access denied', [], 404);
    }

    const updateData = { ...req.body };
    delete updateData.farmer_id;
    delete updateData.id;

    const fields = [];
    const values = [];
    let paramIndex = 1;

    for (const field of Object.keys(updateData)) {
      if (updateData[field] !== undefined) {
        fields.push(`${field} = $${paramIndex}`);
        values.push(updateData[field]);
        paramIndex++;
      }
    }

    if (fields.length === 0) {
      return error(res, 'No fields to update', [], 400);
    }

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(req.params.id);

    const result = await query(
      `UPDATE farm_schedules SET ${fields.join(', ')} WHERE id = $${paramIndex} AND farmer_id = $${paramIndex + 1} RETURNING *`,
      [...values, farmerId],
    );

    if (result.rows.length === 0) {
      return error(res, 'Schedule not found or access denied', [], 404);
    }

    return success(res, 'Schedule updated successfully', { schedule: result.rows[0] }, 200);
  } catch (err) {
    console.error('Update schedule error:', err);
    return error(res, 'Failed to update schedule', [], 500);
  }
}

/* DELETE /api/farm-schedules/:id - Delete schedule */
async function deleteSchedule(req, res) {
  try {
    const farmerId = req.farmerId;
    const deleted = await deleteScheduleSvc(farmerId, req.params.id);
    if (!deleted) {
      return error(res, 'Schedule not found or access denied', [], 404);
    }
    return success(res, 'Schedule deleted successfully', {}, 200);
  } catch (err) {
    console.error('Delete schedule error:', err);
    return error(res, 'Failed to delete schedule', [], 500);
  }
}
