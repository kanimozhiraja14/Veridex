import cv2
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.config import settings
from app.database import using_sqlite_fallback
from app.services.seed_data import init_db
from app.routers import auth, cases, documents, face, verification, audit, demo

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database schemas and synthetic demo assets
    init_db()
    yield

app = FastAPI(
    title=settings.APP_NAME,
    description=settings.APP_SUBTITLE,
    version="1.0.0",
    lifespan=lifespan
)

# CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded and demo asset files statically
app.mount("/uploads", StaticFiles(directory=str(settings.UPLOAD_DIR)), name="uploads")
app.mount("/demo_assets", StaticFiles(directory=str(settings.DEMO_ASSETS_DIR)), name="demo_assets")

# Include API Routers
app.include_router(auth.router)
app.include_router(cases.router)
app.include_router(documents.router)
app.include_router(face.router)
app.include_router(verification.router)
app.include_router(audit.router)
app.include_router(demo.router)

@app.get("/")
def root_status():
    return {
        "platform": settings.APP_NAME,
        "tagline": settings.APP_SUBTITLE,
        "status": "ONLINE",
        "database": "SQLite (Zero-Downtime Fallback)" if using_sqlite_fallback else "PostgreSQL",
        "opencv_version": cv2.__version__,
        "demo_officer_account": settings.DEMO_OFFICER_USERNAME,
        "demo_modes": ["VERIFIED CASE", "SUSPICIOUS CASE"]
    }
