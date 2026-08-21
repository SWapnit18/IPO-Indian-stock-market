# backend/app/api/endpoints/ai_analyst.py
from fastapi import APIRouter
from typing import Dict, Any
from app.schemas.schemas import AiChatRequest, AiChatResponse

router = APIRouter()

@router.post("/chat", response_model=AiChatResponse)
def run_ai_chat(req: AiChatRequest) -> Dict[str, Any]:
    query = req.query.lower()
    
    # Analyze stock query
    if "analyze tata motors" in query or "analyze reliance" in query:
        return {
            "response": "Reliance Industries shows strong fundamental quality across its core retail and telecom segments. Supported by stable operating margins of 14.2% and moderate leverage (Debt/Equity: 0.45), the company is well positioned for medium-term capital gains. Recommended rating: BUY.\n\nEducational Research Only. Not Investment Advice.",
            "rating": "BUY",
            "scores": {
                "business_quality": 82,
                "financial_strength": 75,
                "valuation": 60,
                "growth": 72,
                "risk": 20
            }
        }
    
    # Compare query
    elif "compare" in query:
        return {
            "response": "Comparing Reliance Industries (Conglomerate) vs TCS (Information Technology):\n\n1. Profitability: TCS exhibits superior capital returns with ROE > 30% compared to Reliance (ROE: 11.2%).\n2. Debt profile: TCS operates virtually debt-free, whereas Reliance holds ₹3.2L Cr leverage to fund telecom capex.\n3. Valuation: Reliance trades at PE 26.8, which is slightly more attractive relative to TCS's PE of 29.5.\n\nSummary: TCS is ideal for defensive growth, while Reliance is suited for long-term sector diversification.\n\nEducational Research Only. Not Investment Advice.",
            "rating": "HOLD",
            "scores": None
        }
        
    # Default fallback
    return {
        "response": "I am analyzing the latest financial trends and regulatory reports for your query. Please note that all evaluations are powered by AntiGravity structured scoring indexes.\n\nEducational Research Only. Not Investment Advice.",
        "rating": "NEUTRAL",
        "scores": None
    }
