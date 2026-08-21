# backend/app/api/endpoints/portfolio.py
from fastapi import APIRouter
from typing import Dict, Any

router = APIRouter()

@router.get("/")
def get_portfolio() -> Dict[str, Any]:
    # Mock portfolio aggregates and return percentages
    return {
        "portfolio_value": "₹3,42,850.00",
        "total_invested": "₹2,95,000.00",
        "profit_loss": "+₹47,850.00",
        "profit_loss_pct": "+16.22%",
        "xirr_pct": "18.45%",
        "holdings": [
            {
                "symbol": "RELIANCE",
                "name": "Reliance Industries Ltd",
                "quantity": 50,
                "average_price": 2720.00,
                "current_price": 2910.20,
                "invested_value": 136000.00,
                "current_value": 145510.00,
                "profit_loss": "+9,510.00",
                "profit_loss_pct": "+6.99%"
            },
            {
                "symbol": "TCS",
                "name": "Tata Consultancy Services Ltd",
                "quantity": 40,
                "average_price": 3750.00,
                "current_price": 3895.00,
                "invested_value": 150000.00,
                "current_value": 155800.00,
                "profit_loss": "+5,800.00",
                "profit_loss_pct": "+3.87%"
            }
        ],
        "sector_allocation": [
            {"sector": "Energy", "percentage": 43.5},
            {"sector": "Information Technology", "percentage": 45.4},
            {"sector": "Cash / Liquid Fund", "percentage": 11.1}
        ],
        "performers": {
            "top": {"symbol": "RELIANCE", "change": "+6.99%"},
            "worst": {"symbol": "TCS", "change": "+3.87%"}
        }
    }
