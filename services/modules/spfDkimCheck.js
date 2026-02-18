// services/modules/spfDkimCheck.js
const axios = require("axios");
const { URL } = require("url");

// Helper: if input is an email with “From:” header or contains “@domain”
function extractDomainFromEmail(input) {
  const emailMatch = input.match(/@([a-zA-Z0-9.\-]+)/);
  if (emailMatch) {
    return emailMatch[1];
  }
  return null;
}

async function callMailCheck(domain) {
  // Stub: call MailCheck API via RapidAPI or similar
  return {
    spf: "v=spf1 include:_spf.google.com ~all", // or null
    dkim: true,
  };
}

module.exports = async function spfDkimCheck(input) {
  // First try to extract domain from URL or email
  let domain = null;
  try {
    const u = new URL(input);
    domain = u.hostname;
  } catch (e) {
    domain = extractDomainFromEmail(input);
  }

  if (!domain) {
    return {
      module: "SPF/DKIM",
      api_used: "None",
      score: 5,
      reason: "Could not deduce domain",
    };
  }

  let check;
  try {
    check = await callMailCheck(domain);
  } catch {
    check = null;
  }

  if (!check) {
    return {
      module: "SPF/DKIM",
      api_used: "MailCheck",
      score: 5,
      reason: "Could not fetch SPF/DKIM",
    };
  }

  let score = 0;
  const reasons = [];

  if (check.spf && check.spf.includes("v=spf1")) {
    score += 5;
  } else {
    reasons.push("SPF missing or invalid");
  }
  if (check.dkim) {
    score += 5;
  } else {
    reasons.push("DKIM invalid or missing");
  }

  if (score > 10) score = 10;

  const reasonText = reasons.length ? reasons.join("; ") : "SPF and DKIM appear valid";

  return {
    module: "SPF/DKIM",
    api_used: "MailCheck",
    score: parseFloat(score.toFixed(2)),
    reason: reasonText,
  };
};
