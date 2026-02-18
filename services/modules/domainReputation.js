const axios = require("axios");
const { URL } = require("url");

const WHOIS_API_KEY = process.env.WHOISXML_API_KEY;

function extractDomain(input) {
  try {
    const u = new URL(input);
    return u.hostname;
  } catch {
    const match = input.match(/([a-zA-Z0-9-]+\.[a-zA-Z]{2,})/);
    return match ? match[0] : null;
  }
}

async function callWhoisXML(domain) {
  const url = `https://www.whoisxmlapi.com/whoisserver/WhoisService?apiKey=${WHOIS_API_KEY}&domainName=${domain}&outputFormat=JSON`;
  try {
    const { data } = await axios.get(url);
    return data.WhoisRecord || null;
  } catch (error) {
    console.error("WhoisXML error:", error.message);
    throw error;
  }
}

module.exports = async function domainReputation(input) {
  const domain = extractDomain(input);
  if (!domain) {
    return {
      module: "Domain Reputation",
      api_used: "None",
      score: 5,
      reason: "Could not detect a domain from input",
    };
  }

  let whois;
  try {
    whois = await callWhoisXML(domain);
  } catch {
    whois = null;
  }

  let score = 0;
  const reasons = [];

  if (whois && whois.createdDate) {
    const created = new Date(whois.createdDate);
    const ageDays = (Date.now() - created.getTime()) / (1000 * 3600 * 24);
    if (ageDays < 30) {
      score += 6;
      reasons.push("Domain registered recently (suspicious)");
    } else {
      score += 2;
      reasons.push("Domain age looks normal");
    }
  } else {
    reasons.push("No creation date found");
    score += 4;
  }

  if (score > 10) score = 10;

  return {
    module: "Domain Reputation",
    api_used: "WhoisXML",
    score: parseFloat(score.toFixed(2)),
    reason: reasons.join("; "),
  };
};
