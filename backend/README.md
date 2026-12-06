# Personal AI backend

## Local development

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
# Fill PostgreSQL values and provider keys in .env, then migrate and run:
python -m alembic upgrade head
python -m uvicorn app.main:app --env-file .env --reload --host 127.0.0.1 --port 8004
```

The health endpoint is `GET http://127.0.0.1:8004/health`; API documentation is available at `http://127.0.0.1:8004/docs` while the server runs. Set `DATABASE_URL` or `POSTGRES_PASSWORD` in `backend/.env`; without one of these, the server starts but data endpoints return 503.
Copy `frontend/.env.example` to `frontend/.env` to configure the browser API base URL. The backend database connection can be set with `POSTGRES_HOST`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD`; alternatively, provide a complete `DATABASE_URL`. Database connectivity is available at `GET /api/v1/system/database-health`.

## Central registries

- `app/centralized/routes.py` registers all API routers.
- `app/centralized/endpoints.py` defines canonical API paths.
- `app/centralized/schemas.py` defines request/response validation.
- `app/centralized/models.py` defines SQLAlchemy models and the shared metadata Base.
- `app/centralized/constants.py` defines shared enums.

Assistant messages use the authenticated WebSocket at `/api/v1/assistant/ws`; conversation listing remains an HTTP endpoint. The socket accepts `{ "type": "message", "request_id": "…", "conversation_id": "…", "content": "…" }` and returns an `assistant_message` or `error` event. It calls Groq first and automatically retries with Gemini when Groq returns a rate limit (`429`), a transient service/network failure, or rejects its credentials (`401`/JSON `403`). Gemini requests retry HTTP `503` responses twice with short delays before reporting the failure. Non-JSON `403` responses are treated as upstream gateway blocks, not invalid keys. If Groq is not configured, Gemini is used directly. Configure `GEMINI_API_KEY` in `backend/.env` to enable fallback. Provider keys stay in the backend environment. Assistant conversation history is stored in PostgreSQL.

Run database schema changes with `python -m alembic upgrade head` from `backend/`. The current migration drops the `milestones` table and permanently deletes its data; downgrade recreates an empty table only.
