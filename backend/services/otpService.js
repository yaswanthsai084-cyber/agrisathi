const crypto = require('crypto');

// In-memory OTP store (not persisted to database)
// Key: mobile number, Value: { otpHash, expiresAt, attempts, verified }
const otpStore = new Map();

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 3;
const OTP_LENGTH = 6;

function generateOTP() {
  let otp = '';
  for (let i = 0; i < OTP_LENGTH; i++) {
    otp += Math.floor(Math.random() * 10);
  }
  return otp;
}

function hashOTP(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function storeOTP(mobile, otp) {
  const otpHash = hashOTP(otp);
  const expiresAt = Date.now() + OTP_EXPIRY_MS;
  otpStore.set(mobile, {
    otpHash,
    expiresAt,
    attempts: 0,
    verified: false,
  });
  return otp; // Return raw OTP only for development
}

function verifyOTP(mobile, otp) {
  const record = otpStore.get(mobile);
  if (!record) {
    return { success: false, error: 'OTP not found or expired' };
  }

  if (Date.now() > record.expiresAt) {
    otpStore.delete(mobile);
    return { success: false, error: 'OTP expired' };
  }

  if (record.verified) {
    return { success: false, error: 'OTP already verified' };
  }

  if (record.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(mobile);
    return { success: false, error: 'Maximum attempts reached' };
  }

  record.attempts += 1;

  const providedHash = hashOTP(otp);
  if (providedHash !== record.otpHash) {
    return { success: false, error: 'Invalid OTP' };
  }

  record.verified = true;
  return { success: true };
}

function clearOTP(mobile) {
  otpStore.delete(mobile);
}

function getOTPRecord(mobile) {
  return otpStore.get(mobile);
}

module.exports = {
  generateOTP,
  storeOTP,
  verifyOTP,
  clearOTP,
  getOTPRecord,
  OTP_EXPIRY_MS,
};
