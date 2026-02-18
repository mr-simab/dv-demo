// services/realtimeThreat.js
const axios = require("axios");

const ZAP_VAULT_URL = process.env.ZAP_VAULT;
const VAULT_KEY = process.env.VAULT_KEY;
const VAULT_ORIGIN = process.env.VAULT_ORIGIN;

if (!ZAP_VAULT_URL) {
  console.warn("⚠️  ZAP_VAULT_URL not set in environment variables.");
}
if (!VAULT_KEY) {
  console.warn("⚠️  VAULT_KEY (Bearer token) not set in environment variables.");
}
if (!VAULT_ORIGIN) {
  console.warn("⚠️  VAULT_ORIGIN (origin verification) not set in environment variables.");
}


async function registerSite(url) {
  const res = await axios.post(
    `${ZAP_VAULT_URL}/schedule`,
    { url },
    {
      headers: {
        Authorization: `Bearer ${VAULT_KEY}`,
        "Origin": VAULT_ORIGIN,
        "Content-Type": "application/json",
      },
    }
  );
  return res.data;
}

async function getStatus() {
  const res = await axios.get(`${ZAP_VAULT_URL}/status`, {
    headers: { Authorization: `Bearer ${VAULT_KEY}` },
  });
  return res.data;
}

module.exports = { registerSite, getStatus };
