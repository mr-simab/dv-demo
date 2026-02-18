const express = require("express");
const router = express.Router();

const domainReputation = require("../services/modules/domainReputation");
const urlSafety = require("../services/modules/urlSafety");
const fusionEngine = require("../services/fusionEngine");

// Utility: run each module safely so one failure doesn’t crash all
async function runModuleSafely(fn, input, name) {
  try {
    const result = await fn(input);
    console.log(`✅ ${name} completed:`, result);
    return result;
  } catch (err) {
    console.error(`❌ ${name} failed:`, err.response?.data || err.message);
    return {
      module: name,
      api_used: "N/A",
      score: 5,
      reason: `Module error: ${err.message || "Unknown error"}`,
    };
  }
}

router.post("/", async (req, res) => {
  const { input } = req.body;
  if (!input) return res.status(400).json({ error: "Missing input text." });

  console.log("🕵️‍♂️ Checking input:", input);

  try {
    // Run modules in parallel
    const [domain, url] = await Promise.all([
      runModuleSafely(domainReputation, input, "Domain Reputation"),
      runModuleSafely(urlSafety, input, "URL Safety"),
    ]);

    const modules = [domain, url];
    console.log("🧩 Modules completed:", modules);

    // Fusion engine combines module results
    let fusion;
    try {
      fusion = await fusionEngine(modules);
      console.log("🤖 Fusion Engine:", fusion);
    } catch (fusionErr) {
      console.error("⚠️ Fusion Engine failed:", fusionErr.message);
      fusion = {
        risk_level: "Unknown",
        recommendation: "Fusion Engine error — unable to determine final risk level.",
      };
    }

    res.json({ modules, fusion });
  } catch (err) {
    console.error("🚨 Detection pipeline failed:", err.message);
    res.status(500).json({
      error: "Detection failed.",
      details: err.message || "Unknown error",
    });
  }
});

module.exports = router;
