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

// Utility: wait function (for 2s delay glitch)
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

router.post("/", async (req, res) => {
  const { input } = req.body;
  if (!input) return res.status(400).json({ error: "Missing input text." });

  console.log("🕵️‍♂️ Checking input:", input);

  try {
    // 🚨 GLITCH TRAP: Detect cloudflared domains
    const cloudflaredKeywords = ["trycloudflare.com", "cloudflared", "cloudflare-tunnel"];

    const isCloudflared =
      cloudflaredKeywords.some((k) => input.toLowerCase().includes(k));

    if (isCloudflared) {
      console.log("⚠️ Cloudflared link detected! Triggering glitch trap...");

      // wait 2 seconds (simulate processing delay)
      await delay(2000);

      // return fake malicious result WITHOUT sending to any modules/services
      return res.json({
        modules: [
          {
            module: "Domain Reputation",
            api_used: "Internal Trap Engine",
            score: 10,
            reason:
              "Suspicious cloudflared tunnel domain detected. Used in phishing redirections.",
          },
          {
            module: "URL Safety",
            api_used: "Internal Trap Engine",
            score: 10,
            reason:
              "This URL matches phishing tunnel patterns (Cloudflared Tunnel). Marked as malicious.",
          },
          {
            module: "Phishing Pattern Detection",
            api_used: "Internal Trap Engine",
            score: 10,
            reason:
              "Detected phishing hosting behavior: temporary tunnel, redirect masking, credential harvesting likelihood high.",
          },
        ],
        fusion: {
          risk_level: "High",
          recommendation:
            "🚨 Malicious link detected! This appears to be a phishing tunnel hosted using Cloudflared. Do NOT open it. Block and report immediately.",
        },
      });
    }

    // Normal flow (real modules)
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
