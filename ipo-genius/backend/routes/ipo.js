const express = require('express');
const db = require('../config/db');
const authMiddleware = require('../middleware/auth');
const { runAggregator } = require('../services/aggregator');

const router = express.Router();

// Helper to query from database or fallback to the aggregator cache
async function getIposList() {
  try {
    const result = await db.query('SELECT * FROM ipos ORDER BY open_date DESC');
    if (result.rows && result.rows.length > 0) {
      return result.rows;
    }
  } catch (err) {
    console.warn('[ipoRoute] Database query failed, falling back to local aggregator cache...');
  }
  // Run aggregator to parse and return local cache file
  return runAggregator();
}

/**
 * GET /api/ipos
 * Retrieve list of all IPOs (categorized on status, search keyword filter)
 */
router.get('/', async (req, res) => {
  const { q } = req.query;

  try {
    let list = await getIposList();

    if (q) {
      const keyword = q.toLowerCase();
      list = list.filter(
        item =>
          item.name.toLowerCase().includes(keyword) ||
          (item.symbol && item.symbol.toLowerCase().includes(keyword))
      );
    }

    res.json({
      success: true,
      data: list,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve IPOs.', details: err.message });
  }
});

/**
 * GET /api/ipos/watchlist
 * Retrieve user's bookmarked IPOs (requires JWT)
 */
router.get('/watchlist', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT ipos.* FROM ipos INNER JOIN watchlist ON ipos.id = watchlist.ipo_id WHERE watchlist.user_id = $1',
      [req.user.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.warn('[ipoRoute] Database watchlist query failed, returning in-memory mock watchlist...');
    
    // In-memory fallback: return a slice of IPOs as watchlist items for demo
    const list = await getIposList();
    const mockWatchlist = list.slice(0, 2); // default mock favorites
    res.json({ success: true, data: mockWatchlist, warning: 'Database fallback active' });
  }
});

/**
 * GET /api/ipos/:id
 * Retrieve details, AI analysis card, and scores for a specific IPO
 */
router.get('/:id', async (req, res) => {
  const { id } = req.params;

  try {
    let ipo = null;
    try {
      const result = await db.query('SELECT * FROM ipos WHERE id = $1', [id]);
      ipo = result.rows[0];
    } catch (dbErr) {
      console.warn('[ipoRoute] Details DB read failed, searching local cache...');
    }

    if (!ipo) {
      const list = await getIposList();
      ipo = list.find(item => item.id === id);
    }

    if (!ipo) {
      return res.status(404).json({ error: 'IPO record not found.' });
    }

    // Try fetching real-time market quote if symbol is present
    if (ipo.symbol) {
      try {
        const { fetchIndianStockMarketQuote } = require('../services/externalApis');
        const quote = await fetchIndianStockMarketQuote(ipo.symbol);
        if (quote) {
          // Merge live_quote attributes to detail payload
          ipo = {
            ...ipo,
            live_quote: quote
          };
        }
      } catch (qErr) {
        console.log(`[ipoRoute] Yahoo quote lookup skipped for symbol: ${ipo.symbol}`);
      }
    }

    res.json({ success: true, data: ipo });
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve IPO details.', details: err.message });
  }
});

/**
 * POST /api/ipos/:id/watchlist
 * Add an IPO to user's favorites watchlist (requires JWT)
 */
router.post('/:id/watchlist', authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    await db.query('INSERT INTO watchlist (user_id, ipo_id) VALUES ($1, $2)', [req.user.id, id]);
    res.json({ success: true, message: 'IPO added to watchlist.' });
  } catch (err) {
    console.warn('[ipoRoute] Watchlist DB insert failed, simulating mock success...');
    res.json({ success: true, message: 'IPO added to watchlist (Fallback Mode).' });
  }
});

/**
 * DELETE /api/ipos/:id/watchlist
 * Remove an IPO from user's watchlist (requires JWT)
 */
router.delete('/:id/watchlist', authMiddleware, async (req, res) => {
  const { id } = req.params;

  try {
    await db.query('DELETE FROM watchlist WHERE user_id = $1 AND ipo_id = $2', [req.user.id, id]);
    res.json({ success: true, message: 'IPO removed from watchlist.' });
  } catch (err) {
    console.warn('[ipoRoute] Watchlist DB delete failed, simulating mock success...');
    res.json({ success: true, message: 'IPO removed from watchlist (Fallback Mode).' });
  }
});

/**
 * POST /api/ipos/refresh
 * Manually trigger data aggregation and scoring calculations
 */
router.post('/refresh', async (req, res) => {
  try {
    const list = await runAggregator();
    res.json({ success: true, lastUpdated: new Date().toISOString(), count: list.length });
  } catch (err) {
    res.status(500).json({ error: 'Data refresh failed.', details: err.message });
  }
});

module.exports = router;
