/**
 * ipo-genius/backend/services/externalApis.js
 * -------------------------------------------
 * Integration for Finnhub Stock API and Alpha Vantage API.
 */
const axios = require('axios');

/**
 * Fetch company financial multiples from Alpha Vantage (OVERVIEW function)
 * Fallback to default mock metrics if API key is missing or limits are hit.
 */
async function fetchAlphaVantageRatios(symbol) {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    console.log("[alphaVantage] No API key configured. Skipping.");
    return null;
  }
  
  try {
    const url = `https://www.alphavantage.co/query?function=OVERVIEW&symbol=${symbol}&apikey=${apiKey}`;
    const res = await axios.get(url, { timeout: 8000 });
    const data = res.data;
    
    if (!data || !data.Symbol) {
      console.log(`[alphaVantage] Overview not found/limit reached for: ${symbol}`);
      return null;
    }
    
    return {
      pe: parseFloat(data.PERatio) || null,
      debtEquity: parseFloat(data.DebtToEquityRatio) || null
    };
  } catch (err) {
    console.error("[alphaVantage] Error:", err.message);
    return null;
  }
}

/**
 * Fetch company-specific news articles from Finnhub API
 * Fallback if API key is missing or failed.
 */
async function fetchFinnhubNews(symbol) {
  const apiKey = process.env.FINNHUB_API_KEY;
  if (!apiKey) {
    console.log("[finnhub] No API key configured. Skipping.");
    return [];
  }

  try {
    // Fetch last 30 days news
    const toDate = new Date().toISOString().split('T')[0];
    const fromDateObj = new Date();
    fromDateObj.setDate(fromDateObj.getDate() - 30);
    const fromDate = fromDateObj.toISOString().split('T')[0];
    
    const url = `https://finnhub.io/api/v1/company-news?symbol=${symbol}&from=${fromDate}&to=${toDate}&token=${apiKey}`;
    const res = await axios.get(url, { timeout: 8000 });
    const articles = res.data || [];
    
    // Return titles of first 3 articles
    return articles.slice(0, 3).map(a => a.headline);
  } catch (err) {
    console.error("[finnhub] Error:", err.message);
    return [];
  }
}

/**
 * Fetch real-time market quote for NSE symbols using the Yahoo Finance / Indian Stock Market API wrapper
 */
async function fetchIndianStockMarketQuote(symbol) {
  if (!symbol) return null;
  const cleanSymbol = symbol.replace(/\.(NS|BO)$/gi, '');
  try {
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${cleanSymbol}.NS`;
    const res = await axios.get(url, {
      headers: { 'User-Agent': 'Mozilla/5.0' },
      timeout: 6000
    });
    const result = res.data && res.data.chart && res.data.chart.result && res.data.chart.result[0];
    if (!result || !result.meta) return null;
    
    const meta = result.meta;
    const price = meta.regularMarketPrice || null;
    const prevClose = meta.chartPreviousClose || null;
    let changePct = 0;
    if (price && prevClose) {
      changePct = parseFloat(((price - prevClose) / prevClose * 100).toFixed(2));
    }
    
    return {
      price,
      prevClose,
      changePct,
      currency: meta.currency || 'INR',
      exchange: meta.exchangeName || 'NSE'
    };
  } catch (err) {
    console.error(`[indianStockMarketApi] Quote fetch failed for ${symbol}:`, err.message);
    return null;
  }
}

module.exports = {
  fetchAlphaVantageRatios,
  fetchFinnhubNews,
  fetchIndianStockMarketQuote
};
