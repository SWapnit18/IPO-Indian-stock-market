-- database/schema.sql
-- PostgreSQL schema for AntiGravity Invest AI

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- IPOS TABLE
CREATE TABLE IF NOT EXISTS ipos (
    id VARCHAR(100) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    symbol VARCHAR(50),
    price_low NUMERIC(10, 2) DEFAULT 0,
    price_high NUMERIC(10, 2) DEFAULT 0,
    lot_size INT DEFAULT 1,
    issue_size_cr NUMERIC(12, 2) DEFAULT 0,
    open_date DATE,
    close_date DATE,
    listing_date DATE,
    status VARCHAR(50) DEFAULT 'upcoming', -- open, closed, listed, upcoming
    gmp_value NUMERIC(10, 2) DEFAULT 0,
    sub_qib NUMERIC(10, 2) DEFAULT 0,
    sub_nii NUMERIC(10, 2) DEFAULT 0,
    sub_retail NUMERIC(10, 2) DEFAULT 0,
    sub_total NUMERIC(10, 2) DEFAULT 0,
    fundamental_score INT DEFAULT 0,
    demand_score INT DEFAULT 0,
    risk_score INT DEFAULT 0,
    composite_score INT DEFAULT 0,
    recommendation VARCHAR(50) DEFAULT 'neutral', -- strong apply, apply, neutral, avoid
    confidence_pct INT DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- STOCKS TABLE
CREATE TABLE IF NOT EXISTS stocks (
    symbol VARCHAR(50) PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL,
    sector VARCHAR(100),
    industry VARCHAR(100),
    current_price NUMERIC(12, 2) DEFAULT 0,
    market_cap_cr NUMERIC(15, 2) DEFAULT 0,
    enterprise_value_cr NUMERIC(15, 2) DEFAULT 0,
    pe_ratio NUMERIC(10, 2),
    pb_ratio NUMERIC(10, 2),
    peg_ratio NUMERIC(10, 2),
    ev_ebitda NUMERIC(10, 2),
    roe NUMERIC(10, 2),
    roce NUMERIC(10, 2),
    net_margin_pct NUMERIC(10, 2),
    operating_margin_pct NUMERIC(10, 2),
    debt_cr NUMERIC(12, 2) DEFAULT 0,
    cash_cr NUMERIC(12, 2) DEFAULT 0,
    debt_equity NUMERIC(10, 2) DEFAULT 0,
    interest_coverage NUMERIC(10, 2),
    rev_growth_3y NUMERIC(10, 2),
    profit_growth_3y NUMERIC(10, 2),
    eps_growth_3y NUMERIC(10, 2),
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- COMPANY FINANCIALS TABLE (5-Year Historical Performance)
CREATE TABLE IF NOT EXISTS company_financials (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(50) REFERENCES stocks(symbol) ON DELETE CASCADE,
    year INT NOT NULL,
    revenue_cr NUMERIC(12, 2) DEFAULT 0,
    profit_cr NUMERIC(12, 2) DEFAULT 0,
    ebitda_cr NUMERIC(12, 2) DEFAULT 0,
    eps NUMERIC(10, 2) DEFAULT 0,
    net_worth_cr NUMERIC(12, 2) DEFAULT 0,
    cash_flow_cr NUMERIC(12, 2) DEFAULT 0,
    UNIQUE(symbol, year)
);

-- QUARTERLY RESULTS TABLE
CREATE TABLE IF NOT EXISTS quarterly_results (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(50) REFERENCES stocks(symbol) ON DELETE CASCADE,
    quarter VARCHAR(10) NOT NULL, -- e.g., 'Q1_2026', 'Q2_2026'
    revenue_cr NUMERIC(12, 2) DEFAULT 0,
    profit_cr NUMERIC(12, 2) DEFAULT 0,
    eps NUMERIC(10, 2) DEFAULT 0,
    UNIQUE(symbol, quarter)
);

-- SHAREHOLDINGS TABLE (Quarterly Tracking)
CREATE TABLE IF NOT EXISTS shareholdings (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(50) REFERENCES stocks(symbol) ON DELETE CASCADE,
    quarter VARCHAR(10) NOT NULL,
    promoters_pct NUMERIC(5, 2) DEFAULT 0,
    fii_pct NUMERIC(5, 2) DEFAULT 0,
    dii_pct NUMERIC(5, 2) DEFAULT 0,
    public_pct NUMERIC(5, 2) DEFAULT 0,
    UNIQUE(symbol, quarter)
);

-- PORTFOLIOS TABLE
CREATE TABLE IF NOT EXISTS portfolios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(50) NOT NULL,
    quantity INT NOT NULL DEFAULT 0,
    average_price NUMERIC(12, 2) NOT NULL DEFAULT 0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, symbol)
);

-- TRANSACTIONS TABLE
CREATE TABLE IF NOT EXISTS transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(50) NOT NULL,
    type VARCHAR(10) NOT NULL, -- BUY, SELL
    quantity INT NOT NULL,
    price NUMERIC(12, 2) NOT NULL,
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- WATCHLISTS TABLE
CREATE TABLE IF NOT EXISTS watchlists (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    symbol VARCHAR(50), -- can be references stocks(symbol) or left open for IPO names
    ipo_id VARCHAR(100), -- references ipos(id)
    added_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, symbol, ipo_id)
);

-- AI REPORTS TABLE
CREATE TABLE IF NOT EXISTS ai_reports (
    id SERIAL PRIMARY KEY,
    symbol VARCHAR(50) UNIQUE,
    ipo_id VARCHAR(100) UNIQUE,
    business_quality_score INT DEFAULT 0,
    financial_strength_score INT DEFAULT 0,
    valuation_score INT DEFAULT 0,
    growth_score INT DEFAULT 0,
    risk_score INT DEFAULT 0,
    overall_score INT DEFAULT 0,
    rating VARCHAR(50), -- strong buy, buy, hold, avoid / strong apply, apply
    strengths TEXT[],
    weaknesses TEXT[],
    risks TEXT[],
    detailed_report TEXT,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_cf_symbol ON company_financials(symbol);
CREATE INDEX IF NOT EXISTS idx_qr_symbol ON quarterly_results(symbol);
CREATE INDEX IF NOT EXISTS idx_sh_symbol ON shareholdings(symbol);
CREATE INDEX IF NOT EXISTS idx_port_user ON portfolios(user_id);
CREATE INDEX IF NOT EXISTS idx_tx_user ON transactions(user_id);
