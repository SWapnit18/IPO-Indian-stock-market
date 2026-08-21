-- ipo-genius/backend/db_schema.sql

-- Drop tables if they exist (clean setup)
DROP TABLE IF EXISTS watchlist;
DROP TABLE IF EXISTS ipos;
DROP TABLE IF EXISTS users;

-- 1. Users Table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. IPOs Table
CREATE TABLE ipos (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    symbol VARCHAR(50),
    price_low NUMERIC DEFAULT 0,
    price_high NUMERIC DEFAULT 0,
    lot_size INT DEFAULT 1,
    issue_size_cr NUMERIC DEFAULT 0,
    open_date VARCHAR(50),
    close_date VARCHAR(50),
    listing_date VARCHAR(50),
    status VARCHAR(50) DEFAULT 'upcoming', -- 'upcoming', 'open', 'closed', 'listed'
    gmp_value NUMERIC DEFAULT 0,
    sub_qib NUMERIC DEFAULT 0,
    sub_nii NUMERIC DEFAULT 0,
    sub_retail NUMERIC DEFAULT 0,
    sub_total NUMERIC DEFAULT 0,
    
    -- AI Analysis Card
    overview TEXT,
    strengths TEXT[],
    risks TEXT[],
    growth_potential TEXT,
    listing_gain_potential TEXT,
    
    -- Scores & Recommendations (0 - 100)
    gmp_score INT DEFAULT 0,
    financial_score INT DEFAULT 0,
    growth_score INT DEFAULT 0,
    subscription_score INT DEFAULT 0,
    composite_score INT DEFAULT 0,
    recommendation VARCHAR(20) DEFAULT 'neutral', -- 'apply', 'neutral', 'avoid'
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Watchlist (Join Table)
CREATE TABLE watchlist (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    ipo_id VARCHAR(100) REFERENCES ipos(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, ipo_id)
);
