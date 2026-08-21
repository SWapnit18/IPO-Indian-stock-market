/**
 * IPO Hacker - Backend Proxy Server for Upstox API
 * Handles OAuth authentication and proxies API requests
 */

const express = require('express');
const cors = require('cors');
const axios = require('axios');
const bodyParser = require('body-parser');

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
 * Get IPO data (Custom aggregated endpoint)
 * GET /api/ipo/list
 */
app.get('/api/ipo/list', async (req, res) => {
  // This endpoint aggregates data from multiple sources
  // In production, you'd fetch from NSE, BSE, or your database
  
  try {
    // Mock IPO data with current date
    const currentDate = new Date().toISOString().slice(0, 10);
    
    const ipoData = [
      {
        id: 'sunshine-pictures',
        name: 'Sunshine Pictures Ltd',
        sector: 'Media & Entertainment',
        status: 'closed',
        priceLow: 342,
        priceHigh: 360,
        lotSize: 41,
        issueSizeCr: 282.14,
        openDate: '2026-08-18',
        closeDate: '2026-08-20',
        listingDate: '2026-08-25',
        instrumentKey: 'NSE_EQ|INE12345',
        subscription: {
          qib: 0.2,
          nii: 75.01,
          retail: 28.97,
          employee: 1.0,
          total: 27.92
        },
        gmp: 72,
        gmpPercent: 20.0,
        retailShares: 2050000,
        lastUpdated: currentDate
      },
      {
        id: 'horizon-industrial',
        name: 'Horizon Industrial Parks Ltd',
        sector: 'Industrial & Logistics',
        status: 'closed',
        priceLow: 57,
        priceHigh: 60,
        lotSize: 250,
        issueSizeCr: 2600,
        openDate: '2026-08-17',
        closeDate: '2026-08-19',
        listingDate: '2026-08-24',
        instrumentKey: 'NSE_EQ|INE67890',
        subscription: {
          qib: 0.24,
          nii: 0.23,
          retail: 0.61,
          employee: 1.09,
          total: 0.31
        },
        gmp: 1.5,
        gmpPercent: 2.5,
        retailShares: 15170000,
        lastUpdated: currentDate
      },
      {
        id: 'quantum-semi',
        name: 'Quantum Semi Devices',
        sector: 'Semiconductors',
        status: 'open',
        priceLow: 520,
        priceHigh: 548,
        lotSize: 27,
        issueSizeCr: 3400,
        openDate: '2026-08-20',
        closeDate: '2026-08-22',
        listingDate: '2026-08-27',
        instrumentKey: 'NSE_EQ|INE11111',
        subscription: {
          qib: 2.5,
          nii: 8.7,
          retail: 4.2,
          employee: 1.5,
          total: 5.1
        },
        gmp: 180,
        gmpPercent: 32.8,
        retailShares: 3600000,
        lastUpdated: currentDate
      },
      {
        id: 'brightpath',
        name: 'BrightPath Diagnostics',
        sector: 'Healthcare',
        status: 'upcoming',
        priceLow: 310,
        priceHigh: 326,
        lotSize: 46,
        issueSizeCr: 890,
        openDate: '2026-08-23',
        closeDate: '2026-08-25',
        listingDate: '2026-08-30',
        instrumentKey: 'NSE_EQ|INE22222',
        subscription: {
          qib: 0,
          nii: 0,
          retail: 0,
          employee: 0,
          total: 0
        },
        gmp: 85,
        gmpPercent: 26.1,
        retailShares: 1350000,
        lastUpdated: currentDate
      }
    ];

    // If authenticated, enrich with live market data
    if (accessToken) {
      try {
        const instrumentKeys = ipoData
          .filter(ipo => ipo.instrumentKey)
          .map(ipo => ipo.instrumentKey);
        
        if (instrumentKeys.length > 0) {
          const marketData = await axios.get(`${UPSTOX_CONFIG.baseURL}/market-quote/quotes`, {
            params: { instrument_key: instrumentKeys.join(',') },
            headers: {
              'Authorization': `Bearer ${accessToken}`,
              'Accept': 'application/json'
            }
          });

          // Merge market data with IPO data
          if (marketData.data && marketData.data.data) {
            ipoData.forEach(ipo => {
              const quote = marketData.data.data[ipo.instrumentKey];
              if (quote) {
                ipo.livePrice = quote.last_price;
                ipo.change = quote.net_change;
                ipo.changePercent = quote.change_percentage;
              }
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
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('IPO list error:', error.message);
    res.status(500).json({ error: 'Failed to fetch IPO data' });
  }
});

/**
 * Get GMP history for specific IPO
 * GET /api/ipo/:id/gmp
 */
app.get('/api/ipo/:id/gmp', async (req, res) => {
  const { id } = req.params;
  
  // Mock GMP historical data
  const gmpHistory = {
    'sunshine-pictures': [
      { date: '2026-08-14', value: 50 },
      { date: '2026-08-15', value: 58 },
      { date: '2026-08-16', value: 62 },
      { date: '2026-08-17', value: 65 },
      { date: '2026-08-18', value: 68 },
      { date: '2026-08-19', value: 70 },
      { date: '2026-08-20', value: 72 }
    ],
    'quantum-semi': [
      { date: '2026-08-14', value: 140 },
      { date: '2026-08-15', value: 150 },
      { date: '2026-08-16', value: 160 },
      { date: '2026-08-17', value: 165 },
      { date: '2026-08-18', value: 172 },
      { date: '2026-08-19', value: 178 },
      { date: '2026-08-20', value: 180 }
    ]
  };

  res.json({
    success: true,
    ipo_id: id,
    data: gmpHistory[id] || [],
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
