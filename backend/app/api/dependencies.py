from uuid import UUID

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.centralized.models import User
from app.core.database import get_db
from app.core.security import read_session_token


def get_current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get("milo_session")
    user_id: UUID | None = read_session_token(token) if token else None
    if user_id is None:
        authorization = request.headers.get("Authorization", "")
        if authorization.lower().startswith("bearer "):
            user_id = read_session_token(authorization[7:].strip())
    if user_id is None:
        raise HTTPException(status_code=401, detail="Please sign in to continue.")
    user = db.get(User, user_id)
    if user is None:
        raise HTTPException(status_code=401, detail="Your session is no longer valid.")
    return user
