const { success, error } = require('../utils/ApiResponse');
const { generateToken, verifyToken } = require('../utils/jwt');
const {
  createFarmer, getFarmerByMobile, getFarmerById, checkMobileExists,
} = require('../services/farmerService');
const { storeOTP, verifyOTP, clearOTP } = require('../services/otpService');

/**
 * POST /api/auth/register
 * Register a new farmer account
 */
async function register(req, res) {
  try {
    const { mobileNumber, fullName, password, confirmPassword, preferredLanguage } = req.body;

    // Validate mobile number
    if (!mobileNumber || !/^[6-9]\d{9}$/.test(mobileNumber)) {
      return error(res, 'Invalid mobile number. Please enter a valid 10-digit Indian mobile number.', [], 400);
    }

    // Validate name
    if (!fullName || !fullName.trim()) {
      return error(res, 'Farmer name is required.', [], 400);
    }

    // Validate password
    if (!password || password.length < 8 || !/[a-zA-Z]/.test(password) || !/\d/.test(password)) {
      return error(res, 'Password must be at least 8 characters with at least one letter and one number.', [], 400);
    }

    // Validate confirm password
    if (password !== confirmPassword) {
      return error(res, 'Passwords do not match.', [], 400);
    }

    // Check duplicate mobile
    const exists = await checkMobileExists(mobileNumber.trim());
    if (exists) {
      return error(res, 'Mobile number is already registered', [], 409);
    }

    // Hash password
    const bcrypt = require('bcrypt');
    const passwordHash = await bcrypt.hash(password, 10);

    // Create farmer
    const farmer = await createFarmer({
      full_name: fullName.trim(),
      mobile_number: mobileNumber.trim(),
      password_hash: passwordHash,
      preferred_language: preferredLanguage || 'en',
    });

    return success(res, 'Account created successfully', {
      farmer: {
        id: farmer.id,
        fullName: farmer.full_name,
        mobileNumber: farmer.mobile_number,
        preferredLanguage: farmer.preferred_language,
      },
    }, 201);
  } catch (err) {
    console.error('Register error:', err);
    return error(res, 'Registration failed', [], 500);
  }
}

/**
 * POST /api/auth/request-otp
 * Send OTP to mobile number (development mode: returns OTP in response)
 */
async function requestOTP(req, res) {
  try {
    const { mobile } = req.body;

    if (!mobile || typeof mobile !== 'string') {
      return error(res, 'Mobile number is required', [], 400);
    }

    const mobileTrimmed = mobile.trim();
    if (mobileTrimmed.length < 10) {
      return error(res, 'Invalid mobile number', [], 400);
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    storeOTP(mobileTrimmed, otp);

    const response = {
      success: true,
      message: 'OTP sent successfully',
      data: { mobile: mobileTrimmed },
    };

    // In development mode, include OTP in response for testing
    if (process.env.NODE_ENV === 'development') {
      response.data.otp = otp;
      response.message = 'OTP sent successfully (development mode)';
    }

    return success(res, response.message, response.data, 200);
  } catch (err) {
    console.error('Request OTP error:', err);
    return error(res, 'Failed to send OTP', [], 500);
  }
}

/**
 * POST /api/auth/verify-otp
 * Verify OTP and authenticate farmer
 */
async function verifyOTPHandler(req, res) {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return error(res, 'Mobile number and OTP are required', [], 400);
    }

    const mobileTrimmed = mobile.trim();
    const result = verifyOTP(mobileTrimmed, otp);

    if (!result.success) {
      clearOTP(mobileTrimmed);
      return error(res, result.error, [], 400);
    }

    clearOTP(mobileTrimmed);

    // Find or create farmer
    let farmer = await getFarmerByMobile(mobileTrimmed);
    let isNewUser = false;

    if (!farmer) {
      isNewUser = true;
      farmer = await createFarmer({
        full_name: `Farmer ${mobileTrimmed.slice(-4)}`,
        mobile_number: mobileTrimmed,
        preferred_language: 'en',
      });
    }

    const token = generateToken({
      farmerId: farmer.id,
      mobile: farmer.mobile_number,
    });

    return success(res, 'OTP verified successfully', {
      token,
      farmer: {
        id: farmer.id,
        mobile: farmer.mobile_number,
        fullName: farmer.full_name,
        preferredLanguage: farmer.preferred_language,
        district: farmer.district,
        soilType: farmer.soil_type,
        season: farmer.season,
        waterSource: farmer.water_source,
        crop: farmer.crop,
        landSize: farmer.land_size_acres,
        sowingDays: farmer.sowing_days,
        profileCompleted: !!farmer.district && !!farmer.soil_type,
      },
      nextStep: isNewUser ? 'onboarding' : 'dashboard',
    }, 200);
  } catch (err) {
    console.error('Verify OTP error:', err);
    return error(res, 'OTP verification failed', [], 500);
  }
}

/**
 * POST /api/auth/login
 * Password-based login
 */
async function login(req, res) {
  try {
    const { mobile, password } = req.body;

    if (!mobile || !password) {
      return error(res, 'Mobile number and password are required', [], 400);
    }

    const farmer = await getFarmerByMobile(mobile.trim());
    if (!farmer) {
      // Don't reveal whether account exists
      return error(res, 'Invalid credentials', [], 401);
    }

    if (!farmer.password_hash) {
      return error(res, 'No password set for this account. Use OTP login instead.', [], 401);
    }

    const bcrypt = require('bcrypt');
    const isValid = await bcrypt.compare(password, farmer.password_hash);
    if (!isValid) {
      return error(res, 'Invalid credentials', [], 401);
    }

    const token = generateToken({
      farmerId: farmer.id,
      mobile: farmer.mobile_number,
    });

    return success(res, 'Login successful', {
      token,
      farmer: {
        id: farmer.id,
        mobile: farmer.mobile_number,
        fullName: farmer.full_name,
        preferredLanguage: farmer.preferred_language,
        district: farmer.district,
        soilType: farmer.soil_type,
        season: farmer.season,
        waterSource: farmer.water_source,
        crop: farmer.crop,
        landSize: farmer.land_size_acres,
        sowingDays: farmer.sowing_days,
        profileCompleted: !!farmer.district && !!farmer.soil_type,
      },
      nextStep: (!farmer.district || !farmer.soil_type) ? 'onboarding' : 'dashboard',
    }, 200);
  } catch (err) {
    console.error('Login error:', err);
    return error(res, 'Login failed', [], 500);
  }
}

/**
 * POST /api/auth/logout
 * Logout (client-side token removal)
 */
async function logout(req, res) {
  try {
    return success(res, 'Logged out successfully', {}, 200);
  } catch (err) {
    console.error('Logout error:', err);
    return error(res, 'Logout failed', [], 500);
  }
}

/**
 * GET /api/auth/me
 * Get current authenticated user
 */
async function getMe(req, res) {
  try {
    const farmer = await getFarmerById(req.farmerId);
    if (!farmer) {
      return error(res, 'Farmer not found', [], 404);
    }

    return success(res, 'User retrieved successfully', {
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
        profileCompleted: !!farmer.district && !!farmer.soil_type,
      },
    }, 200);
  } catch (err) {
    console.error('Get me error:', err);
    return error(res, 'Failed to get user', [], 500);
  }
}

module.exports = {
  requestOTP,
  verifyOTP: verifyOTPHandler,
  login,
  register,
  logout,
  getMe,
};
