const { success, error } = require('../utils/ApiResponse');
const {
  setFarmContext,
  getFarmContext,
  clearFarmContext,
  hasFarmContext,
} = require('../services/farmContextService');

/**
 * POST /api/farm-context/submit
 * Submit farming details for the current authenticated session.
 * Stores the context in memory (session-based), not in the database.
 */
async function submitFarmContext(req, res) {
  try {
    const farmerId = req.farmerId;

    const {
      farmerName,
      state,
      district,
      mandal,
      village,
      landSize,
      landUnit,
      soilType,
      soilPH,
      soilFertility,
      cropName,
      cropVariety,
      season,
      sowingDate,
      daysAfterSowing,
      growthStage,
      waterSource,
      irrigationMethod,
      previousCrop,
      fertilizersApplied,
      currentProblems,
      preferredLanguage,
    } = req.body;

    // Validate required fields
    const requiredFields = [
      { key: 'district', value: district, label: 'District' },
      { key: 'soilType', value: soilType, label: 'Soil type' },
      { key: 'season', value: season, label: 'Season' },
      { key: 'waterSource', value: waterSource, label: 'Water source' },
      { key: 'cropName', value: cropName, label: 'Crop name' },
    ];

    const missing = requiredFields
      .filter(f => !f.value || String(f.value).trim() === '')
      .map(f => f.label);

    if (missing.length > 0) {
      return error(res, 'Missing required fields: ' + missing.join(', '), [], 422);
    }

    // Validate land size
    const landSizeNum = parseFloat(landSize);
    if (!landSize || isNaN(landSizeNum) || landSizeNum <= 0) {
      return error(res, 'Land size must be a valid positive number.', [], 422);
    }

    // Validate days after sowing if provided
    if (daysAfterSowing !== undefined && daysAfterSowing !== null && daysAfterSowing !== '') {
      const daysNum = parseInt(daysAfterSowing, 10);
      if (isNaN(daysNum) || daysNum < 0 || daysNum > 365) {
        return error(res, 'Days after sowing must be between 0 and 365.', [], 422);
      }
    }

    // Build farming context object
    const context = {
      farmerName: farmerName || '',
      mobile: req.mobile || '',
      location: {
        state: state || 'Andhra Pradesh',
        district: district.trim(),
        mandal: mandal || '',
        village: village || '',
      },
      farm: {
        landSize: landSizeNum,
        landUnit: landUnit || 'acres',
        soilType: soilType.trim(),
        soilPH: soilPH || null,
        soilFertility: soilFertility || '',
        irrigationAvailability: '',
      },
      crop: {
        cropName: cropName.trim(),
        variety: cropVariety || '',
        season: season.trim(),
        sowingDate: sowingDate || null,
        daysAfterSowing: daysAfterSowing ? parseInt(daysAfterSowing, 10) : 0,
        growthStage: growthStage || 'Not specified',
      },
      water: {
        waterSource: waterSource.trim(),
        irrigationMethod: irrigationMethod || '',
      },
      optional: {
        previousCrop: previousCrop || '',
        fertilizersApplied: fertilizersApplied || '',
        currentProblems: currentProblems || '',
      },
      preferredLanguage: preferredLanguage || 'en',
      updatedAt: new Date().toISOString(),
    };

    setFarmContext(farmerId, context);

    return success(res, 'Farming context saved successfully for this session.', {
      context,
    }, 200);
  } catch (err) {
    console.error('Submit farm context error:', err);
    return error(res, 'Failed to save farming context.', [], 500);
  }
}

/**
 * GET /api/farm-context/current
 * Get the current farming context for the authenticated farmer.
 */
async function getCurrentFarmContext(req, res) {
  try {
    const farmerId = req.farmerId;
    const context = getFarmContext(farmerId);

    if (!context) {
      return error(res, 'No farming context found. Please enter your farm details first.', [], 404);
    }

    return success(res, 'Farming context retrieved successfully.', {
      context,
      hasContext: true,
    }, 200);
  } catch (err) {
    console.error('Get farm context error:', err);
    return error(res, 'Failed to retrieve farming context.', [], 500);
  }
}

/**
 * PUT /api/farm-context/update
 * Update the current farming context for the authenticated farmer.
 */
async function updateFarmContext(req, res) {
  try {
    const farmerId = req.farmerId;
    const existing = getFarmContext(farmerId);

    if (!existing) {
      return error(res, 'No farming context found. Please enter your farm details first.', [], 404);
    }

    // Merge updates into existing context
    const updates = req.body;
    const updatedContext = { ...existing, ...updates, updatedAt: new Date().toISOString() };

    // Deep merge nested objects
    if (updates.location) updatedContext.location = { ...existing.location, ...updates.location };
    if (updates.farm) updatedContext.farm = { ...existing.farm, ...updates.farm };
    if (updates.crop) updatedContext.crop = { ...existing.crop, ...updates.crop };
    if (updates.water) updatedContext.water = { ...existing.water, ...updates.water };
    if (updates.optional) updatedContext.optional = { ...existing.optional, ...updates.optional };

    setFarmContext(farmerId, updatedContext);

    return success(res, 'Farming context updated successfully.', {
      context: updatedContext,
    }, 200);
  } catch (err) {
    console.error('Update farm context error:', err);
    return error(res, 'Failed to update farming context.', [], 500);
  }
}

/**
 * DELETE /api/farm-context/clear
 * Clear the farming context for the authenticated farmer (on logout).
 */
async function clearFarmContextHandler(req, res) {
  try {
    const farmerId = req.farmerId;
    clearFarmContext(farmerId);
    return success(res, 'Farming context cleared.', {}, 200);
  } catch (err) {
    console.error('Clear farm context error:', err);
    return error(res, 'Failed to clear farming context.', [], 500);
  }
}

module.exports = {
  submitFarmContext,
  getCurrentFarmContext,
  updateFarmContext,
  clearFarmContextHandler,
};
