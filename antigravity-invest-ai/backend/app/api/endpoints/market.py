# backend/app/api/endpoints/market.py
from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter()

@router.get("/overview")
def get_market_overview() -> Dict[str, Any]:
    # Mock real-time market data matching Nifty, Sensex indices
    return {
        "indices": [
            {"name": "Nifty 50", "value": "22,460.50", "change": "+145.30", "change_pct": "+0.65%"},
            {"name": "Sensex", "value": "73,910.45", "change": "+480.12", "change_pct": "+0.65%"},
            {"name": "Bank Nifty", "value": "47,820.10", "change": "-112.45", "change_pct": "-0.23%"},
            {"name": "India VIX", "value": "14.25", "change": "-0.45", "change_pct": "-3.06%"}
        ],
        "market_breadth": {
            "advance_decline": {"advances": 1420, "declines": 850, "unchanged": 110},
            "top_gainers": [
                {"symbol": "TATASTEEL", "name": "Tata Steel", "price": "148.50", "change": "+5.45", "change_pct": "+3.81%"},
                {"symbol": "RELIANCE", "name": "Reliance Industries", "price": "2,910.20", "change": "+72.30", "change_pct": "+2.55%"},
                {"symbol": "ITC", "name": "ITC Ltd", "price": "428.15", "change": "+8.90", "change_pct": "+2.12%"}
            ],
            "top_losers": [
                {"symbol": "HDFCBANK", "name": "HDFC Bank Ltd", "price": "1,442.10", "change": "-28.45", "change_pct": "-1.93%"},
                {"symbol": "TCS", "name": "TCS Ltd", "price": "3,895.00", "change": "-54.20", "change_pct": "-1.37%"},
                {"symbol": "INFY", "name": "Infosys Ltd", "price": "1,520.40", "change": "-18.90", "change_pct": "-1.23%"}
            ]
        },
        "institutional_activity": {
            "date": "2026-08-21",
            "fii_net_cr": "+1,420.50", # FII buying
            "dii_net_cr": "+840.10"   # DII buying
        },
        "ai_market_mood": {
            "mood": "Bullish",
            "confidence_pct": 78,
            "rationale": "High FII net inflows, declining volatility index (VIX), and positive technical momentum in mainboard indices support a strong bullish bias."
        }
    }
