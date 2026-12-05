# Architecture

**Status:** Proposed architecture — confirm before implementation.

## 1. Architecture goals

- Keep core productivity features functional without an LLM.
- Separate UI, API, business rules, persistence, and AI orchestration.
- Make model providers replaceable.
- Enforce authentication, ownership, validation, and approval in backend services.
- Keep agent workflows observable and testable.
- Deliver features as vertical slices.

## 2. Proposed stack

| Layer | Proposed technology | Notes |
|---|---|---|
| Frontend | React jsx + Vite | Existing user familiarity; SPA |
| Styling | Tailwind CSS | Shared design tokens and reusable components |
| Backend | Python + FastAPI | Typed request/response schemas |
| Validation | Pydantic | API and tool input/output validation |
| ORM/migrations | SQLAlchemy + Alembic | Database access and schema changes |
| Database | PostgreSQL | Source of truth for application records |
| Vector search | pgvector (later phase) | Only when semantic memory/RAG is implemented |
| Local inference | Ollama | Configurable local model runtime |
| Agent workflows | LangGraph (later phase) | Stateful workflows, checkpoints, approval |
| Testing | pytest + frontend test runner + Playwright | Unit, integration, and E2E |
| Version control | Git + GitHub | Small commits and feature branches |
| Deployment | To be selected after feasibility/cost review | Preview before production |

Do not install every AI dependency in the initial scaffold. Add dependencies when the corresponding task is approved.

## 3. Logical architecture

```text
Browser
  |
  v
React UI
  |
  v
FastAPI routes
  |
  +--> Authentication / authorization
  |
  +--> Domain services
  |      +--> Task service
  |      +--> Habit service
  |      +--> Goal service
  |      +--> Calendar service
  |      +--> Notes / memory service
  |      +--> Analytics service
  |
  +--> Assistant application service
          |
          +--> Conversation/context service
          +--> Intent and workflow orchestration
          +--> Tool registry
          +--> Approval service
          +--> LLM provider adapter
  |
  v
Repositories / SQLAlchemy
  |
  v
PostgreSQL
```

The LLM can propose a tool call. The backend validates, authorizes, executes, and verifies it.

## 4. Backend layering

### API layer
- Parse HTTP requests.
- Authenticate the caller.
- Validate request schemas.
- Call application services.
- Return documented response schemas and status codes.
- Must not contain complex business logic.

### Service layer
- Enforce domain rules.
- Apply user ownership checks.
- Coordinate transactions.
- Implement task, habit, goal, calendar, memory, and approval behavior.
- Must be callable without an LLM.

### Repository layer
- Encapsulate database queries.
- Use the authenticated user scope.
- Avoid exposing ORM objects directly to the LLM.

### AI layer
- Manage prompts and model adapters.
- Classify intents and extract structured parameters.
- Retrieve only relevant context.
- Orchestrate bounded workflows.
- Request tools through the tool registry.
- Handle model timeouts and invalid outputs.

### Tool layer
- Expose narrow, typed application operations.
- Declare permissions and approval policy.
- Validate inputs and outputs.
- Call domain services; never execute arbitrary SQL.

## 5. Suggested backend folder structure

```text
backend/
  app/
    main.py
    api/
      routes/
      dependencies/
    core/
      config.py
      security.py
      logging.py
    db/
      session.py
      base.py
    models/
    schemas/
    repositories/
    services/
    ai/
      providers/
      prompts/
      orchestration/
      tools/
      memory/
    workers/
  alembic/
  tests/
    unit/
    integration/
  requirements.txt
```

## 6. Suggested frontend folder structure

```text
frontend/
  src/
    app/
    components/
      ui/
      layout/
    features/
      assistant/
      dashboard/
      tasks/
      planner/
      calendar/
      habits/
      goals/
      memory/
      notes/
      analytics/
      settings/
    services/
    hooks/
    types/
    lib/
    utils/
```

## 7. Data flow for assistant requests

1. Frontend sends a message with conversation ID (if continuing).
2. API authenticates the user.
3. Assistant service loads the conversation under that user.
4. Intent/context workflow determines relevant data.
5. Model returns a response or structured tool request.
6. Tool registry validates schema and permission.
7. Approval service pauses when confirmation is required.
8. Domain service performs approved operation in a transaction.
9. Backend verifies the persisted result.
10. Conversation and execution records are saved.
11. Assistant returns a truthful response.

## 8. Cross-cutting architecture rules

- Every user-owned query must be scoped by authenticated user ID.
- Never trust a user ID supplied by the model.
- Never allow the LLM to write directly to the database.
- Use transactions for related writes.
- Use idempotency for retried write operations.
- Keep provider-specific code behind an adapter.
- Store timestamps consistently and display in the user's timezone.
- Do not store secrets in source control.
- Add migrations for schema changes.
- Keep AI execution logs separate from personal memory.
- Manual CRUD must work when AI services are unavailable.

## 9. Deployment topology

Use separate development, preview/staging, and production configuration.

```text
Local development
      |
      v
Feature branch + tests
      |
      v
Preview deployment
      |
      v
QA and security review
      |
      v
Approved merge/release
      |
      v
Production
      |
      v
Monitoring, backups, feedback, iteration
```

Do not select a production hosting provider until database hosting, model inference, secrets, background jobs, cost, and regional requirements have been reviewed.
