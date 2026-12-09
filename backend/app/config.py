import os
from functools import lru_cache
from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "CanvaVault API"
    database_url: str = os.getenv("DATABASE_URL", "sqlite:///./canvavault.db")
    jwt_secret: str = os.getenv("JWT_SECRET", "canvavault-dev-secret-change-in-production-32bytes")
    jwt_algorithm: str = "HS256"
    jwt_exp_minutes: int = int(os.getenv("JWT_EXP_MINUTES", "10080"))  # 7 days
    stripe_secret_key: str = os.getenv("STRIPE_SECRET_KEY", "")
    stripe_webhook_secret: str = os.getenv("STRIPE_WEBHOOK_SECRET", "whsec_canvavault_local_dev_secret")
    whop_webhook_secret: str = os.getenv("WHOP_WEBHOOK_SECRET", "whsec_whop_canvavault_dev_secret")
    frontend_url: str = os.getenv("FRONTEND_URL", "http://localhost:5173")
    cors_origins: str = os.getenv("CORS_ORIGINS", "")
    cors_origin_regex: str = os.getenv("CORS_ORIGIN_REGEX", "")
    resend_api_key: str = os.getenv("RESEND_API_KEY", "")
    support_email: str = os.getenv("SUPPORT_EMAIL", "support@canvavault.io")
    currency: str = "USD"


@lru_cache
def get_settings() -> Settings:
    return Settings()
