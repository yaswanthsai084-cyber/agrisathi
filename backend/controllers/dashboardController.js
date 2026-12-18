const { success, error } = require('../utils/ApiResponse');
const { getFarmerWithFarms } = require('../services/farmerService');

/**
 * GET /api/dashboard
 * Get dashboard data for authenticated farmer
 */
async function getDashboard(req, res) {
  try {
    const farmer = await getFarmerWithFarms(req.farmerId);
    if (!farmer) {
      return error(res, 'Farmer not found', [], 404);
    }

    const notifications = [];
    if (farmer.soil_type && farmer.district) {
      notifications.push({
        type: 'info',
        message: `Weather and irrigation advice available for your ${farmer.district} farm.`,
      });
    }

    const availableServices = [
      { id: 'crop', label: 'Crop recommendation', emoji: '🌾' },
      { id: 'fertilizer', label: 'Fertilizer guidance', emoji: '🌿' },
      { id: 'irrigation', label: 'Smart irrigation advice', emoji: '💧' },
      { id: 'disease', label: 'Plant disease check', emoji: '🔍' },
      { id: 'weather', label: 'Live weather forecasting', emoji: '⛅' },
      { id: 'price', label: 'Market price tracking', emoji: '💰' },
      { id: 'scheme', label: 'Government schemes', emoji: '📜' },
      { id: 'market', label: 'Agricultural marketplace', emoji: '🛒' },
      { id: 'plan', label: 'Task planner', emoji: '🗓️' },
    ];

    return success(res, 'Dashboard data retrieved successfully', {
      farmer: {
        id: farmer.id,
        fullName: farmer.full_name,
        mobile: farmer.mobile_number,
        preferredLanguage: farmer.preferred_language,
        district: farmer.district,
        soilType: farmer.soil_type,
        profileCompleted: !!farmer.district,
      },
      profile: {
        district: farmer.district,
        soilType: farmer.soil_type,
        farms: farmer.farms || [],
      },
      notifications,
      availableServices,
    }, 200);
  } catch (err) {
    console.error('Dashboard error:', err);
    return error(res, 'Failed to get dashboard data', [], 500);
  }
}

module.exports = {
  getDashboard,
};
