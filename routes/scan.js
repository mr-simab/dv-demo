// routes/scan.js
const express = require("express");
const { dispatchNikto } = require("../services/nikscan");
const { scheduleRealtimeScan } = require("../services/realtimeScan");

const router = express.Router();

// === Trigger scan ===
router.post("/", async (req, res) => {
  const { url, quickScan, realtimeScan } = req.body;

  if (!url) return res.status(400).json({ error: "missing target URL" });

  try {
    // realtime-scan (background)
    if (realtimeScan) {
      await scheduleRealtimeScan(url);
      return res.json({ status: "realtime_scheduled" });
    }

    // Normal / quick scan
    const scanType = quickScan ? "quick-scan" : "full-scan";
    const result = await dispatchNikto(url, scanType);
    res.json({ status: "scan_dispatched", type: scanType, result });
  } catch (err) {
    console.error("Scan dispatch error:", err);
    res.status(500).json({ error: "failed_to_dispatch", detail: err.message });
  }
});

// === Callback from GitHub workflow ===
router.post(
  "/result",
  express.text({ type: "*/*" }),
  async (req, res) => {
    const token = req.headers["x-scan-token"];
    const expected = process.env.SCAN_CALLBACK_TOKEN;
    if (!token || token !== expected) {
      console.warn("invalid callback token");
      return res.status(403).send("forbidden");
    }

    // Nikto output text -> attempt to parse JSON (if possible)
    const rawOutput = req.body;
    console.log(`📩 Nikto result received: ${rawOutput.length} bytes`);

    let parsed = null;
    try {
      parsed = JSON.parse(rawOutput);
    } catch {
      parsed = { text: rawOutput };
    }

    // For demo, just log to console — later you can save to DB
    console.log("Parsed Nikto output snippet:", parsed.text?.slice(0, 300));

    res.json({ status: "received", length: rawOutput.length });
  }
);

module.exports = router;
