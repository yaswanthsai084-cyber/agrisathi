const { success, error } = require('../utils/ApiResponse');
const {
  createFarmer, getFarmerById, updateFarmer, getFarmerWithFarms,
} = require('../services/farmerService');

/**
 * POST /api/farmers/profile
 * Save farmer profile (onboarding)
 */
async function saveProfile(req, res) {
  try {
    const {
      fullName, preferredLanguage, district, soilType,
      season, waterSource, crop, landSizeAcres, sowingDays,
    } = req.body;

    const farmerId = req.farmerId;

    const updateData = {};
    if (fullName) updateData.full_name = fullName;
    if (preferredLanguage) updateData.preferred_language = preferredLanguage;
    if (district) updateData.district = district;
    updateData.soil_type = soilType || null;
    updateData.season = season || null;
    updateData.water_source = waterSource || null;
    updateData.crop = crop || null;
    updateData.land_size_acres = landSizeAcres || null;
    updateData.sowing_days = sowingDays || null;
    updateData.state = 'Andhra Pradesh'; // Default based on app focus

    const updated = await updateFarmer(farmerId, updateData);
    if (!updated) {
      return error(res, 'Farmer not found', [], 404);
    }

    // Create farm record
    const { query } = require('../config/db');
    await query(
      `INSERT INTO farms (
        farmer_id, farm_name, farm_location, state, district,
        total_land_area, land_area_unit, soil_type, irrigation_type
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        farmerId, `Farm ${new Date().getFullYear()}`, district || '',
        'Andhra Pradesh', district || '',
        landSizeAcres || 0, 'acres', soilType || null,
        waterSource || null,
      ],
    );

    return success(res, 'Profile saved successfully', {
      farmer: {
        id: updated.id,
        fullName: updated.full_name,
        mobile: updated.mobile_number,
        preferredLanguage: updated.preferred_language,
        district: updated.district,
        soilType: updated.soil_type,
        season: updated.season,
        waterSource: updated.water_source,
        crop: updated.crop,
        landSize: updated.land_size_acres,
        sowDays: updated.sowing_days,
        profileCompleted: true,
      },
    }, 201);
  } catch (err) {
    console.error('Save profile error:', err);
    return error(res, 'Failed to save profile', [], 500);
  }
}

/**
 * GET /api/farmers/profile
 * Get farmer profile
 */
async function getProfile(req, res) {
  try {
    const farmer = await getFarmerWithFarms(req.farmerId);
    if (!farmer) {
      return error(res, 'Farmer not found', [], 404);
    }

    return success(res, 'Profile retrieved successfully', {
      farmer: {
        id: farmer.id,
        fullName: farmer.full_name,
        mobile: farmer.mobile_number,
        email: farmer.email,
        preferredLanguage: farmer.preferred_language,
        state: farmer.state,
        district: farmer.district,
        mandal: farmer.mandal,
        village: farmer.village,
        address: farmer.address,
        soilType: farmer.soil_type,
        season: farmer.season,
        waterSource: farmer.water_source,
        crop: farmer.crop,
        landSize: farmer.land_size_acres,
        sowDays: farmer.sowing_days,
        profileCompleted: !!farmer.district,
        farms: farmer.farms || [],
      },
    }, 200);
  } catch (err) {
    console.error('Get profile error:', err);
    return error(res, 'Failed to get profile', [], 500);
  }
}

/**
 * PUT /api/farmers/profile
 * Update farmer profile
 */
async function updateProfile(req, res) {
  try {
    const farmerId = req.farmerId;
    const updated = await updateFarmer(farmerId, req.body);
    if (!updated) {
      return error(res, 'Farmer not found or no changes', [], 404);
    }

    return success(res, 'Profile updated successfully', {
      farmer: {
        id: updated.id,
        fullName: updated.full_name,
        mobile: updated.mobile_number,
        preferredLanguage: updated.preferred_language,
        district: updated.district,
        soilType: updated.soil_type,
        season: updated.season,
        waterSource: updated.water_source,
        crop: updated.crop,
        landSize: updated.land_size_acres,
        sowDays: updated.sowing_days,
      },
    }, 200);
  } catch (err) {
    console.error('Update profile error:', err);
    return error(res, 'Failed to update profile', [], 500);
  }
}

/**
 * POST /api/farmers/onboarding/complete
 * Mark onboarding as complete
 */
async function completeOnboarding(req, res) {
  try {
    const farmerId = req.farmerId;
    const farmer = await getFarmerById(farmerId);

    if (!farmer) {
      return error(res, 'Farmer not found', [], 404);
    }

    if (!farmer.district || !farmer.soil_type) {
      return error(res, 'Incomplete profile data', [], 422);
    }

    return success(res, 'Onboarding completed successfully', {
      farmer: {
        id: farmer.id,
        profileCompleted: true,
      },
    }, 200);
  } catch (err) {
    console.error('Complete onboarding error:', err);
    return error(res, 'Failed to complete onboarding', [], 500);
  }
}

module.exports = {
  saveProfile,
  getProfile,
  updateProfile,
  completeOnboarding,
};
