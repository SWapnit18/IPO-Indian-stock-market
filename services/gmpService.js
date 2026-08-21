/**
 * services/gmpService.js
 * -----------------------
 * GMP (Grey Market Premium) is NOT published by NSE/BSE/Upstox — it's
 * unofficial, informal data. The only way to get it "live" is to read it
 * from one of the public trackers (InvestorGain, IPO Central, Chittorgarh,
 * IPO Watch, etc.) since none of them offer a stable public API.
 *
 * This scrapes investorgain.com's live GMP table with cheerio.
 *
 * IMPORTANT: This is HTML scraping, not an API contract — it WILL break
 * if the site redesigns its table. That's why ipoAggregator.js treats a
 * scrape failure as non-fatal: official NSE data still loads, GMP fields
 * are just omitted/blank until the next successful scrape. Check the
 * source site's terms of use before relying on this in a public product;
 * consider swapping in a licensed data provider for anything commercial.
 */

const axios = require('axios');
const cheerio = require('cheerio');

const GMP_SOURCE_URL =
  process.env.GMP_SOURCE_URL || 'https://www.investorgain.com/report/live-ipo-gmp/331/ipo/';

function normalizeName(name) {
  return name
    .toLowerCase()
    .replace(/\b(ltd|limited|ipo)\b/g, '')
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

function parseNumber(text) {
  const n = parseFloat(String(text).replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : null;
}

/**
 * Returns: [{ nameKey, name, gmp, gmpPercent, estListing }]
 */
async function fetchGmpTable() {
  const res = await axios.get(GMP_SOURCE_URL, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
        '(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36'
    },
    timeout: 10000
  });

  const $ = cheerio.load(res.data);
  const rows = [];

  // The live GMP table on investorgain.com is the first data table with a
  // header row containing "GMP". We stay defensive: match by header text
  // instead of hardcoded column indexes so small layout tweaks don't break
  // parsing outright.
  $('table').each((_, table) => {
    const headers = $(table)
      .find('tr')
      .first()
      .find('th, td')
      .map((__, el) => $(el).text().trim().toLowerCase())
      .get();

    const nameIdx = headers.findIndex((h) => h.includes('ipo'));
    const gmpIdx = headers.findIndex((h) => h.includes('gmp'));
    const estIdx = headers.findIndex((h) => h.includes('est') || h.includes('listing'));

    if (nameIdx === -1 || gmpIdx === -1) return; // not the GMP table

    $(table)
      .find('tr')
      .slice(1)
      .each((__, tr) => {
        const cells = $(tr).find('td');
        if (!cells.length) return;
        const name = $(cells[nameIdx]).text().trim();
        if (!name) return;

        const gmp = parseNumber($(cells[gmpIdx]).text());
        const estListing = estIdx > -1 ? parseNumber($(cells[estIdx]).text()) : null;

        rows.push({
          nameKey: normalizeName(name),
          name,
          gmp,
          estListing
        });
      });
  });

  return rows;
}

module.exports = { fetchGmpTable, normalizeName };
