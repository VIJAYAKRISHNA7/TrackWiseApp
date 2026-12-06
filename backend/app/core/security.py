"""Small signed-cookie session and password helpers using only the standard library."""

import base64
import hashlib
import hmac
import json
import secrets
import time
from uuid import UUID

from app.core.config import AUTH_SECRET_KEY, AUTH_TOKEN_TTL_SECONDS

PBKDF2_ITERATIONS = 310_000


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt, PBKDF2_ITERATIONS)
    return f"pbkdf2_sha256${PBKDF2_ITERATIONS}${_encode(salt)}${_encode(digest)}"


def verify_password(password: str, encoded: str) -> bool:
    try:
        algorithm, iterations, salt, expected = encoded.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        digest = hashlib.pbkdf2_hmac(
            "sha256", password.encode(), _decode(salt), int(iterations)
        )
        return hmac.compare_digest(_encode(digest), expected)
    except (ValueError, TypeError):
        return False


def create_session_token(user_id: UUID) -> str:
    if not AUTH_SECRET_KEY:
        raise RuntimeError("AUTH_SECRET_KEY is not configured")
    header = _encode(b'{"alg":"HS256","typ":"JWT"}')
    payload = _encode(
        json.dumps(
            {"sub": str(user_id), "exp": int(time.time()) + AUTH_TOKEN_TTL_SECONDS},
            separators=(",", ":"),
        ).encode()
    )
    unsigned = f"{header}.{payload}"
    signature = hmac.new(AUTH_SECRET_KEY.encode(), unsigned.encode(), hashlib.sha256).digest()
    return f"{unsigned}.{_encode(signature)}"


def read_session_token(token: str) -> UUID | None:
    if not AUTH_SECRET_KEY:
        return None
    try:
        header, payload, signature = token.split(".", 2)
        unsigned = f"{header}.{payload}"
        expected = hmac.new(AUTH_SECRET_KEY.encode(), unsigned.encode(), hashlib.sha256).digest()
        if not hmac.compare_digest(_decode(signature), expected):
            return None
        data = json.loads(_decode(payload))
        if int(data["exp"]) <= int(time.time()):
            return None
        return UUID(data["sub"])
    except (ValueError, KeyError, TypeError, json.JSONDecodeError):
        return None


def _encode(value: bytes) -> str:
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


def _decode(value: str) -> bytes:
    return base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
