// services/modules/threatIntel.js
const axios = require("axios");

async function callAlienVaultOTX(domain) {
  // Stub: query AlienVault OTX API
  return {
    inPulse: true,
    pulseCount: 2,
  };
}

module.exports = async function threatIntel(input) {
  // Try to extract domain like before
  let domain = null;
  try {
    domain = new URL(input).hostname;
  } catch {
    const match = input.match(/@([a-zA-Z0-9.\-]+)/);
    domain = match ? match[1] : null;
  }

  if (!domain) {
    return {
      module: "Threat Intelligence",
      api_used: "None",
      score: 5,
      reason: "No domain inferred",
    };
  }

  let intel;
  try {
    intel = await callAlienVaultOTX(domain);
  } catch {
    intel = null;
  }

  if (!intel) {
    return {
      module: "Threat Intelligence",
      api_used: "AlienVault OTX",
      score: 5,
      reason: "No threat feed data",
    };
  }

  let score = 0;
  const reasons = [];

  if (intel.inPulse) {
    score += 7;
    reasons.push("Domain in OTX pulse");
  }
  // Add small extra based on pulses count
  if (intel.pulseCount) {
    score += Math.min(intel.pulseCount * 1, 3); // max +3
    reasons.push(`${intel.pulseCount} pulses`);
  }

  if (score > 10) score = 10;

  return {
    module: "Threat Intelligence",
    api_used: "AlienVault OTX",
    score: parseFloat(score.toFixed(2)),
    reason: reasons.join("; "),
  };
};
