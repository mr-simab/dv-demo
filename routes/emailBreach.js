
// routes/emailBreach.js
const express = require("express");
const router = express.Router();
const { checkEmailBreach } = require("../services/emailBreach");

router.post("/", async (req, res) => {
  try {
    const { email } = req.body || {};
    if (!email)
      return res
        .status(400)
        .json({ error: true, message: "Email is required" });

    const result = await checkEmailBreach(email);
    return res.status(200).json(result);
  } catch (err) {
    console.error("Email breach route error:", err.message);
    return res
      .status(502)
      .json({ error: true, message: "Failed to process email breach check" });
  }
});

module.exports = router;
