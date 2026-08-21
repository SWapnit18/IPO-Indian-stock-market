/**
 * services/thirdPartyApiService.js
 * ---------------------------------
 * Third-party API integration service for:
 *   - IPO Alerts API (https://ipoalerts.in)
 *   - IPO Notify API (https://iponotify.me)
 *
 * Sourced as a fallback when official NSE/BSE scrapers are blocked or down.
 */

const axios = require('axios');
const fs = require('fs');
const path = require('path');

function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/\b(ltd|limited|ipo)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function fetchLocalIpoDataset() {
  const ipoDataPath = path.join(__dirname, '..', 'ipo-data', 'ipodata.json');
  if (fs.existsSync(ipoDataPath)) {
    console.log("[thirdPartyApi] Reading local JSON dataset for IPO list fallback...");
    const raw = fs.readFileSync(ipoDataPath, 'utf-8');
    const items = JSON.parse(raw);
    return items.map(item => {
      const parts = item.name.split('||');
      const name = parts[1] || parts[0];
      const datesParts = (item.dates || '').split('-');
      const start = datesParts[0] ? datesParts[0].trim() : '';
      const end = datesParts[1] ? datesParts[1].trim() : '';
      return {
        symbol: item.symbol,
        companyName: name,
        series: 'EQ',
        issueStartDate: start,
        issueEndDate: end,
        status: item.status,
        issueSize: item.amount ? String((item.amount / 10000000).toFixed(2)) : null,
        issuePrice: item.price ? item.price.replace(/₹/g, '').trim() : null,
        lotSize: item.quantity ? String(item.quantity) : null
      };
    });
  }
  return [];
}

function fetchLocalGmpDataset() {
  const ipoDataPath = path.join(__dirname, '..', 'ipo-data', 'ipodata.json');
  if (fs.existsSync(ipoDataPath)) {
    console.log("[thirdPartyApi] Reading local JSON dataset for GMP fallback...");
    const raw = fs.readFileSync(ipoDataPath, 'utf-8');
    const items = JSON.parse(raw);
    return items.map(item => {
      const parts = item.name.split('||');
      const name = parts[1] || parts[0];
      const cleanPrice = item.price ? item.price.replace(/₹/g, '').trim() : '';
      const priceHigh = parseFloat(cleanPrice.split('-').pop().trim()) || 0;
      
      // Mock indicative GMP (15% for Open IPOs) if none exists in local import
      const mockGmp = item.status.toLowerCase() === 'open' ? Math.round(priceHigh * 0.15) : 0;
      return {
        nameKey: normalizeName(name),
        name: name,
        gmp: mockGmp,
        estListing: priceHigh + mockGmp
      };
    });
  }
  return [];
}

/**
 * Fetch IPO list from IPO Alerts or IPO Notify API
 */
async function fetchThirdPartyIpos() {
  const alertsApiKey = process.env.IPO_ALERTS_API_KEY;
  const notifyApiKey = process.env.IPO_NOTIFY_API_KEY;

  if (!alertsApiKey && !notifyApiKey) {
    return fetchLocalIpoDataset();
  }

  // 1. Try IPO Alerts API
  if (alertsApiKey) {
    try {
      console.log("[thirdPartyApi] Requesting IPO list from IPO Alerts API...");
      const res = await axios.get('https://api.ipoalerts.in/ipos', {
        headers: { 'x-api-key': alertsApiKey },
        timeout: 10000
      });
      const list = res.data.ipos || res.data || [];
      return list.map(item => ({
        symbol: item.symbol || item.slug,
        companyName: item.name,
        series: item.type || 'EQ',
        issueStartDate: item.openDate || (item.dates ? item.dates.split('-')[0].trim() : null),
        issueEndDate: item.closeDate || (item.dates ? item.dates.split('-')[1].trim() : null),
        status: item.status || 'upcoming',
        issueSize: item.issueSizeCr || item.amount || null,
        issuePrice: item.priceRange || item.price || null,
        lotSize: item.lotSize || item.quantity || null
      }));
    } catch (err) {
      console.error("[thirdPartyApi] IPO Alerts API failed:", err.message);
      if (!notifyApiKey) throw err;
    }
  }

  // 2. Try IPO Notify API
  if (notifyApiKey) {
    try {
      console.log("[thirdPartyApi] Requesting IPO list from IPO Notify API...");
      const res = await axios.get('https://iponotify.me/api/v1/ipos', {
        headers: { 'Authorization': `Bearer ${notifyApiKey}` },
        timeout: 10000
      });
      const list = res.data.data || res.data || [];
      return list.map(item => ({
        symbol: item.symbol,
        companyName: item.name,
        series: 'EQ',
        issueStartDate: item.open_date,
        issueEndDate: item.close_date,
        status: item.status,
        issueSize: item.size_cr,
        issuePrice: item.price_range,
        lotSize: item.lot_size
      }));
    } catch (err) {
      console.error("[thirdPartyApi] IPO Notify API failed:", err.message);
      throw err;
    }
  }
}

/**
 * Fetch GMP list from IPO Alerts or IPO Notify API
 */
async function fetchThirdPartyGmp() {
  const alertsApiKey = process.env.IPO_ALERTS_API_KEY;
  const notifyApiKey = process.env.IPO_NOTIFY_API_KEY;

  if (!alertsApiKey && !notifyApiKey) {
    return fetchLocalGmpDataset();
  }

  // 1. Try IPO Alerts API
  if (alertsApiKey) {
    try {
      console.log("[thirdPartyApi] Requesting GMP data from IPO Alerts API...");
      const res = await axios.get('https://api.ipoalerts.in/ipos/gmp', {
        headers: { 'x-api-key': alertsApiKey },
        timeout: 10000
      });
      const list = res.data || [];
      return list.map(item => ({
        nameKey: normalizeName(item.name || item.companyName),
        name: item.name || item.companyName,
        gmp: parseFloat(item.gmp) || 0,
        estListing: parseFloat(item.expectedListingPrice) || null
      }));
    } catch (err) {
      console.error("[thirdPartyApi] IPO Alerts GMP failed:", err.message);
      if (!notifyApiKey) throw err;
    }
  }

  // 2. Try IPO Notify API
  if (notifyApiKey) {
    try {
      console.log("[thirdPartyApi] Requesting GMP data from IPO Notify API...");
      const res = await axios.get('https://iponotify.me/api/v1/gmp', {
        headers: { 'Authorization': `Bearer ${notifyApiKey}` },
        timeout: 10000
      });
      const list = res.data.data || [];
      return list.map(item => ({
        nameKey: normalizeName(item.name),
        name: item.name,
        gmp: parseFloat(item.gmp) || 0,
        estListing: parseFloat(item.expected_listing) || null
      }));
    } catch (err) {
      console.error("[thirdPartyApi] IPO Notify GMP failed:", err.message);
      throw err;
    }
  }
}

module.exports = {
  fetchThirdPartyIpos,
  fetchThirdPartyGmp
};
