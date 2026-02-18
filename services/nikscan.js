// services/nikscan.js
const axios = require("axios");

const GITHUB_OWNER = process.env.GITHUB_OWNER;
const GITHUB_REPO = process.env.GITHUB_REPO;
const WORKFLOW_FILE = process.env.WORKFLOW_FILE || "nikto-scan.yml";
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const CALLBACK_URL = process.env.NIKTO_CALLBACK_URL || "";

async function dispatchNikto(target, scanType = "full-scan") {
  const url = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`;

  // Quick scan flag (Nikto supports tuning)
  const payload = {
    ref: "main",
    inputs: {
      target,
      callback_url: CALLBACK_URL,
      mode: scanType,
    },
  };

  await axios.post(url, payload, {
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: "application/vnd.github.v3+json",
      "User-Agent": "securevault-nikto-dispatcher",
    },
  });

  return { message: `dispatched_${scanType}` };
}

module.exports = { dispatchNikto };
