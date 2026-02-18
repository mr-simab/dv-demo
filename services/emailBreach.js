// services/emailBreach.js
const axios = require("axios");
const qs = require("querystring");

async function checkEmailBreach(email) {
  const apiKey = process.env.LEAK_LOOKUP_KEY;
  if (!apiKey)
    throw new Error("KEY missing in environment variables");

  try {
    const body = qs.stringify({
      key: apiKey,
      type: "email_address",
      query: email,
    });

    const response = await axios.post("https://leak-lookup.com/api/search", body, {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      timeout: 10000, // 10s safety timeout
    });

    const data = response.data;
    if (!data) throw new Error("Empty response from Leak-Lookup API");

    // Handle API errors
if (data?.error === "true") {
  const msg = data?.message || "Lookup failed";
  if (/RATE LIMIT|REQUEST LIMIT|LIMIT/i.test(msg)) {
    return {
      error: true,
      message: "⚠️ Please try again later.",
    };
  }
  return { error: true, message: msg, status: 400 };
}


    // Normalize breach data
    const breaches = [];
    if (data?.message && typeof data.message === "object") {
      for (const [site, records] of Object.entries(data.message)) {
        if (!Array.isArray(records) || records.length === 0) continue;

        const first = records[0];
        breaches.push({
          name: site || "Unknown",
          date:
            first?.breach_date ||
            first?.date ||
            first?.created_at ||
            "Unknown",
          description:
            first?.description ||
            first?.breach_description ||
            "No description available",
          records: records.length,
        });
      }
    }

    return {
      error: false,
      found: breaches.length > 0,
      breaches,
    };
  } catch (err) {
    console.error("Email breach service error:", err.message);
    return {
      error: true,
      message: "Upstream API error or invalid response",
    };
  }
}

module.exports = { checkEmailBreach };
