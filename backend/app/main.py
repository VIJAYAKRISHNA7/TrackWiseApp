import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SQLAlchemyError
from fastapi import Request
from fastapi.responses import JSONResponse

from app.centralized.routes import api_router
from app.core.config import APP_NAME, CORS_ORIGINS
from app.core.database import DATABASE_URL, initialize_database


@asynccontextmanager
async def lifespan(app: FastAPI):
    if not DATABASE_URL:
        logging.getLogger("milo.database").error(
            "DATABASE_URL is blank. Set DATABASE_URL or POSTGRES_PASSWORD in backend/.env; data endpoints will return 503 until configured."
        )
    try:
        initialize_database()
    except SQLAlchemyError as exc:
        logging.getLogger("milo.database").warning(
            "PostgreSQL schema initialization failed (%s); check the database health endpoint and backend environment.",
            type(exc).__name__,
        )
    yield


app = FastAPI(title=APP_NAME, version="0.1.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(CORS_ORIGINS),
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept"],
)
app.include_router(api_router)


@app.exception_handler(SQLAlchemyError)
async def database_error_handler(request: Request, exc: SQLAlchemyError) -> JSONResponse:
    logging.getLogger("milo.database").warning(
        "Database operation failed (%s).", type(exc).__name__
    )
    return JSONResponse(
        status_code=503,
        content={
            "detail": "PostgreSQL operation failed. Check the database health endpoint, credentials, and schema status."
        },
    )
