/**
 * services/scheduler.js
 * -----------------------
 * This is what makes the whole thing "fully automatic": once the server
 * process is running (locally, on a VPS, in a Docker container, etc.),
 * this schedules refreshIpoData() to run on its own, forever, with zero
 * manual steps.
 *
 * Default schedule: every 2 hours, every day.
 * Override with IPO_REFRESH_CRON in .env, e.g.:
 *   IPO_REFRESH_CRON="0 * * * *"      -> every hour
 *   IPO_REFRESH_CRON="0,30 9-17 * * *" -> every 30 min, market hours only
 *
 * IMPORTANT: this only runs while the Node process is alive. On a laptop
 * that sleeps or a free-tier host that spins down when idle, "everyday
 * automatic" requires the process to actually stay running — see
 * LIVE_DATA_SETUP.md for how to keep it alive with PM2 or a host-level
 * cron hitting /api/ipo/refresh instead.
 */

const cron = require('node-cron');
const { refreshIpoData } = require('./ipoAggregator');

function startScheduler() {
  const schedule = process.env.IPO_REFRESH_CRON || '0 */2 * * *';

  // Run once immediately on boot so the cache isn't empty on first request.
  refreshIpoData().catch((err) => console.error('[scheduler] Initial refresh failed:', err.message));

  cron.schedule(schedule, () => {
    console.log(`[scheduler] Running scheduled IPO data refresh (${schedule})`);
    refreshIpoData().catch((err) => console.error('[scheduler] Refresh failed:', err.message));
  });

  console.log(`[scheduler] Auto-refresh scheduled: "${schedule}" (cron syntax)`);
}

module.exports = { startScheduler };
