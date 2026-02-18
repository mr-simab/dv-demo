// services/domainReputation
const axios = require('axios');
require('dotenv').config();

const WHOIS_API_KEY = process.env.WHOISXML_API_KEY;

async function fetchDomainReputation(domain) {
  try {
    const url = `https://www.whoisxmlapi.com/whoisserver/WhoisService?apiKey=${WHOIS_API_KEY}&domainName=${domain}&outputFormat=JSON`;
    const { data } = await axios.get(url);

    if (!data || !data.WhoisRecord) {
      return { error: 'No data found for this domain' };
    }

    const record = data.WhoisRecord;
    const regData = record.registryData || {};
    const readable = {
      domain: record.domainName || domain,
      registrar: regData.registrarName || record.registrarName || 'Unknown',
      creationDate: regData.createdDateNormalized || record.createdDateNormalized || 'N/A',
      updatedDate: regData.updatedDateNormalized || record.updatedDateNormalized || 'N/A',
      expiryDate: regData.expiresDateNormalized || record.expiresDateNormalized || 'N/A',
      domainAge: record.estimatedDomainAge
        ? `${record.estimatedDomainAge} days`
        : 'Not available',
      status: regData.status || 'Unknown',
      nameServers:
        regData.nameServers?.hostNames?.join(', ') ||
        (regData.nameServers?.rawText || 'N/A'),
      dataError: record.dataError || 'None',
      reputationSummary: getReputationSummary(record),
    };

    return readable;
  } catch (err) {
    console.error('Domain_Reputation Error:', err.message);
    throw err;
  }
}

// --- Helper function to interpret reputation ---
function getReputationSummary(record) {
  const dataError = record.dataError || '';
  if (dataError.includes('RESERVED_DOMAIN_NAME')) {
    return 'Reserved Domain (safe, but not for active use).';
  }
  if (record.estimatedDomainAge && record.estimatedDomainAge < 90) {
    return 'Newly registered domain — be cautious.';
  }
  if (record.registryData?.status?.includes('clientDeleteProhibited')) {
    return 'Stable and active domain (no deletion allowed).';
  }
  return 'No major issues detected.';
}

module.exports = { fetchDomainReputation };
