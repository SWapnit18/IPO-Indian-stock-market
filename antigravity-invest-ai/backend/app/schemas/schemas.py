# backend/app/schemas/schemas.py
from pydantic import BaseModel, EmailStr
from typing import List, Optional
from datetime import date, datetime
from uuid import UUID

# User & Auth Schemas
class UserCreate(BaseModel):
    email: EmailStr
    name: str
    password: str

class UserResponse(BaseModel):
    id: UUID
    email: EmailStr
    name: str
    created_at: datetime
    
    class Config:
        from_attributes = True

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str

# IPO Schemas
class IpoResponse(BaseModel):
    id: str
    name: str
    symbol: Optional[str] = None
    price_low: float
    price_high: float
    lot_size: int
    issue_size_cr: float
    open_date: Optional[date] = None
    close_date: Optional[date] = None
    listing_date: Optional[date] = None
    status: str
    gmp_value: float
    sub_qib: float
    sub_nii: float
    sub_retail: float
    sub_total: float
    fundamental_score: int
    demand_score: int
    risk_score: int
    composite_score: int
    recommendation: str
    confidence_pct: int
    last_updated: datetime

    class Config:
        from_attributes = True

# Stock Schemas
class StockResponse(BaseModel):
    symbol: str
    company_name: str
    sector: Optional[str] = None
    industry: Optional[str] = None
    current_price: float
    market_cap_cr: float
    enterprise_value_cr: float
    pe_ratio: Optional[float] = None
    pb_ratio: Optional[float] = None
    peg_ratio: Optional[float] = None
    ev_ebitda: Optional[float] = None
    roe: Optional[float] = None
    roce: Optional[float] = None
    net_margin_pct: Optional[float] = None
    operating_margin_pct: Optional[float] = None
    debt_cr: float
    cash_cr: float
    debt_equity: float
    interest_coverage: Optional[float] = None
    rev_growth_3y: Optional[float] = None
    profit_growth_3y: Optional[float] = None
    eps_growth_3y: Optional[float] = None

    class Config:
        from_attributes = True

# Portfolio Schemas
class AddHoldingRequest(BaseModel):
    symbol: str
    quantity: int
    price: float
    type: str # BUY, SELL

class PortfolioItem(BaseModel):
    symbol: str
    quantity: int
    average_price: float
    current_price: float
    current_value: float
    invested_value: float
    profit_loss: float
    profit_loss_pct: float

# Calculator Schemas
class SipRequest(BaseModel):
    monthly_investment: float
    years: int
    expected_return: float

class SipResponse(BaseModel):
    invested_amount: float
    wealth_created: float
    total_value: float

class CagrRequest(BaseModel):
    initial_value: float
    final_value: float
    years: float

class EmiRequest(BaseModel):
    loan_amount: float
    interest_rate: float
    tenure_months: int

class IpoProfitRequest(BaseModel):
    ipo_price: float
    lot_size: int
    expected_listing_price: float

# AI Assistant Schemas
class AiChatRequest(BaseModel):
    query: str
    symbol: Optional[str] = None
    ipo_id: Optional[str] = None

class AiChatResponse(BaseModel):
    response: str
    rating: Optional[str] = None
    scores: Optional[dict] = None
