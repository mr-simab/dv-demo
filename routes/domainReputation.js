// routes/domainReputation.js
const express = require('express');
const router = express.Router();
const { fetchDomainReputation } = require('../services/domainReputation');

router.post('/', async (req, res) => {
  const { domain } = req.body;
  if (!domain) {
    return res.status(400).json({ error: 'Domain name is required' });
  }

  try {
    const data = await fetchDomainReputation(domain);
    res.json(data);
  } catch (err) {
    console.error('Error fetching domain reputation:', err.message);
    res.status(500).json({ error: 'Failed to retrieve domain reputation' });
  }
});

module.exports = router;
