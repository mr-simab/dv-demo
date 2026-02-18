// routes/chatbotR.js
const express = require("express");
const router = express.Router();
const { getChatbotResponse } = require("../services/chatbot");

router.post("/", async (req, res) => {
  try {
    const userMessage = req.body.message;
    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const data = await getChatbotResponse(userMessage);
    res.json({ reply: data.reply });
  } catch (error) {
    console.error("❌ Chatbot route error:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
