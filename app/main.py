import logging
from fastapi import FastAPI,HTTPException
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from app.db.session import engine
from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.issues import router as issues_router
from app.routes.extra import router as extra_router
from fastapi.middleware.cors import CORSMiddleware

logger=logging.getLogger(__name__)

app=FastAPI(
    title="Civic Track",
    description="Public issue reporting and resolution platform",
    version="1.0.0"
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://civic-track-lvmy.netlify.app/",
    ],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(auth_router)


app.include_router(extra_router)

app.include_router(issues_router)

app.include_router(users_router)
@app.get("/")
def root():
    return {
        "message":"Welcome to CivicTrack API"
        }

@app.get("/health")
def health_check():
    return {
        "status":"healty"
    }

@app.get("/health/db")
def database_health_check():

    try:
        with engine.connect() as connection:
            connection.execute(text("SELECT 1"))
        return {
            "database":"connected",
            "status":"healthy"
        }
    except SQLAlchemyError:
        logging.exception("Database health check failed")
        raise HTTPException(
            status_code=503,
            detail="Database connection unavailable"
        )

