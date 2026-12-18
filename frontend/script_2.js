
/* ================= API Backend Integration ================= */
const API_BASE = 'http://localhost:5000/api';

let authToken = null;

function getAuthToken() {
  return authToken;
}

function setAuthToken(token) {
  authToken = token;
}

function clearAuthToken() {
  authToken = null;
}

async function apiRequest(endpoint, options = {}) {
  const url = API_BASE + endpoint;
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (authToken) {
    headers.Authorization = 'Bearer ' + authToken;
  }

  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const data = await response.json();

    if (!response.ok) {
      if (response.status === 401) {
        clearAuthToken();
        localStorage.removeItem('agrisathi_token');
        state.loggedIn = false;
        throw new Error(data.message || 'Session expired. Please log in again.');
      }
      throw new Error(data.message || 'Request failed');
    }

    return data;
  } catch (err) {
    console.error('API error:', endpoint, err);
    throw err;
  }
}

function getLangError(key, vars) {
  const stateLang = (typeof state !== 'undefined' && state.lang) || 'en';
  const STR_MAP = {
    en: {
      networkError: 'Network error. Please check your internet connection.',
      serverError: 'Server error. Please try again later.',
      otpSent: 'OTP sent successfully.',
      otpVerified: 'OTP verified successfully.',
      otpInvalid: 'Invalid OTP. Please try again.',
      otpExpired: 'OTP expired. Please request a new one.',
      loginSuccess: 'Login successful.',
      loginFailed: 'Login failed. Invalid credentials.',
      profileSaved: 'Profile saved successfully.',
      profileFailed: 'Failed to save profile.',
      onboardingComplete: 'Onboarding completed.',
      logoutSuccess: 'Logged out successfully.',
      unauthorized: 'Session expired. Please login again.',
    },
    te: {
      networkError: 'నెట్‌వర్క్ లోపం. ఇంటర్నెట్ కనెక్షన్ పరిశీలించండి.',
      serverError: 'సర్వర్ లోపం. తర్వాత ప్రయత్నించండి.',
      otpSent: 'OTP విజయవంతంగా పাঠించబడింది.',
      otpVerified: 'OTP విజయవంతంగా ధృవీకరించబడింది.',
      otpInvalid: 'అవல Nueva OTP. మళ్ళీ ప్రయత్నించండి.',
      otpExpired: 'OTP మూసివేశారు. కొత్తగా అభ్యర్థించండి.',
      loginSuccess: 'లాగిన్ విజయవంతం.',
      loginFailed: 'లాగిన్ విఫలమైంది. கடవüler సరిగ్గా లేదు.',
      profileSaved: 'ప్రొఫైల్ విజయవంతంగా సేవ్ చేయబడింది.',
      profileFailed: 'ప్రొఫైల్ సేవ్ చేయడానికి విఫలమైంది.',
      onboardingComplete: 'అన్బోర్డింగ్ పూర్తయింది.',
      logoutSuccess: 'విజయవంతంగా లాగౌట్ అయ్యారు.',
      unauthorized: 'సెషన్ మూసివేశారు. మళ్ళీ లాగిన్ అవ్వండి.',
    },
  };
  const dict = STR_MAP[stateLang] || STR_MAP.en;
  return dict[key] || dict.networkError;
}

