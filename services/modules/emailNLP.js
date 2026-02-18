// services/modules/emailNLP.js
const axios = require("axios");

async function callHuggingFaceNLP(text) {
  // Stub: call sentiment / classification model
  // You might use a custom phishing classifier
  return {
    phishingProbability: 0.7, // 0.0 to 1.0
    suspiciousKeywords: ["urgent", "click", "password"],
  };
}

module.exports = async function emailNLP(input) {
  let nlp;
  try {
    nlp = await callHuggingFaceNLP(input);
  } catch {
    nlp = null;
  }

  if (!nlp) {
    return {
      module: "Email NLP",
      api_used: "None",
      score: 5,
      reason: "NLP service unavailable",
    };
  }

  const { phishingProbability, suspiciousKeywords } = nlp;
  // Transform probability (0–1) onto 0–10 scale
  const score = phishingProbability * 10;
  const reason = `Keywords: ${suspiciousKeywords.join(", ")}`;

  return {
    module: "Email NLP",
    api_used: "HuggingFace",
    score: parseFloat(score.toFixed(2)),
    reason,
  };
};
