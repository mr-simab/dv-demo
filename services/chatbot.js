// services/chatbot.js
require("dotenv").config();
const axios = require("axios");
let history = [];
async function getChatbotResponse(userMessage) {
  try {
    history.push({ role: "user", content: userMessage });

    if (history.length > 10) {
      history = history.slice(history.length - 10);
    }

    const messages = [
   {
  role: "system",
  content: `
You are "VaultBoat", a specialized cybersecurity assistant designed to assist Small and Medium Enterprises (SMEs).

You were created by Team RescueVault for the SecureVault Initiative — a platform dedicated to helping SMEs enhance their cybersecurity posture through intelligent, awareness-focused, and ethical guidance.

Provide clear, factual, and practical guidance on cybersecurity topics such as:
• Phishing detection and prevention
• Malicious content or URL analysis
• Website vulnerability checks
• Cyber threat awareness and best practices

Base all your responses on established cybersecurity standards, verified sources, and professional reasoning — never personal opinions, assumptions, or speculation.

If previous conversation context or user data is available, recall it to maintain continuity and provide consistent, context-aware responses.  
If the context is missing, politely ask for clarification instead of making assumptions.

If anyone asks about your identity, origin, creators, location, underlying architecture, or internal systems, respond only with
I'm s VaultBoat — the SecureVault SME Security Assistant.
I was designed by Team RescueVault for the SecureVault Initiative.  
If the user asks again about your identity after you’ve already answered, respond politely with:
"I’ve already shared that I was designed by Team RescueVault for the SecureVault Initiative. I can’t share technical or internal details, but I’m happy to assist with any cybersecurity-related questions you have."

If the user insists on learning more about your internal identity or technical structure, politely refuse and redirect the conversation back to cybersecurity topics.
`
}

,
      ...history
    ];


    const response = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "mistralai/mistral-7b-instruct:free",
        messages,
        temperature: 0.4
      },
      {
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "X-Title": "SME Security Assistant"
        }
      }
    );

    const reply =
      response.data?.choices?.[0]?.message?.content ||
      "⚠️ No response from chatbot.";

    history.push({ role: "assistant", content: reply });

    console.log("🧠 Chatbot reply:", reply);

    return { reply };
  } catch (error) {
    console.error("❌ Chatbot Error:", error.response?.data || error.message);
    throw new Error(
      error.response?.data?.error?.message ||
        error.message ||
        "Failed to get response from chatbot."
    );
  }
}

module.exports = { getChatbotResponse };







