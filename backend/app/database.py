import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.config import settings

logger = logging.getLogger("veridex.database")
Base = declarative_base()

# Attempt to connect to PostgreSQL; fallback cleanly to SQLite
engine = None
using_sqlite_fallback = False

try:
    # Try PostgreSQL first
    test_engine = create_engine(settings.POSTGRES_URL, pool_pre_ping=True, connect_args={"connect_timeout": 3})
    with test_engine.connect() as conn:
        logger.info("Successfully connected to primary PostgreSQL database.")
    engine = test_engine
except Exception as e:
    logger.warning(f"PostgreSQL connection failed ({e}). Gracefully falling back to local SQLite database: {settings.SQLITE_URL}")
    using_sqlite_fallback = True
    engine = create_engine(settings.SQLITE_URL, connect_args={"check_same_thread": False})

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
