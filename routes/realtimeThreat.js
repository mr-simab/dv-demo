// routes/realtimeThreat.js
const express = require("express");
const router = express.Router();
const { registerSite, getStatus } = require("../services/realtimeThreat");

router.post("/register", async (req, res) => {
  try {
    const result = await registerSite(req.body.url);
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/status", async (req, res) => {
  try {
    const result = await getStatus();
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

