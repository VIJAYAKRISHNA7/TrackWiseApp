# Project Memory — Current State

This file is the concise, current project state for the coding agent. Keep it accurate after each completed task.

## Product summary

Personal AI Assistant: an assistant-first application for tasks, habits, goals, calendar, notes, and controlled AI-assisted planning.

## Current stage

**Stage:** Documentation and product planning  
**Implementation status:** Not started in this project package  
**Current task:** TASK-0001 — Confirm target user, primary problem, and MVP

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
- [ ] User and competitor research.
- [ ] Technical feasibility and cost review.
- [ ] Architecture and design approval.
- [ ] Repository scaffold.

## In progress

- None.

## Known unknowns

- Final MVP scope and target user validation.
- Desktop-first versus equally balanced mobile experience.
- Final model and inference hardware.
- Hosting and deployment provider.
- Reminder channels.
- Calendar integration scope.
- Memory retention and consent policy details.

## Next steps

1. Complete TASK-0001 through TASK-0005.
2. Approve the stack and architecture.
3. Initialize Git and project skeleton.
4. Begin TASK-0101.

## Update rules

After each task, update:
- Current stage and task.
- Completed tasks.
- In-progress/blocking issues.
- Relevant architecture decisions.
- Next concrete task.

Do not record guesses as completed facts.
