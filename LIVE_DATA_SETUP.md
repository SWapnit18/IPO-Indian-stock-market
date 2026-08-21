# Live IPO Data — How the Automatic Pipeline Works

Your `/api/ipo/list` no longer returns hardcoded sample IPOs. It now serves
real data that refreshes itself, with no manual steps, on a schedule.

## Architecture

```
services/nseService.js   → official NSE data (dates, price band, lot size)
services/gmpService.js   → GMP scraped from investorgain.com (unofficial)
services/ipoAggregator.js → merges both, writes data/ipo-cache.json
services/scheduler.js    → runs the aggregator on a timer, forever
server.js                → /api/ipo/list just reads the cache file (instant)
```

**Why a cache file instead of fetching live on every request?**
So a page load never has to wait on NSE or a scraper, and if a source is
temporarily blocked/down, users still see the last good data instead of an
error.

## What runs automatically

On server start, `startScheduler()`:
1. Runs one refresh immediately (cache is never empty)
2. Schedules future refreshes on `IPO_REFRESH_CRON` (default: every 2 hours)
3. Every successful refresh also appends a GMP snapshot to
   `data/gmp-history.json`, so `/api/ipo/:id/gmp` builds real historical
   charts day by day — no seed data needed.

Check `GET /api/ipo/status` anytime to see the last refresh time, IPO
count, and any scrape warnings.

## Keeping "everyday automatic" actually automatic

The cron job only runs while the Node process is alive:

- **VPS / Docker (recommended for 24/7)**: run with PM2 (`pm2 start server.js`)
  so it restarts on crash/reboot — see `DEPLOYMENT.md`. The scheduler keeps
  firing on its own forever.
- **Serverless (Vercel/similar)**: functions don't stay running, so
  `node-cron` won't fire reliably. Instead, point an external cron
  (e.g. [cron-job.org](https://cron-job.org), GitHub Actions on a schedule,
  or your host's own cron) at `POST /api/ipo/refresh` every couple hours.
- **Your laptop**: only updates while `npm start` is running and the machine
  is awake. Fine for development, not for "always live."

## Important caveats — please read

1. **NSE requires a session handshake.** `nseService.js` fetches the
   homepage first to get cookies, like a browser does, before calling the
   IPO API. NSE occasionally tightens bot detection; if `fetchNseIpoList()`
   starts failing, check `/api/ipo/status` for the error and update headers
   in `services/nseService.js`.
2. **GMP is unofficial by nature.** No exchange or broker (including
   Upstox) publishes GMP — it only exists on informal trackers. This build
   scrapes investorgain.com's public table. If that page's HTML layout
   changes, `gmpService.js`'s header-matching logic may need a small tweak.
   Consider checking the source site's terms of use, and if this becomes a
   commercial product, look at a licensed data provider instead of scraping.
3. **I couldn't test the live scrape from this sandbox** — my network
   access here is restricted to a handful of package/dev domains and
   doesn't include nseindia.com or investorgain.com. Run `npm start`
   locally/on your server and check `/api/ipo/status` to confirm both
   sources are resolving; if one fails, the warnings array tells you which.

## New/changed endpoints

| Method | Endpoint | What changed |
|---|---|---|
| GET | `/api/ipo/list` | Now serves the live auto-refreshed cache instead of mock data |
| GET | `/api/ipo/:id/gmp` | Now serves real accumulated history instead of mock data |
| GET | `/api/ipo/status` | **New** — last refresh time, IPO count, warnings |
| POST | `/api/ipo/refresh` | **New** — force an immediate refresh (optional, for an admin button) |
