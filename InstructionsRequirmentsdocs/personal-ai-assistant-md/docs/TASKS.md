# Development Tasks

**Rule:** Build one small task at a time. Each task should be understandable, testable, and preferably deliver a vertical slice.

Statuses: `TODO`, `IN_PROGRESS`, `BLOCKED`, `DONE`.

## Phase 0 — Product and research

- [ ] TASK-0001 Confirm target user, primary problem, and MVP.
- [ ] TASK-0002 Research comparable personal assistant/productivity products.
- [ ] TASK-0003 Review official documentation and feasibility for selected stack.
- [ ] TASK-0004 Confirm hosting, model inference, database, and expected costs.
- [ ] TASK-0005 Approve PRD, architecture, and design direction.

## Phase 1 — Project setup

- [x] TASK-0101 Create initial frontend and backend project skeletons (auth/storage wiring remains open).
- [ ] TASK-0102 Initialize Git and remote repository.
- [ ] TASK-0103 Configure frontend linting, type checking, and test runner.
- [ ] TASK-0104 Configure FastAPI, Pydantic, SQLAlchemy, and Alembic.
- [ ] TASK-0105 Add environment configuration and `.env.example`.
- [x] TASK-0106 Add health-check endpoint and basic application shell.
- [ ] TASK-0107 Document local setup and verify a clean local run.

## Phase 2 — Authentication and user foundation

- [ ] TASK-0201 Implement registration.
- [ ] TASK-0202 Implement login/logout/session strategy.
- [ ] TASK-0203 Implement protected frontend routes.
- [ ] TASK-0204 Implement current-user endpoint.
- [ ] TASK-0205 Add user preferences and timezone.
- [ ] TASK-0206 Test authentication and cross-user isolation.

## Phase 3 — Core productivity vertical slices

### Dashboard
- [ ] TASK-0301 Build dashboard layout and real-data summary API.
- [ ] TASK-0302 Add loading, empty, error, and responsive states.

### Tasks
- [ ] TASK-0311 Create task database model and migration.
- [ ] TASK-0312 Implement task service and ownership checks.
- [ ] TASK-0313 Implement task API schemas and endpoints.
- [ ] TASK-0314 Build task list and filters.
- [ ] TASK-0315 Build create/edit task flow.
- [ ] TASK-0316 Implement complete/reopen/delete flows.
- [ ] TASK-0317 Add task unit, integration, and E2E tests.

### Habits
- [ ] TASK-0321 Create habit and completion models.
- [ ] TASK-0322 Implement habit services and recurrence validation.
- [ ] TASK-0323 Implement habit APIs.
- [ ] TASK-0324 Build habit list and create/edit flow.
- [ ] TASK-0325 Implement completion history.
- [ ] TASK-0326 Add habit tests.

### Goals
- [ ] TASK-0331 Create goal and milestone models.
- [ ] TASK-0332 Implement goal/milestone services and APIs.
- [ ] TASK-0333 Build goal list and detail screens.
- [ ] TASK-0334 Link tasks to goals/milestones.
- [ ] TASK-0335 Define and test progress calculation.

### Calendar
- [ ] TASK-0341 Create calendar event model and migration.
- [ ] TASK-0342 Implement event CRUD and timezone handling.
- [ ] TASK-0343 Build day/week/month calendar views.
- [ ] TASK-0344 Implement conflict detection.
- [ ] TASK-0345 Add calendar tests.

## Phase 4 — AI assistant foundation

- [ ] TASK-0401 Define assistant request/response schemas.
- [ ] TASK-0402 Add configurable LLM provider adapter.
- [ ] TASK-0403 Connect selected local model runtime.
- [ ] TASK-0404 Implement conversation persistence.
- [ ] TASK-0405 Build assistant chat UI.
- [ ] TASK-0406 Implement safe general conversation fallback.
- [ ] TASK-0407 Add model timeout and unavailable states.
- [ ] TASK-0408 Test prompt handling and conversation ownership.

## Phase 5 — Controlled tools

- [ ] TASK-0501 Define tool registry and typed tool contracts.
- [ ] TASK-0502 Implement read-only task tools.
- [ ] TASK-0503 Implement read-only habit, goal, and calendar tools.
- [ ] TASK-0504 Implement structured intent/parameter extraction.
- [ ] TASK-0505 Implement create-task proposal and approval flow.
- [ ] TASK-0506 Implement approved task creation and result verification.
- [ ] TASK-0507 Add idempotency and tool execution logs.
- [ ] TASK-0508 Add tool permission and prompt-injection tests.
- [ ] TASK-0509 Add selected habit/goal/calendar write tools only after policy review.

## Phase 6 — Memory and planning

- [ ] TASK-0601 Define memory categories, consent, retention, and deletion rules.
- [ ] TASK-0602 Implement structured memory CRUD and user controls.
- [ ] TASK-0603 Implement relevant memory retrieval.
- [ ] TASK-0604 Evaluate whether vector search is needed; add pgvector only if justified.
- [ ] TASK-0605 Implement daily plan proposal.
- [ ] TASK-0606 Add schedule validation and conflict reporting.
- [ ] TASK-0607 Implement plan approval and persistence.
- [ ] TASK-0608 Add plan-versus-actual reporting.

## Phase 7 — Advanced agent workflows

- [ ] TASK-0701 Define workflow state and persistence.
- [ ] TASK-0702 Implement bounded supervisor workflow.
- [ ] TASK-0703 Add task planning workflow.
- [ ] TASK-0704 Add habit analysis workflow.
- [ ] TASK-0705 Add goal planning workflow.
- [ ] TASK-0706 Add verification workflow.
- [ ] TASK-0707 Add checkpoint/resume and cancellation behavior.
- [ ] TASK-0708 Evaluate proactive workflows with explicit user settings.

## Phase 8 — Release readiness

- [ ] TASK-0801 Complete functional and E2E test coverage.
- [ ] TASK-0802 Perform security and privacy review.
- [ ] TASK-0803 Review accessibility and responsive layouts.
- [ ] TASK-0804 Add logging, error tracking, and monitoring.
- [ ] TASK-0805 Configure backups and recovery procedure.
- [ ] TASK-0806 Deploy preview environment.
- [ ] TASK-0807 Complete preview QA checklist.
- [ ] TASK-0808 Approve production configuration and deployment.
- [ ] TASK-0809 Perform live production QA.
- [ ] TASK-0810 Document known issues and post-release improvements.

## Task workflow

For each task:

1. Read relevant docs and inspect the code.
2. Explain the smallest implementation plan.
3. Identify files, dependencies, data changes, and risks.
4. Wait for approval when the task is large or risky.
5. Implement only the task.
6. Run relevant tests and checks.
7. Review against requirements and security rules.
8. Commit the working change.
9. Update this file and `MEMORY.md`.
10. Move to the next task only after review.

Do not mark a task `DONE` without evidence.
