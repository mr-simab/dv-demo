// routes/zapScan.js
const express = require("express");
const { runZapScan } = require("../services/zapService");

const router = express.Router();

router.post("/", async (req, res) => {
  try {
    const { url, confirm, quickScan } = req.body;

    if (!url) return res.status(400).json({ error: "Missing url" });
    if (!confirm)
      return res
        .status(400)
        .json({ error: "You must confirm you own the site or have permission to scan" });

    try {
      new URL(url);
    } catch {
      return res.status(400).json({ error: "Invalid URL" });
    }

    console.log(`🕵️ Running ${quickScan ? "Quick (Passive)" : "Full"} ZAP scan for: ${url}`);

    const result = await runZapScan(url, quickScan);

    res.json({
      ok: true,
      from: "zap",
      scannedAt: new Date().toISOString(),
      result,
    });
  } catch (err) {
    console.error("❌ zapScan error:", err.message);
    res.status(500).json({
      error: "Scan failed",
      detail: err.message,
    });
  }
});

module.exports = router;
