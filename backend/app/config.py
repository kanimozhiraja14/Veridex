import os
import secrets
from pathlib import Path
from pydantic_settings import BaseSettings

BASE_DIR = Path(__file__).resolve().parent.parent

class Settings(BaseSettings):
    APP_NAME: str = "VERIDEX"
    APP_SUBTITLE: str = "AI-Powered Forensic Identity Screening & Risk Intelligence Platform"
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    
    # Security & Auth
    SECRET_KEY: str = os.getenv("SECRET_KEY") or secrets.token_urlsafe(32)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Default Demo Officer
    DEMO_OFFICER_USERNAME: str = os.getenv("DEMO_OFFICER_USERNAME", "demo_officer")
    DEMO_OFFICER_PASSWORD: str = os.getenv("DEMO_OFFICER_PASSWORD", "demo123")
    DEMO_OFFICER_NAME: str = "Chief Officer Elena Rostova"
    DEMO_OFFICER_ROLE: str = "Border Control Officer"
    
    # Database
    POSTGRES_URL: str = os.getenv("DATABASE_URL", "postgresql://veridex:veridex123@localhost:5432/veridex_db")
    SQLITE_URL: str = f"sqlite:///{BASE_DIR / 'veridex.db'}"
    
    # Neo4j
    NEO4J_URI: str = os.getenv("NEO4J_URI", "bolt://localhost:7687")
    NEO4J_USER: str = os.getenv("NEO4J_USER", "neo4j")
    NEO4J_PASSWORD: str = os.getenv("NEO4J_PASSWORD", "veridex123")
    
    # Storage
    UPLOAD_DIR: Path = BASE_DIR / "uploads"
    DEMO_ASSETS_DIR: Path = BASE_DIR / "demo_assets"
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
settings.DEMO_ASSETS_DIR.mkdir(parents=True, exist_ok=True)
