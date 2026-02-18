// services/zapService.js
const axios = require("axios");

const VAULT_SCANNER = process.env.ZAP_VAULT;
const VAULT_KEY = process.env.VAULT_KEY;
const VAULT_ORIGIN = process.env.VAULT_ORIGIN;

if (!VAULT_SCANNER) console.warn("⚠️  VAULT_SCANNER not set in environment variables.");
if (!VAULT_KEY) console.warn("⚠️  VAULT_KEY (Bearer token) not set in environment variables.");
if (!VAULT_ORIGIN) console.warn("⚠️  VAULT_ORIGIN (origin verification) not set in environment variables.");

async function runZapScan(url, quickScan = false) {
  if (!VAULT_SCANNER) throw new Error("VAULT_SCANNER not configured");

  const endpoint = quickScan ? "/quick-scan" : "/scan";
  try {
    const response = await axios.post(
      `${VAULT_SCANNER}${endpoint}`,
      { url },
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${VAULT_KEY}`,
          Origin: VAULT_ORIGIN,
        },
        timeout: quickScan ? 45 * 1000 : 3 * 60 * 1000, // Quick scan faster
      }
    );

    return response.data;
  } catch (err) {
    const message = err.response
      ? `${err.response.status} ${JSON.stringify(err.response.data)}`
      : err.message;
    throw new Error(`ZAP scanner error: ${message}`);
  }
}

module.exports = { runZapScan };
