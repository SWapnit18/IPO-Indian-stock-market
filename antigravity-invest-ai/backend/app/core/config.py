# backend/app/core/config.py
from pydantic_settings import BaseSettings
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "AntiGravity Invest AI"
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/antigravity_invest"
    SECRET_KEY: str = "generate_a_random_jwt_signing_key_here"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    OPENAI_API_KEY: Optional[str] = None
    FINNHUB_API_KEY: Optional[str] = None

    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
