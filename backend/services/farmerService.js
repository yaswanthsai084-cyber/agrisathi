const { query } = require('../config/db');

async function createFarmer(farmerData) {
  const {
    full_name, mobile_number, email, password_hash,
    preferred_language, state, district, mandal, village, address,
  } = farmerData;

  const result = await query(
    `INSERT INTO farmers (
      full_name, mobile_number, email, password_hash,
      preferred_language, state, district, mandal, village, address
    ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
    RETURNING id, full_name, mobile_number, email, preferred_language,
      state, district, mandal, village, address, created_at, updated_at`,
    [full_name, mobile_number, email, password_hash,
      preferred_language, state, district, mandal, village, address],
  );
  return result.rows[0];
}

async function getFarmerByMobile(mobileNumber) {
  const result = await query(
    'SELECT * FROM farmers WHERE mobile_number = $1',
    [mobileNumber],
  );
  return result.rows[0];
}

async function getFarmerById(id) {
  const result = await query(
    'SELECT * FROM farmers WHERE id = $1',
    [id],
  );
  return result.rows[0];
}

async function updateFarmer(id, updateData) {
  const fields = [];
  const values = [];
  let paramIndex = 1;

  const allowedFields = [
    'full_name', 'email', 'password_hash', 'profile_photo',
    'preferred_language', 'state', 'district', 'mandal',
    'village', 'address', 'soil_type', 'season', 'water_source',
    'crop', 'land_size_acres', 'sowing_days',
  ];

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      fields.push(`${field} = $${paramIndex}`);
      values.push(updateData[field]);
      paramIndex++;
    }
  }

  if (fields.length === 0) {
    return null;
  }

  fields.push(`updated_at = CURRENT_TIMESTAMP`);
  values.push(id);

  const result = await query(
    `UPDATE farmers SET ${fields.join(', ')} WHERE id = $${paramIndex}
     RETURNING id, full_name, mobile_number, email, preferred_language,
       state, district, mandal, village, address, soil_type, season,
       water_source, crop, land_size_acres, sowing_days, created_at, updated_at`,
    values,
  );
  return result.rows[0];
}

async function getFarmerWithFarms(id) {
  const farmerResult = await query(
    'SELECT * FROM farmers WHERE id = $1',
    [id],
  );
  if (farmerResult.rows.length === 0) {
    return null;
  }

  const farmsResult = await query(
    'SELECT * FROM farms WHERE farmer_id = $1 ORDER BY created_at DESC',
    [id],
  );

  return {
    ...farmerResult.rows[0],
    farms: farmsResult.rows,
  };
}

async function checkMobileExists(mobileNumber) {
  const result = await query(
    'SELECT id FROM farmers WHERE mobile_number = $1',
    [mobileNumber],
  );
  return result.rows.length > 0;
}

// Farm Schedule Functions

async function createFarmerSchedule(farmerScheduleData) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Deactivate all other schedules for this farmer
    await client.query(
      'UPDATE farm_schedules SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE farmer_id = $1 AND is_active = true',
      [farmerScheduleData.farmer_id],
    );

    // Create new schedule
    const {
      schedule_name, farm_name, crop_name, crop_variety, soil_type,
      soil_details, season, water_source, irrigation_method, land_size,
      land_unit, sowing_date, days_after_sowing, current_growth_stage,
      state, district, mandal, village, latitude, longitude,
      preferred_language, status,
    } = farmerScheduleData;

    const result = await client.query(
      `INSERT INTO farm_schedules (
        farmer_id, schedule_name, farm_name, crop_name, crop_variety, soil_type,
        soil_details, season, water_source, irrigation_method, land_size,
        land_unit, sowing_date, days_after_sowing, current_growth_stage,
        state, district, mandal, village, latitude, longitude,
        preferred_language, status, is_active
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
        $15, $16, $17, $18, $19, $20, $21, $22, $23, true)
      RETURNING id, farmer_id, schedule_name, farm_name, crop_name, crop_variety,
        soil_type, soil_details, season, water_source, irrigation_method,
        land_size, land_unit, sowing_date, days_after_sowing,
        current_growth_stage, state, district, mandal, village, latitude,
        longitude, preferred_language, status, is_active, created_at, updated_at`,
      [
        farmerScheduleData.farmer_id, schedule_name, farm_name, crop_name,
        crop_variety, soil_type, soil_details, season, water_source,
        irrigation_method, land_size, land_unit, sowing_date,
        days_after_sowing, current_growth_stage, state, district, mandal,
        village, latitude, longitude, preferred_language, status,
      ],
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getFarmerSchedules(farmerId) {
  const result = await query(
    `SELECT * FROM farm_schedules WHERE farmer_id = $1 ORDER BY is_active DESC, created_at DESC`,
    [farmerId],
  );
  return result.rows;
}

async function getScheduleById(farmerId, scheduleId) {
  // Validate scheduleId is a valid UUID
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  if (!scheduleId || !uuidRegex.test(scheduleId)) {
    return null;
  }
  const result = await query(
    'SELECT * FROM farm_schedules WHERE id = $1 AND farmer_id = $2',
    [scheduleId, farmerId],
  );
  return result.rows[0];
}

async function getActiveSchedule(farmerId) {
  const result = await query(
    'SELECT * FROM farm_schedules WHERE farmer_id = $1 AND is_active = true LIMIT 1',
    [farmerId],
  );
  return result.rows[0];
}

async function updateScheduleStatus(scheduleId, farmerId, isActive) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    if (isActive) {
      // Deactivate all other schedules for this farmer
      await client.query(
        'UPDATE farm_schedules SET is_active = false, updated_at = CURRENT_TIMESTAMP WHERE farmer_id = $1 AND is_active = true',
        [farmerId],
      );
    }

    const result = await client.query(
      `UPDATE farm_schedules SET is_active = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2 AND farmer_id = $3 RETURNING *`,
      [isActive, scheduleId, farmerId],
    );

    await client.query('COMMIT');
    return result.rows[0];
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function deleteSchedule(scheduleId, farmerId) {
  const result = await query(
    'DELETE FROM farm_schedules WHERE id = $1 AND farmer_id = $2 RETURNING *',
    [scheduleId, farmerId],
  );
  return result.rows[0];
}

module.exports = {
  createFarmer,
  getFarmerByMobile,
  getFarmerById,
  updateFarmer,
  getFarmerWithFarms,
  checkMobileExists,

  // Farm Schedules
  createFarmerSchedule,
  getFarmerSchedules,
  getScheduleById,
  getActiveSchedule,
  updateScheduleStatus,
  deleteSchedule
};
