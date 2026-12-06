"""SQLAlchemy engine and session dependency for the configured PostgreSQL database."""

from collections.abc import Generator

from fastapi import HTTPException
from sqlalchemy import create_engine
from sqlalchemy.exc import NoSuchModuleError, SQLAlchemyError
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import DATABASE_URL

database_setup_error: str | None = None
try:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True) if DATABASE_URL else None
except (ImportError, NoSuchModuleError, SQLAlchemyError) as exc:
    engine = None
    database_setup_error = str(exc)
SessionLocal = (
    sessionmaker(bind=engine, autoflush=False, autocommit=False)
    if engine is not None
    else None
)


def get_db() -> Generator[Session, None, None]:
    if SessionLocal is None:
        if database_setup_error:
            raise HTTPException(
                status_code=503,
                detail="PostgreSQL driver is unavailable. Install backend/requirements.txt and restart the API.",
            )
        raise HTTPException(
            status_code=503,
            detail="Database is not configured. Set DATABASE_URL or PostgreSQL fields in backend/.env.",
        )
    db = SessionLocal()
    try:
        yield db
    except SQLAlchemyError:
        db.rollback()
        raise
    finally:
        db.close()


def initialize_database() -> None:
    """Create missing schema objects; use Alembic for schema changes."""
    if engine is None:
        return
    from app.centralized.models import Base  # import registers all table mappings

    Base.metadata.create_all(bind=engine)
