/**
 * ipo-genius/backend/server.js
 * -----------------------------
 * Main Express server entry point.
 * Combines routing and scheduler triggers.
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const authRoutes = require('./routes/auth');
const ipoRoutes = require('./routes/ipo');
const { runAggregator } = require('./services/aggregator');

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Static frontend serving (for deployment/MVP test)
app.use(express.static('../frontend'));

// Mount Router Endpoints
app.use('/api/auth', authRoutes);
app.use('/api/ipos', ipoRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    app: 'IPO Genius API',
    timestamp: new Date().toISOString()
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Express Error:', err.message);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message
  });
});

// Start listening
app.listen(PORT, () => {
  console.log(`
┌────────────────────────────────────────────────────────┐
│  IPO Genius Backend API Server                         │
│  Running on: http://localhost:${PORT}                  │
│                                                        │
│  API Endpoints:                                        │
│  ├─ POST /api/auth/register      Create user           │
│  ├─ POST /api/auth/login         Authenticate          │
│  ├─ GET  /api/auth/profile       User profile          │
│  ├─ GET  /api/ipos               List all IPOs         │
│  ├─ GET  /api/ipos/:id           Get score & AI analysis│
│  ├─ GET  /api/ipos/watchlist     Get user watchlist    │
│  └─ POST /api/ipos/refresh       Trigger refresh       │
└────────────────────────────────────────────────────────┘
  `);

  // Populates data on startup asynchronously
  runAggregator().then(() => {
    console.log("[server] Initial data refresh complete.");
  }).catch(err => {
    console.error("[server] Failed to run initial data refresh:", err.message);
  });

  // Scheduled background task: Auto-refresh cache in real-time every 10 minutes
  setInterval(async () => {
    try {
      console.log("[server] Running scheduled real-time data refresh...");
      await runAggregator();
    } catch (err) {
      console.error("[server] Scheduled data refresh failed:", err.message);
    }
  }, 10 * 60 * 1000);
});

module.exports = app;
