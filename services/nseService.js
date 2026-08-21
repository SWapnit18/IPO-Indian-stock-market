/**
 * services/nseService.js
 * ----------------------
 * Pulls REAL, official IPO data (dates, price band, lot size, issue size)
 * from NSE India's public JSON endpoints — the same data that powers
 * nseindia.com's "Market Data > IPO" page.
 *
 * NSE blocks plain axios requests without a browser-like session, so this
 * does the same two-step handshake a browser does:
 *   1. GET the homepage to receive session cookies
 *   2. Reuse those cookies + browser-like headers on the API call
 *
 * NOTE: NSE occasionally changes response shape / adds bot-detection.
 * If this starts returning empty arrays or 401/403s, the scraper falls
 * back to cached data automatically (see ipoAggregator.js) rather than
 * breaking the app.
 */

const axios = require('axios');

const BASE = 'https://www.nseindia.com';

const BROWSER_HEADERS = {
  'User-Agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
    '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
  'Accept': 'application/json, text/plain, */*',
  'Accept-Language': 'en-US,en;q=0.9',
  'Referer': 'https://www.nseindia.com/market-data/all-upcoming-issues-ipo',
  'X-Requested-With': 'XMLHttpRequest'
};

async function getSessionCookies() {
  const res = await axios.get(BASE, {
    headers: { 'User-Agent': BROWSER_HEADERS['User-Agent'] },
    timeout: 10000
  });
  const setCookie = res.headers['set-cookie'] || [];
  return setCookie.map((c) => c.split(';')[0]).join('; ');
}

/**
 * Returns raw NSE IPO rows (both currently-open and upcoming issues).
 * Each row roughly looks like:
 * {
 *   symbol, companyName, series, issueStartDate, issueEndDate,
 *   status, issueSize, issuePrice, lotSize, ...
 * }
 */
async function fetchNseIpoList() {
  const cookie = await getSessionCookies();

  const res = await axios.get(`${BASE}/api/all-upcoming-issues?category=ipo`, {
    headers: { ...BROWSER_HEADERS, Cookie: cookie },
    timeout: 10000
  });

  if (!Array.isArray(res.data)) {
    throw new Error('Unexpected NSE response shape');
  }
  return res.data;
}

module.exports = { fetchNseIpoList };
