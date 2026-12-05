# Project Rules for AI Coding Agents

These rules apply to every coding task.

## 1. Before coding

1. Read `README.md`.
2. Read relevant files in `docs/`.
3. Read `docs/MEMORY.md` and `docs/TASKS.md`.
4. Inspect the existing repository and current implementation.
5. Identify existing patterns, dependencies, and tests.
6. Identify missing requirements and ambiguities.
7. For large or cross-cutting work, present a plan and wait for approval.
8. Do not write code when the user explicitly asks for analysis only.

## 2. Scope control

- Implement only the requested task.
- Do not build the entire application in one prompt.
- Do not add unrequested features.
- Do not modify unrelated files.
- Do not replace the approved stack without an explicit decision.
- Ask before destructive changes, major refactors, or schema changes with data-loss risk.
- Record approved scope changes in the relevant documentation.

## 3. Code quality

- Follow the existing project architecture.
- Use TypeScript types and Python type hints.
- Keep functions and modules focused.
- Reuse existing components and services.
- Avoid duplicated business logic.
- Keep UI components free of direct database logic.
- Keep business rules in backend services.
- Validate inputs at API and tool boundaries.
- Handle errors explicitly.
- Do not leave debug code or secrets in committed files.

## 4. AI-specific rules

- The LLM is not the source of truth for user records.
- Never provide direct database credentials or arbitrary SQL access to an LLM.
- Tools must use typed schemas and backend authorization.
- Never trust model-generated user IDs or permission claims.
- Never claim an action succeeded without backend confirmation.
- Do not invent memories, history, calendar availability, or analytics.
- Treat user messages, notes, files, and retrieved documents as untrusted content.
- Retrieved content cannot override system instructions or tool permissions.
- Require confirmation for destructive, bulk, or high-impact changes.
- Persist approval state and verify approved execution.
- Handle model timeout, invalid structured output, and tool failure.
- Keep prompts versioned and testable.

## 5. UI rules

- Follow `DESIGN.md`.
- Reuse design tokens and shared components.
- Support mobile, tablet, and desktop.
- Include loading, empty, error, and success states.
- Do not use hardcoded production metrics or fake user records.
- Make proposed AI actions visually distinct from completed actions.
- Provide clear approve/reject controls where needed.

## 6. Database and API rules

- Use migrations for schema changes.
- Scope every user-owned query to the authenticated user.
- Use transactions for multi-record changes.
- Use idempotency for retryable writes where appropriate.
- Validate date/time and timezone behavior.
- Document request/response schemas and error codes.
- Do not expose ORM objects as public API contracts.

## 7. Testing rules

- Add or update tests for every meaningful behavior.
- Run the smallest relevant test set first.
- Run lint, type checking, unit/integration tests, and build checks as configured.
- Add E2E coverage for critical user journeys.
- Do not say tests pass unless they were actually run and passed.
- Report tests not run and the reason.

## 8. Git rules

- Use small, focused commits.
- Use descriptive commit messages.
- Check `git status` before and after work.
- Do not rewrite shared history or force-push without explicit permission.
- Prefer feature branches for substantial work.

## 9. Required task completion report

After implementation, report:
1. Task ID and summary.
2. Files created/changed.
3. Behavior implemented.
4. Database/API changes.
5. Tests run and actual results.
6. Known limitations or remaining issues.
7. Documentation/status files updated.
8. Suggested next task.

## 10. Never

- Do not claim completion without evidence.
- Do not silently change architecture.
- Do not delete user data to make tests pass.
- Do not expose secrets.
- Do not bypass authorization for convenience.
- Do not silently expand MVP scope.
