/**
 * services/ipoAggregator.js
 * --------------------------
 * The core of the "fully automatic" pipeline:
 *   1. Fetch official IPO data from NSE (dates, price band, lot size)
 *   2. Fetch GMP data from a public tracker
 *   3. Merge them by company name
 *   4. Write the merged result to a local JSON cache with a timestamp
 *
 * server.js NEVER talks to NSE/GMP sources directly — it only reads the
 * cache file. That means:
 *   - API responses are instant (no waiting on scraping mid-request)
 *   - If a source is temporarily down, the site keeps serving the last
 *     good data instead of erroring out
 *   - scheduler.js is the only thing that calls refreshIpoData()
 */

const fs = require('fs');
const path = require('path');
const { fetchNseIpoList } = require('./nseService');
const { fetchGmpTable, normalizeName } = require('./gmpService');
const { fetchThirdPartyIpos, fetchThirdPartyGmp } = require('./thirdPartyApiService');

const CACHE_PATH = path.join(__dirname, '..', 'data', 'ipo-cache.json');
const HISTORY_PATH = path.join(__dirname, '..', 'data', 'gmp-history.json');

let lastRefreshError = null;

function appendGmpHistory(merged, timestamp) {
  let history = {};
  try {
    history = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf-8'));
  } catch {
    history = {};
  }

  merged.forEach((ipo) => {
    if (ipo.gmp === null || ipo.gmp === undefined) return;
    if (!history[ipo.id]) history[ipo.id] = [];
    const day = timestamp.slice(0, 10);
    // one entry per day per IPO — overwrite same-day entry so re-runs
    // within a day don't spam duplicate points
    const existingIdx = history[ipo.id].findIndex((h) => h.date === day);
    const point = { date: day, value: ipo.gmp };
    if (existingIdx > -1) history[ipo.id][existingIdx] = point;
    else history[ipo.id].push(point);
  });

  fs.mkdirSync(path.dirname(HISTORY_PATH), { recursive: true });
  fs.writeFileSync(HISTORY_PATH, JSON.stringify(history, null, 2));
  return history;
}

function readGmpHistory(id) {
  try {
    const history = JSON.parse(fs.readFileSync(HISTORY_PATH, 'utf-8'));
    return history[id] || [];
  } catch {
    return [];
  }
}

function readCache() {
  try {
    return JSON.parse(fs.readFileSync(CACHE_PATH, 'utf-8'));
  } catch {
    return { data: [], lastUpdated: null, source: 'none' };
  }
}

function writeCache(payload) {
  fs.mkdirSync(path.dirname(CACHE_PATH), { recursive: true });
  fs.writeFileSync(CACHE_PATH, JSON.stringify(payload, null, 2));
}

function mapNseStatus(row) {
  const start = row.issueStartDate ? new Date(row.issueStartDate) : null;
  const end = row.issueEndDate ? new Date(row.issueEndDate) : null;
  const now = new Date();
  if (start && now < start) return 'upcoming';
  if (start && end && now >= start && now <= end) return 'open';
  if (end && now > end) return 'closed';
  return row.status ? String(row.status).toLowerCase() : 'unknown';
}

/**
 * Does one full fetch-merge-cache cycle. Safe to call repeatedly —
 * this is what scheduler.js calls on a timer.
 */
async function refreshIpoData() {
  let nseRows = [];
  let gmpRows = [];
  const errors = [];

  try {
    nseRows = await fetchNseIpoList();
  } catch (err) {
    errors.push(`NSE fetch failed: ${err.message}`);
    try {
      nseRows = await fetchThirdPartyIpos();
    } catch (fallbackErr) {
      errors.push(`Third-party IPO fallback failed: ${fallbackErr.message}`);
    }
  }

  try {
    gmpRows = await fetchGmpTable();
  } catch (err) {
    errors.push(`GMP fetch failed: ${err.message}`);
    try {
      gmpRows = await fetchThirdPartyGmp();
    } catch (fallbackErr) {
      errors.push(`Third-party GMP fallback failed: ${fallbackErr.message}`);
    }
  }

  // If BOTH sources failed, don't overwrite a good cache with an empty one.
  if (nseRows.length === 0 && gmpRows.length === 0) {
    lastRefreshError = errors.join(' | ') || 'Unknown refresh failure';
    console.error(`[ipoAggregator] Refresh failed, keeping old cache: ${lastRefreshError}`);
    return readCache();
  }

  const gmpByKey = new Map(gmpRows.map((r) => [r.nameKey, r]));

  const merged = nseRows.map((row) => {
    const companyName = row.companyName || row.symbol || 'Unknown';
    const key = normalizeName(companyName);
    const gmp = gmpByKey.get(key);
    const priceHigh = row.issuePrice ? Number(String(row.issuePrice).split('-').pop()) : null;

    return {
      id: (row.symbol || companyName).toLowerCase().replace(/[^a-z0-9]/g, '-'),
      name: companyName,
      symbol: row.symbol || null,
      status: mapNseStatus(row),
      priceRange: row.issuePrice || null,
      lotSize: row.lotSize || null,
      issueSizeCr: row.issueSize || null,
      openDate: row.issueStartDate || null,
      closeDate: row.issueEndDate || null,
      series: row.series || null,
      gmp: gmp ? gmp.gmp : null,
      estListingPrice: gmp ? gmp.estListing : null,
      gmpPercent:
        gmp && gmp.gmp && priceHigh ? Number(((gmp.gmp / priceHigh) * 100).toFixed(1)) : null,
      gmpSource: gmp ? 'investorgain.com (unofficial)' : null
    };
  });

  lastRefreshError = errors.length ? errors.join(' | ') : null;

  const payload = {
    data: merged,
    lastUpdated: new Date().toISOString(),
    source: 'nse.india + investorgain (live scrape)',
    warnings: errors
  };

  writeCache(payload);
  appendGmpHistory(merged, payload.lastUpdated);
  console.log(
    `[ipoAggregator] Refreshed ${merged.length} IPOs at ${payload.lastUpdated}` +
      (errors.length ? ` (with warnings: ${errors.join(', ')})` : '')
  );
  return payload;
}

function getStatus() {
  const cache = readCache();
  return {
    lastUpdated: cache.lastUpdated,
    ipoCount: cache.data.length,
    source: cache.source,
    lastRefreshError,
    warnings: cache.warnings || []
  };
}

module.exports = { refreshIpoData, readCache, getStatus, readGmpHistory };
