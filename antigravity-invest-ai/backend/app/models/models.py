# backend/app/models/models.py
from sqlalchemy import Column, String, Integer, Numeric, Date, ForeignKey, TIMESTAMP, ARRAY, TEXT, UniqueConstraint
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.uuid_generate_v4())
    email = Column(String(255), unique=True, nullable=False)
    name = Column(String(255), nullable=False)
    hashed_password = Column(String(255), nullable=False)
    created_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    updated_at = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())

class Ipo(Base):
    __tablename__ = "ipos"
    id = Column(String(100), primary_key=True)
    name = Column(String(255), nullable=False)
    symbol = Column(String(50))
    price_low = Column(Numeric(10, 2), default=0)
    price_high = Column(Numeric(10, 2), default=0)
    lot_size = Column(Integer, default=1)
    issue_size_cr = Column(Numeric(12, 2), default=0)
    open_date = Column(Date)
    close_date = Column(Date)
    listing_date = Column(Date)
    status = Column(String(50), default="upcoming")
    gmp_value = Column(Numeric(10, 2), default=0)
    sub_qib = Column(Numeric(10, 2), default=0)
    sub_nii = Column(Numeric(10, 2), default=0)
    sub_retail = Column(Numeric(10, 2), default=0)
    sub_total = Column(Numeric(10, 2), default=0)
    fundamental_score = Column(Integer, default=0)
    demand_score = Column(Integer, default=0)
    risk_score = Column(Integer, default=0)
    composite_score = Column(Integer, default=0)
    recommendation = Column(String(50), default="neutral")
    confidence_pct = Column(Integer, default=0)
    last_updated = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())

class Stock(Base):
    __tablename__ = "stocks"
    symbol = Column(String(50), primary_key=True)
    company_name = Column(String(255), nullable=False)
    sector = Column(String(100))
    industry = Column(String(100))
    current_price = Column(Numeric(12, 2), default=0)
    market_cap_cr = Column(Numeric(15, 2), default=0)
    enterprise_value_cr = Column(Numeric(15, 2), default=0)
    pe_ratio = Column(Numeric(10, 2))
    pb_ratio = Column(Numeric(10, 2))
    peg_ratio = Column(Numeric(10, 2))
    ev_ebitda = Column(Numeric(10, 2))
    roe = Column(Numeric(10, 2))
    roce = Column(Numeric(10, 2))
    net_margin_pct = Column(Numeric(10, 2))
    operating_margin_pct = Column(Numeric(10, 2))
    debt_cr = Column(Numeric(12, 2), default=0)
    cash_cr = Column(Numeric(12, 2), default=0)
    debt_equity = Column(Numeric(10, 2), default=0)
    interest_coverage = Column(Numeric(10, 2))
    rev_growth_3y = Column(Numeric(10, 2))
    profit_growth_3y = Column(Numeric(10, 2))
    eps_growth_3y = Column(Numeric(10, 2))
    last_updated = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())

class CompanyFinancial(Base):
    __tablename__ = "company_financials"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(50), ForeignKey("stocks.symbol", ondelete="CASCADE"))
    year = Column(Integer, nullable=False)
    revenue_cr = Column(Numeric(12, 2), default=0)
    profit_cr = Column(Numeric(12, 2), default=0)
    ebitda_cr = Column(Numeric(12, 2), default=0)
    eps = Column(Numeric(10, 2), default=0)
    net_worth_cr = Column(Numeric(12, 2), default=0)
    cash_flow_cr = Column(Numeric(12, 2), default=0)
    __table_args__ = (UniqueConstraint('symbol', 'year', name='_symbol_year_uc'),)

class QuarterlyResult(Base):
    __tablename__ = "quarterly_results"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(50), ForeignKey("stocks.symbol", ondelete="CASCADE"))
    quarter = Column(String(10), nullable=False)
    revenue_cr = Column(Numeric(12, 2), default=0)
    profit_cr = Column(Numeric(12, 2), default=0)
    eps = Column(Numeric(10, 2), default=0)
    __table_args__ = (UniqueConstraint('symbol', 'quarter', name='_symbol_quarter_uc'),)

class Shareholding(Base):
    __tablename__ = "shareholdings"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(50), ForeignKey("stocks.symbol", ondelete="CASCADE"))
    quarter = Column(String(10), nullable=False)
    promoters_pct = Column(Numeric(5, 2), default=0)
    fii_pct = Column(Numeric(5, 2), default=0)
    dii_pct = Column(Numeric(5, 2), default=0)
    public_pct = Column(Numeric(5, 2), default=0)
    __table_args__ = (UniqueConstraint('symbol', 'quarter', name='_symbol_sh_quarter_uc'),)

class Portfolio(Base):
    __tablename__ = "portfolios"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.uuid_generate_v4())
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    symbol = Column(String(50), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    average_price = Column(Numeric(12, 2), nullable=False, default=0)
    last_updated = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())
    __table_args__ = (UniqueConstraint('user_id', 'symbol', name='_user_symbol_uc'),)

class Transaction(Base):
    __tablename__ = "transactions"
    id = Column(UUID(as_uuid=True), primary_key=True, server_default=func.uuid_generate_v4())
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    symbol = Column(String(50), nullable=False)
    type = Column(String(10), nullable=False) # BUY, SELL
    quantity = Column(Integer, nullable=False)
    price = Column(Numeric(12, 2), nullable=False)
    transaction_date = Column(TIMESTAMP(timezone=True), server_default=func.now())

class Watchlist(Base):
    __tablename__ = "watchlists"
    id = Column(Integer, primary_key=True, autoincrement=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    symbol = Column(String(50))
    ipo_id = Column(String(100))
    added_at = Column(TIMESTAMP(timezone=True), server_default=func.now())
    __table_args__ = (UniqueConstraint('user_id', 'symbol', 'ipo_id', name='_user_watchlist_uc'),)

class AiReport(Base):
    __tablename__ = "ai_reports"
    id = Column(Integer, primary_key=True, autoincrement=True)
    symbol = Column(String(50), unique=True)
    ipo_id = Column(String(100), unique=True)
    business_quality_score = Column(Integer, default=0)
    financial_strength_score = Column(Integer, default=0)
    valuation_score = Column(Integer, default=0)
    growth_score = Column(Integer, default=0)
    risk_score = Column(Integer, default=0)
    overall_score = Column(Integer, default=0)
    rating = Column(String(50))
    strengths = Column(ARRAY(TEXT))
    weaknesses = Column(ARRAY(TEXT))
    risks = Column(ARRAY(TEXT))
    detailed_report = Column(TEXT)
    last_updated = Column(TIMESTAMP(timezone=True), server_default=func.now(), onupdate=func.now())
