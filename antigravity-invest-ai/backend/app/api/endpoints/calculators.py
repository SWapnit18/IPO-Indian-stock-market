# backend/app/api/endpoints/calculators.py
from fastapi import APIRouter
from typing import Dict, Any
from app.schemas.schemas import SipRequest, SipResponse, CagrRequest, EmiRequest, IpoProfitRequest

router = APIRouter()

@router.post("/sip", response_model=SipResponse)
def calculate_sip(req: SipRequest) -> Dict[str, Any]:
    monthly = req.monthly_investment
    r = (req.expected_return / 100) / 12
    n = req.years * 12
    
    # SIP compounding formula: M = P * [ ( (1 + i)^n - 1 ) / i ] * (1 + i)
    total_value = monthly * (((1 + r) ** n - 1) / r) * (1 + r)
    invested = monthly * n
    wealth = total_value - invested
    
    return {
        "invested_amount": round(invested, 2),
        "wealth_created": round(wealth, 2),
        "total_value": round(total_value, 2)
    }

@router.post("/cagr")
def calculate_cagr(req: CagrRequest) -> Dict[str, Any]:
    cagr = ((req.final_value / req.initial_value) ** (1 / req.years) - 1) * 100
    return {"cagr_pct": round(cagr, 2)}

@router.post("/emi")
def calculate_emi(req: EmiRequest) -> Dict[str, Any]:
    p = req.loan_amount
    r = (req.interest_rate / 100) / 12
    n = req.tenure_months
    
    # EMI compound repayment formula: E = P * r * (1 + r)^n / [ (1 + r)^n - 1 ]
    emi = p * r * ((1 + r) ** n) / (((1 + r) ** n) - 1)
    total_payable = emi * n
    total_interest = total_payable - p
    
    return {
        "monthly_emi": round(emi, 2),
        "total_interest": round(total_interest, 2),
        "total_payable": round(total_payable, 2)
    }

@router.post("/ipo-profit")
def calculate_ipo_profit(req: IpoProfitRequest) -> Dict[str, Any]:
    cost = req.ipo_price * req.lot_size
    listing_value = req.expected_listing_price * req.lot_size
    profit = listing_value - cost
    pct = ((req.expected_listing_price - req.ipo_price) / req.ipo_price) * 100
    
    return {
        "invested_amount": cost,
        "listing_value": listing_value,
        "profit_loss": round(profit, 2),
        "profit_loss_pct": f"{round(pct, 2)}%"
    }
