const axios = require("axios");

const GOOGLE_API_KEY = process.env.GOOGLE_SAFE_BROWSING_API_KEY;

async function callGoogleSafeBrowsing(url) {
  const apiUrl = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${GOOGLE_API_KEY}`;
  const body = {
    client: { clientId: "securevault", clientVersion: "1.0" },
    threatInfo: {
      threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
      platformTypes: ["ANY_PLATFORM"],
      threatEntryTypes: ["URL"],
      threatEntries: [{ url }],
    },
  };

  try {
    const { data } = await axios.post(apiUrl, body);
    if (data?.matches?.length > 0) {
      return {
        flagged: true,
        threatType: data.matches[0].threatType,
      };
    }
    return { flagged: false, threatType: null };
  } catch (error) {
    console.error("Safe Browsing error:", error.message);
    throw error;
  }
}

module.exports = async function urlSafety(input) {
  const match = input.match(/https?:\/\/[^\s]+/);
  if (!match) {
    return {
      module: "URL Safety",
      api_used: "None",
      score: 5,
      reason: "No URL found in input",
    };
  }

  const url = match[0];
  let gs;
  try {
    gs = await callGoogleSafeBrowsing(url);
  } catch {
    gs = null;
  }

  let score = 0;
  const reasons = [];

  if (gs?.flagged) {
    score += 8;
    reasons.push(`Google Safe Browsing flagged (${gs.threatType})`);
  } else {
    score += 2;
    reasons.push("No flags found");
  }

  if (score > 10) score = 10;

  return {
    module: "URL Safety",
    api_used: "Google Safe Browsing",
    score: parseFloat(score.toFixed(2)),
    reason: reasons.join("; "),
  };
};
