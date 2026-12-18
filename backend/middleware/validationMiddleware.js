const { body, param, query, validationResult } = require('express-validator');

/**
 * Handle validation errors from express-validator
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({
        field: e.param,
        message: e.msg,
      })),
    });
  }
  next();
}

module.exports = {
  handleValidationErrors,

  // Mobile number validation
  validateMobile: [
    body('mobile').notEmpty().withMessage('Mobile number is required')
      .isLength({ min: 10, max: 15 }).withMessage('Invalid mobile number length'),
    handleValidationErrors,
  ],

  // OTP validation
  validateOTP: [
    body('mobile').notEmpty().withMessage('Mobile number is required'),
    body('otp').notEmpty().withMessage('OTP is required')
      .isLength({ min: 6, max: 6 }).withMessage('OTP must be 6 digits'),
    handleValidationErrors,
  ],

  // Password login validation
  validateLogin: [
    body('mobile').notEmpty().withMessage('Mobile number is required'),
    body('password').notEmpty().withMessage('Password is required'),
    handleValidationErrors,
  ],

  // Farmer profile validation
  validateProfile: [
    body('fullName').optional().notEmpty().withMessage('Full name cannot be empty'),
    body('preferredLanguage').optional().isIn(['en', 'te']).withMessage('Invalid language'),
    body('district').optional().notEmpty().withMessage('District cannot be empty'),
    body('soilType').optional().notEmpty().withMessage('Soil type cannot be empty'),
    body('landSizeAcres').optional().isNumeric().withMessage('Land size must be a number'),
    handleValidationErrors,
  ],

  // Farm validation
  validateFarm: [
    body('farmLocation').notEmpty().withMessage('Farm location is required'),
    body('totalLandArea').isNumeric().withMessage('Total land area must be a number'),
    handleValidationErrors,
  ],

  // Farm ID param validation
  validateFarmId: [
    param('id').isUUID().withMessage('Invalid farm ID'),
    handleValidationErrors,
  ],
};
