# Project Memory — Current State

This file is the concise, current project state for the coding agent. Keep it accurate after each completed task.

## Product summary

Personal AI Assistant: an assistant-first application for tasks, habits, goals, calendar, notes, and controlled AI-assisted planning.

## Current stage

**Stage:** Responsive UI screen implementation
**Implementation status:** Centralized responsive shell and reference-matched module screen previews implemented; persistence/auth not configured
**Current task:** TASK-0301 — Connect dashboard and module views to owner-scoped API data

## Approved direction

- Assistant is the central conversational interface.
- Core productivity features must also work manually.
- LLMs do not access the database directly.
- Backend services validate and execute all operations.
- Important and destructive changes require approval.
- Build one small vertical slice at a time.
- Use the PDF's full workflow: research, define, document, plan, implement, test, review, preview, QA, production, monitor, iterate.

## Proposed stack (not yet final)

- Frontend: React + TypeScript + Vite.
- Backend: Python + FastAPI.
- Database: PostgreSQL.
- ORM/migrations: SQLAlchemy + Alembic.
- Local model runtime: Ollama.
- Agent orchestration: LangGraph in a later phase.
- Testing: pytest, frontend tests, Playwright.

Confirm compatibility, hardware, hosting, and cost before treating this stack as final.

## Completed

- [x] Initial product documentation package created.
- [x] Centralized frontend route, navigation, endpoint, and API action registries scaffolded.
- [x] Centralized backend route registration, endpoint, schema, constants, and SQLAlchemy model registries scaffolded.
- [x] Desktop grouped sidebar and mobile bottom navigation/More sheet scaffolded.
- [x] UI screen inventory and module API/data map documented in `docs/UI_ARCHITECTURE_PLAN.md`.
- [x] Reference-themed previews implemented for Dashboard, Assistant, My Day, Todos, Habits, Calendar & Planner, Goals, Milestones, Progress Tracking, AI Planning, AI Insights, Analytics, Notifications, Profile, and Settings.
- [x] Screen modules and styles formatted; screens split into focused modules with shared primitives.
- [x] Local frontend/backend setup notes, environment examples, CORS development configuration, and generated-file ignores added.
- [ ] User and competitor research.
- [ ] Technical feasibility and cost review.
- [ ] Architecture and design approval.
- [ ] Repository scaffold.

## In progress

- UI previews include clearly labeled illustrative records in a few screens; API persistence and authentication remain unconfigured.

## Known unknowns

- Final MVP scope and target user validation.
- Desktop-first versus equally balanced mobile experience.
- Final model and inference hardware.
- Hosting and deployment provider.
- Reminder channels.
- Calendar integration scope.
- Memory retention and consent policy details.

## Next steps

1. Resolve auth/session provider and database/migration setup.
2. Add owner-scoped repositories and module services.
3. Connect Todos and Dashboard as the first persisted vertical slices.
4. Replace illustrative preview content with user-owned API data.

## Update rules

After each task, update:
- Current stage and task.
- Completed tasks.
- In-progress/blocking issues.
- Relevant architecture decisions.
- Next concrete task.

Do not record guesses as completed facts.
