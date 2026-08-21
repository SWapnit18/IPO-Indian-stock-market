# backend/app/api/endpoints/ipo.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from app.core.database import get_db
from app.models.models import Ipo

router = APIRouter()

@router.get("/")
def get_ipos(db: Session = Depends(get_db)) -> List[Dict[str, Any]]:
    # Query database for all active IPOs
    ipos = db.query(Ipo).order_on(Ipo.open_date.desc()).all() if False else []
    
    # Static fallback mockup datasets for MVP
    return [
        {
            "id": "speciality-medicines",
            "name": "Speciality Medicines Ltd",
            "symbol": "SPML",
            "price_low": 117.00,
            "price_high": 124.00,
            "lot_size": 1000,
            "issue_size_cr": 45.0,
            "open_date": "2026-03-20",
            "close_date": "2026-03-24",
            "listing_date": "2026-03-30",
            "status": "open",
            "gmp_value": 18.00,
            "sub_retail": 4.12,
            "sub_nii": 6.85,
            "sub_qib": 10.42,
            "sub_total": 7.15,
            "composite_score": 75,
            "recommendation": "APPLY"
        },
        {
            "id": "central-mine",
            "name": "Central Mine Planning and Design Institute",
            "symbol": "CMPDI",
            "price_low": 163.00,
            "price_high": 171.00,
            "lot_size": 80,
            "issue_size_cr": 850.0,
            "open_date": "2026-03-20",
            "close_date": "2026-03-24",
            "listing_date": "2026-03-31",
            "status": "open",
            "gmp_value": 25.00,
            "sub_retail": 1.25,
            "sub_nii": 0.95,
            "sub_qib": 2.40,
            "sub_total": 1.82,
            "composite_score": 68,
            "recommendation": "APPLY"
        },
        {
            "id": "powerica",
            "name": "Powerica Ltd",
            "symbol": "POWERICA",
            "price_low": 520.00,
            "price_high": 548.00,
            "lot_size": 27,
            "issue_size_cr": 1240.0,
            "open_date": "2026-03-24",
            "close_date": "2026-03-27",
            "listing_date": "2026-04-03",
            "status": "upcoming",
            "gmp_value": 0.00,
            "sub_retail": 0.00,
            "sub_nii": 0.00,
            "sub_qib": 0.00,
            "sub_total": 0.00,
            "composite_score": 45,
            "recommendation": "NEUTRAL"
        }
    ]

@router.get("/{id}")
def get_ipo_detail(id: str, db: Session = Depends(get_db)) -> Dict[str, Any]:
    # Dynamic detail routing
    if id == "speciality-medicines":
        return {
            "id": "speciality-medicines",
            "name": "Speciality Medicines Ltd",
            "symbol": "SPML",
            "overview": {
                "business_description": "Speciality Medicines Limited engages in the procurement, distribution, and warehousing of Active Pharmaceutical Ingredients (APIs) and specialty formulations across India. They serve major pharmaceutical companies by providing certified raw materials.",
                "industry": "Pharmaceuticals & Healthcare",
                "competitors": ["Aarti Drugs", "Neuland Labs", "Solara Active"],
                "promoters": ["Dr. Rajesh Patel", "Mrs. Neha Patel"]
            },
            "financials": {
                "years": [2022, 2023, 2024, 2025, 2026],
                "revenue": [24.5, 38.2, 55.4, 78.1, 114.8],
                "profit": [1.8, 3.2, 5.1, 7.9, 14.8],
                "ebitda": [3.1, 5.2, 8.4, 12.1, 22.5],
                "eps": [1.80, 3.20, 5.10, 7.90, 14.80],
                "net_worth": [12.0, 15.2, 20.3, 28.2, 43.0],
                "cash_flow": [0.8, 1.4, 2.1, 3.8, 5.4]
            },
            "ratios": {
                "roe": "34.4%",
                "roce": "28.5%",
                "debt_equity": "0.24",
                "pat_margin": "12.8%",
                "ebitda_margin": "19.6%"
            },
            "risk_analysis": {
                "industry_risk": "High regulatory oversight on pharmaceutical factories.",
                "debt_risk": "Low leverage with safe interest coverage.",
                "regulatory_risk": "Strict environmental rules governing API chemical waste disposal.",
                "litigation_risk": "No major pending litigation issues reported in the prospectus."
            },
            "ai_score": {
                "fundamental_score": 85,
                "demand_score": 75,
                "risk_score": 24, # low is good
                "overall_score": 78,
                "rating": "Strong Apply",
                "confidence_pct": 82
            }
        }
    
    raise HTTPException(status_code=404, detail="IPO details not found.")
