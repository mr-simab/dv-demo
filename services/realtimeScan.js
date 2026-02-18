// services/realtimeScan.js
const axios = require("axios");
const { dispatchNikto } = require("./nikscan");

// simple in-memory schedule (for demo)
let intervalMap = new Map();

async function scheduleRealtimeScan(target) {
  const existing = intervalMap.get(target);
  if (existing) {
    clearInterval(existing);
  }

  // Run every 30 min (adjust as needed)
  const interval = setInterval(async () => {
    try {
      console.log(`[Realtime Scan] Triggering scan for ${target}`);
      await dispatchNikto(target, "realtime-scan");
    } catch (err) {
      console.error("Realtime scan failed:", err.message);
    }
  }, 30 * 60 * 1000);

  intervalMap.set(target, interval);
  console.log(`[Realtime Scan] Scheduled for ${target}`);
  return { scheduled: true };
}

module.exports = { scheduleRealtimeScan };
