/**
 * backend/services/webScraper.js
 * ------------------------------
 * Scrapes IPO data from:
 *   - Chittorgarh (https://www.chittorgarh.com/ipo/ipo_dashboard.asp)
 *   - Screener.in (https://www.screener.in/company/{symbol}/)
 *   - Moneycontrol (https://www.moneycontrol.com/news/business/ipo/)
 * 
 * Includes robust try-catch handling for network blocks (403/CAPTCHA).
 */

const axios = require('axios');
const cheerio = require('cheerio');

// Desktop user agent to bypass simple bot blockers
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const requestConfig = {
  headers: {
    'User-Agent': USER_AGENT,
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
    'Accept-Language': 'en-US,en;q=0.5',
    'Connection': 'keep-alive'
  },
  timeout: 8000
};

/**
 * Scrapes Chittorgarh for live IPO listings and GMP info
 */
async function scrapeChittorgarhIpos() {
  console.log("[scraper] Attempting to scrape Chittorgarh.com...");
  try {
    const response = await axios.get('https://www.chittorgarh.com/ipo/ipo_dashboard.asp', requestConfig);
    const $ = cheerio.load(response.data);
    const ipos = [];

    // Find the mainboard IPO table. Chittorgarh tables typically have class 'table-striped'
    $('table.table-striped tbody tr').each((i, row) => {
      const cols = $(row).find('td');
      if (cols.length >= 6) {
        const nameText = $(cols[0]).text().trim();
        const datesText = $(cols[1]).text().trim();
        const priceBand = $(cols[2]).text().trim();
        const issueSize = $(cols[3]).text().trim();
        const lotSize = $(cols[4]).text().trim();
        const gmpText = $(cols[5]).text().trim(); // GMP column if present in table
        
        if (nameText && !nameText.toLowerCase().includes('sme')) {
          ipos.push({
            name: nameText,
            dates: datesText,
            priceRange: priceBand,
            issueSizeCr: parseFloat(issueSize.replace(/[^0-9.]/g, '')) || 0,
            lotSize: parseInt(lotSize.replace(/[^0-9]/g, '')) || 1,
            gmp: parseFloat(gmpText.replace(/[^0-9.-]/g, '')) || 0
          });
        }
      }
    });

    console.log(`[scraper] Successfully scraped ${ipos.length} IPOs from Chittorgarh.`);
    return ipos;
  } catch (err) {
    console.warn(`[scraper] Chittorgarh scraping blocked/failed (status: ${err.response ? err.response.status : 'network error'}). Using fallback.`);
    throw new Error('Chittorgarh scrape failed');
  }
}

/**
 * Scrapes Screener.in for financial ratios of a listed symbol
 */
async function scrapeScreenerFinancials(symbol) {
  if (!symbol) return null;
  console.log(`[scraper] Attempting to scrape Screener.in for symbol: ${symbol}...`);
  try {
    const url = `https://www.screener.in/company/${symbol.toUpperCase()}/`;
    const response = await axios.get(url, requestConfig);
    const $ = cheerio.load(response.data);

    // Screener ratios are inside #top-ratios list items
    const ratios = {};
    $('#top-ratios li').each((i, li) => {
      const name = $(li).find('.name').text().trim().toLowerCase();
      const val = $(li).find('.value').text().trim();
      
      if (name.includes('stock p/e')) ratios.pe = parseFloat(val) || null;
      if (name.includes('book value')) ratios.bookValue = parseFloat(val) || null;
      if (name.includes('debt to equity')) ratios.debtEquity = parseFloat(val) || 0;
      if (name.includes('return on equity')) ratios.roe = parseFloat(val) || null;
    });

    // Extract industry PE if present
    const industryPeText = $('td:contains("Industry PE")').next().text().trim();
    if (industryPeText) {
      ratios.industryPe = parseFloat(industryPeText) || null;
    }

    console.log(`[scraper] Successfully scraped Screener financials for ${symbol}:`, ratios);
    return ratios;
  } catch (err) {
    console.warn(`[scraper] Screener.in scraping blocked/failed for ${symbol} (status: ${err.response ? err.response.status : 'network error'}).`);
    throw new Error('Screener.in scrape failed');
  }
}

/**
 * Scrapes Moneycontrol for latest IPO news
 */
async function scrapeMoneycontrolIpoNews() {
  console.log("[scraper] Attempting to scrape Moneycontrol.com news feed...");
  try {
    const response = await axios.get('https://www.moneycontrol.com/news/business/ipo/', requestConfig);
    const $ = cheerio.load(response.data);
    const news = [];

    // Extract news list titles
    $('#fleft .news_listing li, #left .news_listing li').each((i, li) => {
      const title = $(li).find('h2 a, a').first().text().trim();
      if (title && news.length < 5) {
        news.push(title);
      }
    });

    console.log(`[scraper] Successfully scraped ${news.length} news titles from Moneycontrol.`);
    return news;
  } catch (err) {
    console.warn(`[scraper] Moneycontrol scraping blocked/failed (status: ${err.response ? err.response.status : 'network error'}).`);
    throw new Error('Moneycontrol scrape failed');
  }
}

module.exports = {
  scrapeChittorgarhIpos,
  scrapeScreenerFinancials,
  scrapeMoneycontrolIpoNews
};
