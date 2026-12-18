/**
 * Farm Context Service - Session-based farming context store
 * 
 * Stores the current farming context per authenticated farmer in memory.
 * Context is cleared on logout or when the farmer submits new details.
 * Not persisted to the database - purely session-based.
 */

// In-memory session store keyed by farmerId
// Key: farmerId (string), Value: { context, updatedAt }
const farmContextStore = new Map();

const CONTEXT_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

/**
 * Set or update the farming context for an authenticated farmer.
 */
function setFarmContext(farmerId, context) {
  farmContextStore.set(farmerId, {
    context,
    updatedAt: Date.now(),
  });
  return context;
}

/**
 * Get the current farming context for an authenticated farmer.
 * Returns null if no context exists or if it has expired.
 */
function getFarmContext(farmerId) {
  const record = farmContextStore.get(farmerId);
  if (!record) {
    return null;
  }

  // Check if context has expired
  if (Date.now() - record.updatedAt > CONTEXT_TTL_MS) {
    farmContextStore.delete(farmerId);
    return null;
  }

  return record.context;
}

/**
 * Clear the farming context for an authenticated farmer (on logout).
 */
function clearFarmContext(farmerId) {
  farmContextStore.delete(farmerId);
}

/**
 * Check if a farmer has an active farming context.
 */
function hasFarmContext(farmerId) {
  return getFarmContext(farmerId) !== null;
}

/**
 * Get all active context keys (for debugging/monitoring).
 */
function getAllContexts() {
  const result = {};
  for (const [farmerId, record] of farmContextStore.entries()) {
    result[farmerId] = record.context;
  }
  return result;
}

module.exports = {
  setFarmContext,
  getFarmContext,
  clearFarmContext,
  hasFarmContext,
  getAllContexts,
};
