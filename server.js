/**
 * IPO Hacker - Backend Proxy Server for Upstox API
 * Handles OAuth authentication and proxies API requests
 */

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const bodyParser = require('body-parser');
const { refreshIpoData, readCache, getStatus, readGmpHistory } = require('./services/ipoAggregator');
const { startScheduler } = require('./services/scheduler');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static('public'));

// Configuration (Store in environment variables in production)
const UPSTOX_CONFIG = {
  baseURL: 'https://api.upstox.com/v2',
  clientId: process.env.UPSTOX_CLIENT_ID || '',
  clientSecret: process.env.UPSTOX_CLIENT_SECRET || '',
  redirectUri: process.env.UPSTOX_REDIRECT_URI || 'http://localhost:3000/callback'
};

// In-memory token storage (Use Redis/Database in production)
let accessToken = null;
let extendedToken = null;
let tokenExpiry = null;

/**
 * Home route - Serve the frontend
 */
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/public/index.html');
});

/**
 * Initiate Upstox OAuth flow
 * GET /auth/login
 */
app.get('/auth/login', (req, res) => {
  const authUrl = `https://api.upstox.com/v2/login/authorization/dialog?client_id=${UPSTOX_CONFIG.clientId}&redirect_uri=${UPSTOX_CONFIG.redirectUri}&response_type=code`;
  res.redirect(authUrl);
});

/**
 * OAuth callback handler
 * GET /callback
 */
app.post('/callback', async (req, res) => {
  const { code } = req.body;
  
  if (!code) {
    return res.status(400).json({ error: 'Authorization code missing' });
  }

  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(
      'https://api.upstox.com/v2/login/authorization/token',
      new URLSearchParams({
        code: code,
        client_id: UPSTOX_CONFIG.clientId,
        client_secret: UPSTOX_CONFIG.clientSecret,
        redirect_uri: UPSTOX_CONFIG.redirectUri,
        grant_type: 'authorization_code'
      }),
      {
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    // Store tokens
    accessToken = tokenResponse.data.access_token;
    extendedToken = tokenResponse.data.extended_token;
    tokenExpiry = Date.now() + (24 * 60 * 60 * 1000); // 24 hours

    res.json({
      success: true,
      message: 'Authentication successful',
      user: {
        email: tokenResponse.data.email,
        user_id: tokenResponse.data.user_id,
        user_name: tokenResponse.data.user_name,
        broker: tokenResponse.data.broker,
        exchanges: tokenResponse.data.exchanges
      }
    });
  } catch (error) {
    console.error('Token exchange error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Authentication failed',
      details: error.response?.data || error.message
    });
  }
});

/**
 * Manual token configuration (for testing)
 * POST /api/configure
 */
app.post('/api/configure', (req, res) => {
  const { client_id, client_secret, redirect_uri, access_token: token } = req.body;
  
  if (client_id) UPSTOX_CONFIG.clientId = client_id;
  if (client_secret) UPSTOX_CONFIG.clientSecret = client_secret;
  if (redirect_uri) UPSTOX_CONFIG.redirectUri = redirect_uri;
  if (token) {
    accessToken = token;
    tokenExpiry = Date.now() + (24 * 60 * 60 * 1000);
  }
  
  res.json({ success: true, message: 'Configuration updated' });
});

/**
 * Check authentication status
 * GET /api/auth/status
 */
app.get('/api/auth/status', (req, res) => {
  const isAuthenticated = accessToken && tokenExpiry && Date.now() < tokenExpiry;
  
  res.json({
    authenticated: isAuthenticated,
    expires_in: isAuthenticated ? Math.floor((tokenExpiry - Date.now()) / 1000) : 0
  });
});

/**
 * Get user profile
 * GET /api/user/profile
 */
app.get('/api/user/profile', async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const response = await axios.get(`${UPSTOX_CONFIG.baseURL}/user/profile`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Profile fetch error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

/**
 * Get market quotes (for IPO stocks)
 * POST /api/market/quotes
 */
app.post('/api/market/quotes', async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { symbols } = req.body; // Array of instrument keys
  
  if (!symbols || !Array.isArray(symbols)) {
    return res.status(400).json({ error: 'Symbols array required' });
  }

  try {
    const response = await axios.get(`${UPSTOX_CONFIG.baseURL}/market-quote/quotes`, {
      params: {
        instrument_key: symbols.join(',')
      },
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Market quotes error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch market quotes' });
  }
});

/**
 * Get market status
 * GET /api/market/status
 */
app.get('/api/market/status', async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const response = await axios.get(`${UPSTOX_CONFIG.baseURL}/market/status`, {
      headers: {
        'Authorization': `Bearer ${accessToken}`,
        'Accept': 'application/json'
      }
    });
    
    res.json(response.data);
  } catch (error) {
    console.error('Market status error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch market status' });
  }
});

/**
 * Get historical candle data
 * GET /api/market/historical
 */
app.get('/api/market/historical', async (req, res) => {
  if (!accessToken) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const { instrument_key, interval, from_date, to_date } = req.query;
  
  if (!instrument_key) {
    return res.status(400).json({ error: 'instrument_key required' });
  }

  try {
    const response = await axios.get(
      `${UPSTOX_CONFIG.baseURL}/historical-candle/${instrument_key}/${interval}/${to_date}/${from_date}`,
      {
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Accept': 'application/json'
        }
      }
    );
    
    res.json(response.data);
  } catch (error) {
    console.error('Historical data error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Failed to fetch historical data' });
  }
});

/**
 * Get IPO data — served from the auto-refreshed live cache.
 * Data behind this endpoint is kept current automatically by
 * services/scheduler.js (see LIVE_DATA_SETUP.md). No manual updates needed.
 * GET /api/ipo/list
 */
app.get('/api/ipo/list', async (req, res) => {
  try {
    const cache = readCache();
    let ipoData = cache.data || [];

    // Optionally enrich with live Upstox quotes for listed/near-listing IPOs
    if (accessToken && ipoData.length) {
      try {
        const instrumentKeys = ipoData.filter((ipo) => ipo.instrumentKey).map((ipo) => ipo.instrumentKey);

        if (instrumentKeys.length > 0) {
          const marketData = await axios.get(`${UPSTOX_CONFIG.baseURL}/market-quote/quotes`, {
            params: { instrument_key: instrumentKeys.join(',') },
            headers: {
              Authorization: `Bearer ${accessToken}`,
              Accept: 'application/json'
            }
          });

          if (marketData.data && marketData.data.data) {
            ipoData = ipoData.map((ipo) => {
              const quote = marketData.data.data[ipo.instrumentKey];
              if (!quote) return ipo;
              return {
                ...ipo,
                livePrice: quote.last_price,
                change: quote.net_change,
                changePercent: quote.change_percentage
              };
            });
          }
        }
      } catch (error) {
        console.log('Could not fetch live prices:', error.message);
      }
    }

    res.json({
      success: true,
      data: ipoData,
      lastUpdated: cache.lastUpdated,
      source: cache.source,
      warnings: cache.warnings || [],
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('IPO list error:', error.message);
    res.status(500).json({ error: 'Failed to fetch IPO data' });
  }
});

/**
 * Status of the automatic refresh pipeline — last run time, IPO count,
 * data source, and any warnings from the last scrape attempt.
 * GET /api/ipo/status
 */
app.get('/api/ipo/status', (req, res) => {
  res.json(getStatus());
});

/**
 * Force an immediate refresh outside the schedule. Not required for
 * normal operation — the scheduler already runs this automatically —
 * but useful for debugging or an admin "refresh now" button.
 * POST /api/ipo/refresh
 */
app.post('/api/ipo/refresh', async (req, res) => {
  try {
    const result = await refreshIpoData();
    res.json({ success: true, lastUpdated: result.lastUpdated, count: result.data.length });
  } catch (error) {
    res.status(500).json({ error: 'Manual refresh failed', details: error.message });
  }
});

/**
 * Get GMP history for specific IPO
 * GET /api/ipo/:id/gmp
 */
app.get('/api/ipo/:id/gmp', async (req, res) => {
  const { id } = req.params;

  // Real history, built up automatically — one snapshot per day, appended
  // by services/ipoAggregator.js every time the scheduler runs. History
  // will be thin right after first deploy and grow richer day by day.
  const data = readGmpHistory(id);

  res.json({
    success: true,
    ipo_id: id,
    data,
    timestamp: new Date().toISOString()
  });
});

/**
 * Health check
 * GET /api/health
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    upstox_configured: !!(UPSTOX_CONFIG.clientId && UPSTOX_CONFIG.clientSecret),
    authenticated: !!(accessToken && tokenExpiry && Date.now() < tokenExpiry),
    timestamp: new Date().toISOString()
  });
});

/**
 * Logout / Clear tokens
 * POST /api/logout
 */
app.post('/api/logout', (req, res) => {
  accessToken = null;
  extendedToken = null;
  tokenExpiry = null;
  
  res.json({ success: true, message: 'Logged out successfully' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start server
app.listen(PORT, () => {
  // Kicks off the automatic, ongoing IPO/GMP data refresh pipeline.
  // Runs once immediately, then on the schedule set by IPO_REFRESH_CRON.
  startScheduler();

  console.log(`
╔════════════════════════════════════════════════════════╗
║  IPO Hacker Backend Server                             ║
║  Running on: http://localhost:${PORT}                  ║
║                                                        ║
║  Upstox Configuration:                                 ║
║  ├─ Client ID: ${UPSTOX_CONFIG.clientId ? '✓ Configured' : '✗ Not set'}                           ║
║  ├─ Client Secret: ${UPSTOX_CONFIG.clientSecret ? '✓ Configured' : '✗ Not set'}                      ║
║  └─ Redirect URI: ${UPSTOX_CONFIG.redirectUri}         ║
║                                                        ║
║  API Endpoints:                                        ║
║  ├─ GET  /                       Frontend              ║
║  ├─ GET  /auth/login             Start OAuth           ║
║  ├─ POST /callback               OAuth callback        ║
║  ├─ POST /api/configure          Manual config         ║
║  ├─ GET  /api/auth/status        Auth status           ║
║  ├─ GET  /api/ipo/list           IPO data              ║
║  ├─ GET  /api/ipo/:id/gmp        GMP history           ║
║  ├─ POST /api/market/quotes      Market quotes         ║
║  └─ GET  /api/health             Health check          ║
╚════════════════════════════════════════════════════════╝
  `);
});

module.exports = app;
