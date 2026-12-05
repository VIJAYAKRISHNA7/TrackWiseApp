# Personal AI Assistant

A personal assistant application that helps an individual organize tasks, schedules, habits, goals, notes, and personal knowledge through natural-language interaction.

## Product principle

The AI assistant is the primary interaction layer. Tasks, habits, goals, calendar, notes, memory, and analytics are capabilities exposed through authenticated application services and controlled tools.

The LLM does not directly access the database and cannot bypass application permissions.

## Current project status

See [`docs/MEMORY.md`](docs/MEMORY.md) for the current implementation state and [`docs/TASKS.md`](docs/TASKS.md) for the prioritized backlog.

## Documentation map

| File | Purpose |
|---|---|
| `docs/PRD.md` | What we are building and why |
| `docs/ARCHITECTURE.md` | System architecture and boundaries |
| `docs/DESIGN.md` | Visual and interaction requirements |
| `docs/RULES.md` | Project-wide AI coding rules |
| `docs/TASKS.md` | Small, ordered implementation tasks |
| `docs/DECISIONS.md` | Permanent technical decisions |
| `docs/MEMORY.md` | Current project state |
| `docs/TEST_PLAN.md` | Functional, AI, and release testing |
| `docs/SECURITY.md` | Security and privacy requirements |
| `docs/AI_ASSISTANT_SPEC.md` | Assistant behavior and conversation lifecycle |
| `docs/AGENT_WORKFLOWS.md` | Agent roles, orchestration, and state |
| `docs/TOOL_CATALOG.md` | Tool contracts and permissions |
| `docs/DATA_MODEL.md` | Initial entities and relationships |
| `docs/RELEASE_CHECKLIST.md` | Preview, QA, production, and monitoring |
| `docs/RESEARCH_LOG.md` | User, competitor, and feasibility research |

## Recommended first release (MVP)

- User registration, login, logout, and protected workspace.
- Dashboard with real user data.
- Task CRUD and completion.
- Habit CRUD and completion history.
- Goal CRUD and milestones.
- Calendar view and event CRUD.
- AI chat with conversation history.
- Read-only AI tools, followed by carefully approved write tools.
- In-app notifications.
- Basic tests, security checks, and preview deployment.

## Explicitly out of scope for MVP

- Fully autonomous actions without user approval.
- Multi-agent free-for-all or agents with unrestricted tools.
- Payments, social network, public community, or marketplace.
- Native mobile applications.
- External email/calendar integrations unless separately researched and approved.
- Medical, financial, legal, or mental-health decision-making.
- Claims that the assistant can reliably infer emotions, personality, or hidden user traits.

## Development workflow

Follow the guide's sequence. Do not jump from idea directly to AI-generated code or production deployment.

1. Define problem, user, outcome, MVP, and out-of-scope items.
2. Research users, alternatives, technical feasibility, APIs, hosting, and cost.
3. Confirm product requirements.
4. Confirm stack and architecture.
5. Define the design system and project rules.
6. Break work into small tasks.
7. Set up environment and Git.
8. Implement one vertical user flow at a time.
9. Test, review, fix, and commit each completed feature.
10. Deploy to preview, perform QA, then deploy to production.
11. Monitor, collect feedback, and update documentation.

## How to start with an AI coding agent

Paste this instruction before asking it to implement anything:

> Read `README.md` and all relevant files in `docs/`, especially `PRD.md`, `ARCHITECTURE.md`, `DESIGN.md`, `RULES.md`, `TASKS.md`, `TEST_PLAN.md`, and `SECURITY.md`. Do not modify files or write code yet. Summarize the product, architecture, current project status, constraints, and the next incomplete task. Identify ambiguities and propose a small implementation plan for that task. Wait for my approval.

## Local setup

The exact commands depend on the chosen project scaffold. See `ARCHITECTURE.md` and `.env.example`. Never commit real secrets.

## Definition of done

A feature is done only when its acceptance criteria are met, relevant tests pass, authorization and error states are checked, the implementation is reviewed, and project documentation/status is updated.
