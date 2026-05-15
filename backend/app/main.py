from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.core.config import settings
from app.db.database import engine, Base
from app.api import api_router
import app.models  # noqa: F401 — ensures all models are registered


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create all tables on startup (use Alembic in production)
    Base.metadata.create_all(bind=engine)
    print(f"✅ {settings.APP_NAME} API started")
    yield
    print("👋 Shutting down")


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description="Multi-department POS and Billing System — FastAPI Backend",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router)


@app.get("/api/health")
def health():
    return {"status": "ok", "app": settings.APP_NAME}
