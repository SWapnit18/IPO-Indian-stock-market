# backend/app/api/endpoints/stock.py
from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any

router = APIRouter()

@router.get("/search")
def search_stocks(q: str) -> List[Dict[str, Any]]:
    # Simple search mockup
    stocks = [
        {"symbol": "RELIANCE", "company_name": "Reliance Industries Ltd", "industry": "Energy / Retail"},
        {"symbol": "TCS", "company_name": "Tata Consultancy Services Ltd", "industry": "Information Technology"},
        {"symbol": "TATASTEEL", "company_name": "Tata Steel Ltd", "industry": "Metal & Mining"}
    ]
    if q:
        keyword = q.lower()
        return [s for s in stocks if keyword in s["symbol"].lower() or keyword in s["company_name"].lower()]
    return stocks

@router.get("/{symbol}")
def get_stock_detail(symbol: str) -> Dict[str, Any]:
    # Detail search validation
    if symbol.upper() == "RELIANCE":
        return {
            "symbol": "RELIANCE",
            "company_name": "Reliance Industries Ltd",
            "overview": {
                "current_price": 2910.20,
                "market_cap_cr": 1968500.0,
                "enterprise_value_cr": 2145000.0,
                "sector": "Energy & Conglomerate",
                "industry": "Oil, Gas, Retail & Telecom"
            },
            "valuation": {
                "pe_ratio": 26.8,
                "pb_ratio": 2.45,
                "peg_ratio": 1.82,
                "ev_ebitda": 15.4
            },
            "profitability": {
                "roe": "11.2%",
                "roce": "12.4%",
                "net_margin": "8.8%",
                "operating_margin": "14.2%"
            },
            "financial_strength": {
                "debt_cr": 320000.0,
                "cash_cr": 142000.0,
                "debt_equity": 0.45,
                "interest_coverage": 4.82
            },
            "growth": {
                "revenue_growth": "+12.4%",
                "profit_growth": "+9.8%",
                "eps_growth": "+8.9%"
            },
            "shareholding": {
                "quarters": ["Q2_2025", "Q3_2025", "Q4_2025", "Q1_2026"],
                "promoters": [50.39, 50.39, 50.39, 50.39],
                "fii": [22.10, 21.85, 22.05, 22.15],
                "dii": [16.42, 16.60, 16.52, 16.48],
                "public": [11.09, 11.16, 11.04, 10.98]
            },
            "results": {
                "quarterly": [
                    {"quarter": "Q1_2026", "revenue_cr": 224500.0, "profit_cr": 18900.0, "eps": 27.90},
                    {"quarter": "Q4_2025", "revenue_cr": 218900.0, "profit_cr": 17850.0, "eps": 26.30}
                ],
                "annual": [
                    {"year": 2025, "revenue_cr": 890400.0, "profit_cr": 69700.0, "cash_flow_cr": 72500.0},
                    {"year": 2024, "revenue_cr": 834200.0, "profit_cr": 64800.0, "cash_flow_cr": 68000.0}
                ]
            }
        }
    raise HTTPException(status_code=404, detail="Stock details not found.")
