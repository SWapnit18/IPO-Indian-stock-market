const { Pool } = require('pg');

// If DATABASE_URL is available, use it (common for cloud platforms like Railway/Render/Supabase)
// Otherwise, fallback to standard environment variables or local defaults
const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false } // Required for hosting platforms
    })
  : new Pool({
      user: process.env.DB_USER || 'postgres',
      host: process.env.DB_HOST || 'localhost',
      database: process.env.DB_NAME || 'ipo_genius',
      password: process.env.DB_PASSWORD || 'postgres',
      port: parseInt(process.env.DB_PORT || '5432')
    });

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool
};
