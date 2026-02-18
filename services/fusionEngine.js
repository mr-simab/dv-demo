// services/fusionEngine.js
const axios = require("axios");

module.exports = async function fusionEngine(modules) {
  const prompt = buildPrompt(modules);

  try {
    const res = await axios.post(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        model: "mistralai/mistral-7b-instruct:free",
        messages: [
          { role: "system", content: "You are a cybersecurity analysis engine that gives JSON verdicts only." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
        max_tokens: 250,
      },
      {
        headers: {
          Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
          "Content-Type": "application/json",
          "X-Title": "PhishScope Detection Engine",
        },
      }
    );

    const reply = res.data?.choices?.[0]?.message?.content?.trim();
    console.log("🧠 Fusion raw reply:", reply);

    // Try to extract and parse JSON safely
    const jsonMatch = reply && reply.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.risk_level && parsed.recommendation) return parsed;
      } catch (err) {
        console.warn("⚠️ JSON parse failed:", err.message);
      }
    }

    return {
      risk_level: "Unknown",
      recommendation: "Fusion Engine returned invalid or incomplete JSON.",
    };
  } catch (error) {
    console.error("❌ Fusion Engine Error:", error.response?.data || error.message);
    return {
      risk_level: "Unknown",
      recommendation: "Fusion Engine failed or invalid key. Check key and model.",
    };
  }
};

function buildPrompt(modules) {
  const lines = modules.map(
    (m) => `- ${m.module}: ${m.score}/10 — "${m.reason}"`
  );

  return `
Analyze the following module results (0–10 risk scores):

${lines.join("\n")}

Now, synthesize a final cybersecurity verdict.

Return ONLY strict JSON in this exact format:

{
  "risk_level": "Low" | "Medium" | "High",
  "recommendation": "One short actionable sentence advising the user what to do next."
}
`;
}
