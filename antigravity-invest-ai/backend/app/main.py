# backend/app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.api import api_router

app = FastAPI(
    title="AntiGravity Invest AI API",
    description="Production-grade API endpoints for Indian stock market and portfolio analysis.",
    version="1.0.0"
)

# CORS Policy configuration (Vercel frontend connection support)
origins = [
    "http://localhost:3000",
    "http://localhost:3002",
    "*"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API routers
app.include_router(api_router, prefix="/api")

@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "service": "AntiGravity Invest AI Backend",
        "version": "1.0.0"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
