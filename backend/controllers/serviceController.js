const { success, error } = require('../utils/ApiResponse');
const { ollamaChat, ollamaChatStream, checkOllamaHealth, OLLAMA_MODEL, OLLAMA_URL, OLLAMA_TIMEOUT, classifyError } = require('../services/ollamaService');

const CROP_DATA = {
  paddy: { duration: 120, water: 'High', soil: 'Alluvial, Clay' },
  cotton: { duration: 160, water: 'Medium', soil: 'Black, Alluvial' },
  chilli: { duration: 150, water: 'Medium', soil: 'Red, Black' },
  groundnut: { duration: 100, water: 'Low', soil: 'Red, Sandy' },
  sugarcane: { duration: 330, water: 'High', soil: 'Alluvial' },
};

const FERTILIZER_DATA = {
  paddy: { type: 'Urea + DAP + MOP', dose: '50kg Urea, 25kg DAP, 20kg MOP per acre', schedule: '3 splits - at sowing, 20 days, 45 days' },
  cotton: { type: 'DAP + Urea + Potash', dose: '40kg DAP, 60kg Urea, 20kg Potash per acre', schedule: 'Basal at sowing, top-dress at 30 and 60 days' },
  chilli: { type: '19:19:19 + Calcium Nitrate', dose: '25kg complex fertilizer per acre every 15 days', schedule: 'Start 20 days after transplanting, continue through flowering' },
  groundnut: { type: 'Gypsum + SSP', dose: '200kg Gypsum at flowering, 100kg SSP at sowing', schedule: 'SSP basal dose, Gypsum at flowering (25-30 days)' },
  sugarcane: { type: 'Urea + SSP + MOP', dose: '220kg Urea, 170kg SSP, 100kg MOP per acre', schedule: 'At planting, 45 days, and 90 days' },
};

const IRRIGATION_DATA = {
  paddy: 'Keep about 5cm standing water; top up every 4-5 days.',
  cotton: 'Irrigate every 10-12 days; avoid waterlogging.',
  chilli: 'Irrigate every 7-8 days; keep soil moist at flowering.',
  groundnut: 'Irrigate every 10-15 days; critical at flowering and pod formation.',
  sugarcane: 'Irrigate every 7-10 days in summer, 12-15 days in winter.',
};

const DISEASE_DATA = {
  paddy: { name: 'Leaf Blast', cause: 'Fungus, spreads in humid weather', treatment: 'Spray Tricyclazole; avoid excess nitrogen' },
  cotton: { name: 'Bollworm damage', cause: 'Insect larvae boring into bolls', treatment: 'Use pheromone traps; spray recommended pesticide' },
  chilli: { name: 'Leaf Curl Virus', cause: 'Spread by whiteflies', treatment: 'Remove infected plants; control whiteflies' },
  groundnut: { name: 'Tikka Leaf Spot', cause: 'Fungus, worse in wet conditions', treatment: 'Spray Mancozeb or Carbendazim at first sign' },
  sugarcane: { name: 'Red Rot', cause: 'Fungus entering through wounds', treatment: 'Remove affected canes; improve drainage' },
};

const PRICE_DATA = {
  paddy: { price: 2150, unit: 'quintal', trend: 'stable' },
  cotton: { price: 7300, unit: 'quintal', trend: 'rising' },
  chilli: { price: 18200, unit: 'quintal', trend: 'falling' },
  groundnut: { price: 6150, unit: 'quintal', trend: 'rising' },
  sugarcane: { price: 3350, unit: 'tonne', trend: 'stable' },
};

const SCHEMES = [
  { id: 'pmkisan', name: 'PM-KISAN', benefit: '₹6,000 per year direct income support, paid in 3 instalments' },
  { id: 'bharosa', name: 'AP Rythu Bharosa', benefit: 'Annual investment support for every farming family in the state' },
  { id: 'insurance', name: 'Crop Insurance Scheme', benefit: 'Compensation for crop damage by weather, pests, or disease' },
];

const WEATHER_DATA = {
  guntur: { temp: 34, hum: 58, rain: '20%', wind: '12 km/h' },
  krishna: { temp: 33, hum: 64, rain: '30%', wind: '10 km/h' },
  godavari: { temp: 32, hum: 70, rain: '45%', wind: '9 km/h' },
  chittoor: { temp: 30, hum: 55, rain: '15%', wind: '11 km/h' },
  kurnool: { temp: 36, hum: 40, rain: '10%', wind: '14 km/h' },
  anantapur: { temp: 35, hum: 38, rain: '8%', wind: '15 km/h' },
  nellore: { temp: 33, hum: 62, rain: '25%', wind: '13 km/h' },
  visakhapatnam: { temp: 31, hum: 72, rain: '40%', wind: '16 km/h' },
};

const LANG_MAP = { en: 'English', te: 'Telugu', hi: 'Hindi' };

const MAX_HISTORY_MESSAGES = 6;

// AI generation registry: requestId => { status, result, error, startTime, serviceName, durationMs, tokens, promptChars, tokensPerSec }
// status: 'pending' | 'ready' | 'failed'
const aiGenerationRegistry = new Map();
const AI_REGISTRY_TTL_MS = 300000; // 5 minutes

// Dedup: serviceName+promptHash => requestId for in-flight requests
const inFlightRequests = new Map();

function generateRequestId() {
  return 'ai_' + Date.now() + '_' + Math.random().toString(36).slice(2, 8);
}

function hashPrompt(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  }
  return h;
}

function cleanupRegistry() {
  const now = Date.now();
  for (const [id, entry] of aiGenerationRegistry.entries()) {
    if (now - entry.startTime > AI_REGISTRY_TTL_MS) {
      aiGenerationRegistry.delete(id);
    }
  }
  // Clean up stale in-flight entries
  for (const [key, rid] of inFlightRequests.entries()) {
    const entry = aiGenerationRegistry.get(rid);
    if (!entry || (entry.status !== 'pending' && now - entry.startTime > 120000)) {
      inFlightRequests.delete(key);
    }
  }
}
setInterval(cleanupRegistry, 60000);

function getLangInstruction(lang) {
  if (lang === 'te') return 'Reply in simple Telugu.';
  if (lang === 'hi') return 'Reply in simple Hindi.';
  return 'Reply in simple English.';
}

function logTiming(serviceName, startTime, label, extra) {
  const duration = Date.now() - startTime;
  const msg = `[Ollama] ${serviceName}: ${label} in ${duration}ms` + (extra ? ' - ' + extra : '');
  console.log(msg);
  return duration;
}

/**
 * Fire-and-forget background Ollama generation with result stored in registry.
 * Returns the requestId for polling.
 * Prevents duplicate Ollama requests for the same service+prompt.
 */
function startBackgroundOllama(serviceName, systemPrompt, userPrompt, lang, options = {}) {
  const promptKey = serviceName + '|' + hashPrompt(systemPrompt + userPrompt);

  // Dedup: if an identical request is already in flight, return its requestId
  const existingId = inFlightRequests.get(promptKey);
  if (existingId) {
    const existing = aiGenerationRegistry.get(existingId);
    if (existing && existing.status === 'pending') {
      return existingId;
    }
  }

  const requestId = generateRequestId();
  const startTime = Date.now();
  const promptChars = (systemPrompt + userPrompt).length;

  aiGenerationRegistry.set(requestId, {
    status: 'pending',
    result: null,
    error: null,
    startTime,
    serviceName,
    promptChars,
    tokens: null,
    tokensPerSec: null,
  });
  inFlightRequests.set(promptKey, requestId);

  ollamaChat([
    { role: 'system', content: systemPrompt + ' ' + getLangInstruction(lang) },
    { role: 'user', content: userPrompt },
  ], options)
    .then((response) => {
      const duration = Date.now() - startTime;
      const estimatedTokens = Math.round(response.length / 4);
      const tokensPerSec = duration > 0 ? (estimatedTokens / (duration / 1000)).toFixed(1) : 0;
      aiGenerationRegistry.set(requestId, {
        status: 'ready',
        result: response,
        error: null,
        startTime,
        serviceName,
        durationMs: duration,
        tokens: estimatedTokens,
        tokensPerSec: tokensPerSec,
        promptChars,
      });
      inFlightRequests.delete(promptKey);
      console.log(`[Ollama] ${serviceName}: Background AI ready (${requestId}) in ${duration}ms, ~${estimatedTokens} tokens, ${tokensPerSec} tok/s`);
    })
    .catch((err) => {
      const duration = Date.now() - startTime;
      aiGenerationRegistry.set(requestId, {
        status: 'failed',
        result: null,
        error: err.message,
        startTime,
        serviceName,
        durationMs: duration,
        promptChars,
      });
      inFlightRequests.delete(promptKey);
      console.error(`[Ollama] ${serviceName}: Background AI failed (${requestId}) after ${duration}ms - ${err.message}`);
    });

  return requestId;
}

async function callOllama(serviceName, systemPrompt, userPrompt, lang, options = {}) {
  const startTime = Date.now();
  console.log(`[Ollama] ${serviceName}: Calling Ollama at ${OLLAMA_URL} with model ${OLLAMA_MODEL}`);

  try {
    logTiming(serviceName, startTime, 'Sending chat request');
    const response = await ollamaChat([
      { role: 'system', content: systemPrompt + ' ' + getLangInstruction(lang) },
      { role: 'user', content: userPrompt },
    ], options);

    logTiming(serviceName, startTime, 'Response received');
    return response;
  } catch (err) {
    const duration = Date.now() - startTime;
    let detailedMsg = err.message;
    if (err.message.includes('connection refused')) {
      detailedMsg = 'Ollama connection refused - ensure Ollama is running at ' + OLLAMA_URL;
    } else if (err.message.includes('timed out')) {
      detailedMsg = 'Ollama request timed out after ' + duration + 'ms - model may be slow to respond';
    } else if (err.message.includes('Failed to parse')) {
      detailedMsg = 'Ollama returned invalid JSON response';
    } else if (err.message.includes('empty response')) {
      detailedMsg = 'Ollama returned empty response';
    } else if (err.message.includes('not found')) {
      detailedMsg = `Ollama model "${OLLAMA_MODEL}" not found. Run: ollama pull ${OLLAMA_MODEL}`;
    }
    console.error(`[Ollama] ${serviceName}: ERROR after ${duration}ms - ${detailedMsg}`);
    throw new Error(detailedMsg);
  }
}

function extractJson(aiResponse) {
  try {
    return JSON.parse(aiResponse);
  } catch (e) {
    const jsonMatch = aiResponse.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e2) {
        return null;
      }
    }
    return null;
  }
}

function buildShortSystemPrompt(serviceName, lang) {
  const base = 'You are an expert agricultural advisor for farmers in Andhra Pradesh, India. Keep answers short, simple, and practical.';
  return base + ' ' + getLangInstruction(lang);
}

/**
 * GET /api/services
 * List available agricultural services
 */
async function getServices(req, res) {
  try {
    const services = [
      { id: 'crop', title: 'Crop recommendation', description: 'Suggests suitable crops for your land and season' },
      { id: 'fertilizer', title: 'Fertilizer guidance', description: 'Tells what to apply and when based on crop stage' },
      { id: 'irrigation', title: 'Smart irrigation advice', description: 'Recommends when and how much to water' },
      { id: 'disease', title: 'Plant disease check', description: 'Identifies diseases and suggests treatment' },
      { id: 'weather', title: 'Live weather forecasting', description: 'Local forecasts for planning farm activities' },
      { id: 'price', title: 'Market price tracking', description: 'Current market prices for your crops' },
      { id: 'scheme', title: 'Government schemes', description: 'Welfare schemes you may qualify for' },
      { id: 'market', title: 'Agricultural marketplace', description: 'Buy seeds and equipment, sell produce' },
      { id: 'plan', title: 'Task planner', description: 'Season calendar based on your crop and sowing date' },
    ];

    return success(res, 'Services retrieved successfully', { services }, 200);
  } catch (err) {
    console.error('Get services error:', err);
    return error(res, 'Failed to get services', [], 500);
  }
}

/**
 * GET /api/services/crop-recommendation
 * Get crop recommendations based on farmer profile using Ollama
 * Returns fallback immediately; AI enhancement available via /api/services/ai-status/:requestId
 */
async function getCropRecommendation(req, res) {
  try {
    const { soil, season, water, land_size, irrigation_method, district } = req.query;
    const lang = req.query.lang || 'en';

    const fallbackRecommendations = {
      black: { kharif: ['cotton', 'groundnut', 'paddy'], rabi: ['chilli', 'groundnut'], summer: ['groundnut'] },
      red: { kharif: ['groundnut', 'chilli'], rabi: ['chilli', 'groundnut'], summer: ['groundnut'] },
      alluvial: { kharif: ['paddy', 'sugarcane'], rabi: ['paddy', 'chilli'], summer: ['paddy'] },
      sandy: { kharif: ['groundnut'], rabi: ['groundnut'], summer: ['groundnut'] },
    };

    let list = fallbackRecommendations[soil] && fallbackRecommendations[soil][season]
      ? [...fallbackRecommendations[soil][season]]
      : ['groundnut', 'chilli'];

    if (water === 'rainfed') {
      list = list.filter(c => c !== 'paddy' && c !== 'sugarcane');
    }
    if (list.length === 0) list = ['groundnut'];

    const results = list.map(cropId => {
      const crop = CROP_DATA[cropId];
      return {
        id: cropId,
        name: cropId.charAt(0).toUpperCase() + cropId.slice(1),
        details: crop,
      };
    });

    const fallbackResponse = {
      recommendations: results,
      summary: 'Based on soil type, season, and water availability.',
      source: 'fallback',
      aiEnhanced: false,
      aiStatus: 'pending',
    };

    // Start background Ollama generation
    try {
      const systemPrompt = buildShortSystemPrompt('crop-recommendation', lang);
      const userPrompt = `Farmer: Soil=${soil || 'not specified'}, Season=${season || 'not specified'}, Water=${water || 'not specified'}, Land=${land_size || 'not specified'} acres, District=${district || 'not specified'}.

Recommend top 3 crops. Return ONLY JSON:
{"recommendedCrops":[{"crop":"name","reason":"why suitable","expectedYield":"yield per acre","suitability":"high/medium/low"}],"summary":"brief summary"}`;

      const requestId = startBackgroundOllama('crop-recommendation', systemPrompt, userPrompt, lang, { num_predict: 100 });
      fallbackResponse.aiRequestId = requestId;
    } catch (bgErr) {
      console.error('Background Ollama error:', bgErr.message);
    }

    return success(res, 'Crop recommendations retrieved', fallbackResponse, 200);
  } catch (err) {
    console.error('Crop recommendation error:', err);
    return error(res, 'Failed to get crop recommendations', [], 500);
  }
}

/**
 * GET /api/services/fertilizer
 * Get fertilizer guidance using Ollama
 */
async function getFertilizer(req, res) {
  try {
    const { crop, soil, season, land_size } = req.query;
    const lang = req.query.lang || 'en';

    if (!crop) {
      return error(res, 'Crop not specified', [], 400);
    }

    const fallbackPlan = FERTILIZER_DATA[crop] || {
      type: 'Balanced NPK',
      dose: 'As per soil test recommendation',
      schedule: 'Apply at sowing and top-dress as needed',
    };

    const fallbackResponse = {
      crop: crop,
      plan: fallbackPlan,
      source: 'fallback',
      aiEnhanced: false,
      aiStatus: 'pending',
    };

    try {
      const systemPrompt = buildShortSystemPrompt('fertilizer', lang);
      const userPrompt = `Farmer: Crop=${crop}, Soil=${soil || 'not specified'}, Season=${season || 'not specified'}, Land=${land_size || 'not specified'} acres.

Provide fertilizer recommendations. Return ONLY JSON:
{"crop":"${crop}","fertilizerType":"type","dosePerAcre":"dose per acre","totalDose":"total dose","applicationSchedule":"when to apply","method":"method","precautions":"safety","summary":"brief summary"}`;

      const requestId = startBackgroundOllama('fertilizer', systemPrompt, userPrompt, lang, { num_predict: 100 });
      fallbackResponse.aiRequestId = requestId;
    } catch (bgErr) {
      console.error('Background Ollama error:', bgErr.message);
    }

    return success(res, 'Fertilizer guidance retrieved', fallbackResponse, 200);
  } catch (err) {
    console.error('Fertilizer error:', err);
    return error(res, 'Failed to get fertilizer guidance', [], 500);
  }
}

/**
 * GET /api/services/irrigation
 * Get irrigation advice using Ollama
 */
async function getIrrigation(req, res) {
  try {
    const { crop, soil, season, water_source, land_size } = req.query;
    const lang = req.query.lang || 'en';

    if (!crop) {
      return error(res, 'Crop not specified', [], 400);
    }

    const fallbackSchedule = IRRIGATION_DATA[crop] || 'Irrigate as per crop needs and soil moisture.';

    const fallbackResponse = {
      crop: crop,
      schedule: fallbackSchedule,
      source: 'fallback',
      aiEnhanced: false,
      aiStatus: 'pending',
    };

    try {
      const systemPrompt = buildShortSystemPrompt('irrigation', lang);
      const userPrompt = `Farmer: Crop=${crop}, Soil=${soil || 'not specified'}, Season=${season || 'not specified'}, Water=${water_source || 'not specified'}, Land=${land_size || 'not specified'} acres.

Provide irrigation schedule. Return ONLY JSON:
{"crop":"${crop}","irrigationFrequency":"how often","waterAmount":"amount per irrigation","method":"method","criticalStages":["stage1","stage2"],"waterStressSigns":["sign1","sign2"],"waterloggingSigns":["sign1","sign2"],"weeklySchedule":[{"week":1,"action":"action"}],"summary":"brief summary"}`;

      const requestId = startBackgroundOllama('irrigation', systemPrompt, userPrompt, lang, { num_predict: 100 });
      fallbackResponse.aiRequestId = requestId;
    } catch (bgErr) {
      console.error('Background Ollama error:', bgErr.message);
    }

    return success(res, 'Irrigation advice retrieved', fallbackResponse, 200);
  } catch (err) {
    console.error('Irrigation error:', err);
    return error(res, 'Failed to get irrigation advice', [], 500);
  }
}

/**
 * GET /api/services/weather
 * Get weather forecast using Ollama
 */
async function getWeather(req, res) {
  try {
    const { district } = req.query;
    const lang = req.query.lang || 'en';

    const fallbackWeather = WEATHER_DATA[district] || { temp: 32, hum: 60, rain: '25%', wind: '10 km/h' };

    const fallbackResponse = {
      district: district || 'Unknown',
      weather: fallbackWeather,
      note: 'Demo data - not real-time',
      source: 'fallback',
      aiEnhanced: false,
      aiStatus: 'pending',
    };

    try {
      const systemPrompt = buildShortSystemPrompt('weather', lang);
      const userPrompt = `District: ${district || 'Not specified'}.

Provide weather-based farming advice. Return ONLY JSON:
{"district":"${district || 'Unknown'}","temperature":"temp","humidity":"humidity","rainfall":"rain chance","windSpeed":"wind speed","farmingAdvice":"advice","suitableActivities":["activity1","activity2"],"summary":"brief summary"}`;

      const requestId = startBackgroundOllama('weather', systemPrompt, userPrompt, lang, { num_predict: 100 });
      fallbackResponse.aiRequestId = requestId;
    } catch (bgErr) {
      console.error('Background Ollama error:', bgErr.message);
    }

    return success(res, 'Weather data retrieved', fallbackResponse, 200);
  } catch (err) {
    console.error('Weather error:', err);
    return error(res, 'Failed to get weather data', [], 500);
  }
}

/**
 * GET /api/services/market-prices
 * Get market prices
 */
async function getMarketPrices(req, res) {
  try {
    const { crop } = req.query;

    if (!crop || !PRICE_DATA[crop]) {
      return error(res, 'Crop not specified or not supported', [], 400);
    }

    return success(res, 'Market price retrieved', {
      crop,
      price: PRICE_DATA[crop],
      note: 'Demo data - not real-time mandi prices',
    }, 200);
  } catch (err) {
    console.error('Market price error:', err);
    return error(res, 'Failed to get market price', [], 500);
  }
}

/**
 * GET /api/services/government-schemes
 * Get government schemes
 */
async function getGovernmentSchemes(req, res) {
  try {
    return success(res, 'Government schemes retrieved', {
      schemes: SCHEMES,
    }, 200);
  } catch (err) {
    console.error('Schemes error:', err);
    return error(res, 'Failed to get schemes', [], 500);
  }
}

/**
 * GET /api/services/disease-info
 * Get disease information
 */
async function getDiseaseInfo(req, res) {
  try {
    const { crop } = req.query;

    if (!crop || !DISEASE_DATA[crop]) {
      return error(res, 'Crop not specified or not supported', [], 422);
    }

    return success(res, 'Disease info retrieved', {
      crop,
      disease: DISEASE_DATA[crop],
      note: 'Demo data - not a real diagnosis',
    }, 200);
  } catch (err) {
    console.error('Disease info error:', err);
    return error(res, 'Failed to get disease info', [], 500);
  }
}

/**
 * GET /api/services/crop-advice
 * Get AI-powered personalized crop advice using Ollama from farm details query params.
 */
async function getCropAdvice(req, res) {
  try {
    const lang = req.query.lang || 'en';

    const schedule = {
      id: null,
      farmer_id: req.farmerId || null,
      crop_name: req.query.crop_name || '',
      crop_variety: req.query.crop_variety || '',
      soil_type: req.query.soil_type || '',
      season: req.query.season || '',
      water_source: req.query.water_source || '',
      land_size: req.query.land_size || 1,
      land_unit: req.query.land_unit || 'acres',
      days_after_sowing: req.query.days_after_sowing || 0,
      current_growth_stage: req.query.current_growth_stage || 'Not specified',
      district: req.query.district || '',
      state: req.query.state || '',
      preferred_language: req.query.preferred_language || lang,
    };

    if (!schedule.district || !schedule.soil_type || !schedule.season || !schedule.water_source || !schedule.crop_name) {
      return error(res, 'Incomplete farming context. Please enter your farm details first.', [], 422);
    }

    if (schedule.crop_name === 'none') {
      return error(res, 'Please select a crop first to get crop advice.', [], 422);
    }

    const landSize = schedule.land_size || 1;
    const sowDays = schedule.days_after_sowing || 0;

    const prompt = `You are an expert agricultural advisor for farmers in Andhra Pradesh. Provide practical advice.

FARMER PROFILE:
- Crop: ${schedule.crop_name}
- Variety: ${schedule.crop_variety || 'Not specified'}
- Soil: ${schedule.soil_type}
- Season: ${schedule.season}
- Water: ${schedule.water_source}
- Land: ${landSize} ${schedule.land_unit || 'acres'}
- Days since sowing: ${sowDays}
- Growth stage: ${schedule.current_growth_stage || 'Not specified'}
- Location: ${schedule.district || 'Not specified'}

${getLangInstruction(schedule.preferred_language || 'en')}

Return ONLY valid JSON:
{"crop":"crop name","cropStage":"stage description","daysAfterSowing":${sowDays},"summary":"brief assessment","currentActions":["action1","action2"],"fertilizers":[],"irrigation":{"recommendation":"advice","method":"method","waterStressSigns":[],"waterloggingSigns":[]},"pestsAndDiseases":[],"weeklySchedule":[{"week":1,"tasks":[]}],"warnings":[],"nextGrowthStage":"next stage"}`;

    const fallbackResponse = {
      crop: schedule.crop_name,
      cropName: schedule.crop_name,
      cropVariety: schedule.crop_variety,
      scheduleId: null,
      source: 'fallback',
      aiEnhanced: false,
      aiStatus: 'pending',
    };

    // Start background Ollama generation
    try {
      const requestId = startBackgroundOllama('crop-advice', 'You are an expert agricultural advisor for Indian farmers. Always respond with valid JSON only.', prompt, lang, { num_predict: 200 });
      fallbackResponse.aiRequestId = requestId;
    } catch (bgErr) {
      console.error('Background Ollama error:', bgErr.message);
    }

    // Build fallback advice from known data
    const cropInfo = CROP_DATA[schedule.crop_name] || {};
    const fertInfo = FERTILIZER_DATA[schedule.crop_name] || {};
    const irriInfo = IRRIGATION_DATA[schedule.crop_name] || '';
    const diseaseInfo = DISEASE_DATA[schedule.crop_name] || {};

    const adviceData = {
      crop: schedule.crop_name,
      cropStage: schedule.current_growth_stage || 'Not specified',
      daysAfterSowing: sowDays,
      summary: 'Basic farming advice based on your crop and conditions. AI enhancement is in progress.',
      currentActions: ['Monitor crop growth regularly', 'Check soil moisture before watering', 'Follow recommended fertilizer schedule'],
      fertilizers: fertInfo.type ? [{
        name: fertInfo.type,
        purpose: 'Nutrient supply',
        quantityPerAcre: fertInfo.dose ? fertInfo.dose.split(',')[0] : null,
        totalQuantity: null,
        unit: 'kg',
        applicationMethod: 'As per package instructions',
        timing: fertInfo.schedule ? fertInfo.schedule.split(',')[0] : 'At sowing',
        precautions: 'Follow safety instructions on fertilizer package'
      }] : [],
      irrigation: {
        recommendation: irriInfo || 'Irrigate based on soil moisture and crop needs.',
        method: 'As per local practice',
        waterStressSigns: ['Wilting leaves', 'Dry soil surface'],
        waterloggingSigns: ['Yellowing leaves', 'Stunted growth']
      },
      pestsAndDiseases: diseaseInfo.name ? [{
        name: diseaseInfo.name,
        symptoms: ['Visible signs on leaves'],
        prevention: [diseaseInfo.treatment || 'Consult local agriculture officer']
      }] : [],
      weeklySchedule: [
        { week: 1, tasks: ['Monitor crop growth', 'Check irrigation needs'] },
        { week: 2, tasks: ['Fertilizer application if needed', 'Pest inspection'] }
      ],
      warnings: ['AI enhancement in progress - basic recommendations shown'],
      nextGrowthStage: 'Continue monitoring crop growth'
    };

    if (adviceData.fertilizers.length > 0 && adviceData.fertilizers[0].quantityPerAcre) {
      try {
        const perAcre = parseFloat(adviceData.fertilizers[0].quantityPerAcre);
        if (!isNaN(perAcre)) {
          adviceData.fertilizers[0].totalQuantity = (perAcre * landSize).toFixed(1);
        }
      } catch (e) {}
    }

    return success(res, 'Crop advice generated', { ...fallbackResponse, ...adviceData }, 200);
  } catch (err) {
    console.error('Crop advice error:', err);
    return error(res, 'Failed to generate crop advice', [], 500);
  }
}

/**
 * POST /api/services/chat/stream
 * True SSE streaming from Ollama through backend to frontend.
 * Streams tokens progressively as they arrive from Ollama.
 * Body: { message, conversationHistory[], lang, farmerContext }
 */
async function chatStream(req, res) {
  try {
    const { message, conversationHistory = [], lang = 'en', farmerContext = {} } = req.body;

    if (!message || !message.trim()) {
      return error(res, 'Message is required', [], 400);
    }

    const startTime = Date.now();
    console.log(`[Ollama] chatStream: Starting streaming response for message: "${message.substring(0, 50)}..."`);

    // Build conversation history (limit to last MAX_HISTORY_MESSAGES to avoid large prompts on i3/8GB)
    const recentHistory = conversationHistory.slice(-MAX_HISTORY_MESSAGES);

    const messages = [
      {
        role: 'system',
        content: `You are AgriSathi, an expert agricultural advisor for farmers in Andhra Pradesh, India. Keep answers short, simple, and practical. Speak like you're talking to a farmer who may not read well. Use simple language. ${getLangInstruction(lang)} Farmer context: ${JSON.stringify(farmerContext)}`,
      },
      ...recentHistory.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    // Set SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Accel-Buffering': 'no',
    });

    let clientAborted = false;

    req.on('close', () => {
      clientAborted = true;
      console.log(`[Ollama] chatStream: Client disconnected after ${Date.now() - startTime}ms`);
    });

    req.on('aborted', () => {
      clientAborted = true;
      console.log(`[Ollama] chatStream: Request aborted after ${Date.now() - startTime}ms`);
    });

    try {
      // Stream tokens from Ollama progressively to the client
      let fullText = '';
      let chunkCount = 0;

      await ollamaChatStream(messages, {
        temperature: 0.7,
        top_p: 0.9,
        num_predict: 200,
        timeoutMs: 60000,
        onChunk: (chunk) => {
          if (clientAborted) return;
          fullText += chunk;
          chunkCount++;
          try {
            res.write(`data: ${JSON.stringify({ type: 'content', text: chunk, fullText, chunkIndex: chunkCount })}\n\n`);
          } catch (writeErr) {
            // Client likely disconnected
            clientAborted = true;
          }
        },
      });

      if (clientAborted) {
        console.log(`[Ollama] chatStream: Client aborted, ending stream`);
        res.end();
        return;
      }

      const duration = Date.now() - startTime;
      console.log(`[Ollama] chatStream: Complete response in ${duration}ms, ${chunkCount} chunks, ${fullText.length} chars`);

      res.write(`data: ${JSON.stringify({ type: 'done', fullText, duration, source: 'ollama', aiEnhanced: true })}\n\n`);
      res.end();
    } catch (ollamaErr) {
      if (clientAborted) {
        res.end();
        return;
      }
      const duration = Date.now() - startTime;
      console.error(`[Ollama] chatStream: ERROR after ${duration}ms - ${ollamaErr.message}`);
      res.write(`data: ${JSON.stringify({ type: 'error', error: ollamaErr.message, duration, source: 'ollama' })}\n\n`);
      res.end();
    }
  } catch (err) {
    console.error('Chat stream error:', err);
    if (!res.headersSent) {
      return error(res, 'Failed to start chat stream', [], 500);
    }
    res.write(`data: ${JSON.stringify({ type: 'error', error: err.message })}\n\n`);
    res.end();
  }
}

/**
 * GET /api/services/ai-status/:requestId
 * Check status of background AI enhancement for a given requestId.
 * Returns: { status: 'pending'|'ready'|'failed', result?, error?, durationMs?, source: 'ollama'|'fallback' }
 */
async function getAIStatus(req, res) {
  try {
    const { requestId } = req.params;

    if (!requestId) {
      return error(res, 'Request ID is required', [], 400);
    }

    const entry = aiGenerationRegistry.get(requestId);

    if (!entry) {
      return error(res, 'AI generation request not found or expired', [], 404);
    }

    const response = {
      requestId,
      status: entry.status,
      source: 'ollama',
      startedAt: entry.startTime,
      promptChars: entry.promptChars || null,
    };

    if (entry.status === 'ready') {
      response.result = entry.result;
      response.durationMs = entry.durationMs;
      response.tokens = entry.tokens;
      response.tokensPerSec = entry.tokensPerSec;
      response.aiEnhanced = true;
    } else if (entry.status === 'failed') {
      response.error = entry.error;
      response.durationMs = entry.durationMs;
      response.aiEnhanced = false;
    }

    return success(res, 'AI status retrieved', response, 200);
  } catch (err) {
    console.error('AI status error:', err);
    return error(res, 'Failed to get AI status', [], 500);
  }
}

/**
 * GET /api/services/ollama-status
 * Check Ollama server and model availability
 */
async function getOllamaStatus(req, res) {
  try {
    const startTime = Date.now();
    const isHealthy = await checkOllamaHealth();
    const duration = Date.now() - startTime;

    return success(res, 'Ollama status retrieved', {
      ollamaUrl: OLLAMA_URL,
      model: OLLAMA_MODEL,
      available: isHealthy,
      responseTimeMs: duration,
      timeoutMs: OLLAMA_TIMEOUT,
    }, 200);
  } catch (err) {
    console.error('Ollama status error:', err);
    return error(res, 'Failed to get Ollama status', [], 500);
  }
}

module.exports = {
  getServices,
  getCropRecommendation,
  getFertilizer,
  getIrrigation,
  getWeather,
  getMarketPrices,
  getGovernmentSchemes,
  getDiseaseInfo,
  getCropAdvice,
  chatStream,
  getAIStatus,
  getOllamaStatus,
};
