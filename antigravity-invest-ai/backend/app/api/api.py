# backend/app/api/api.py
from fastapi import APIRouter
from app.api.endpoints import market, ipo, stock, portfolio, calculators, ai_analyst

api_router = APIRouter()

api_router.include_router(market.router, prefix="/market", tags=["market"])
api_router.include_router(ipo.router, prefix="/ipos", tags=["ipos"])
api_router.include_router(stock.router, prefix="/stocks", tags=["stocks"])
api_router.include_router(portfolio.router, prefix="/portfolio", tags=["portfolio"])
api_router.include_router(calculators.router, prefix="/calculators", tags=["calculators"])
api_router.include_router(ai_analyst.router, prefix="/ai-analyst", tags=["ai-analyst"])
