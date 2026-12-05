# Test Plan

## 1. Testing objectives

Verify that user-facing behavior, backend business rules, data ownership, AI tool execution, and deployment behavior match documented requirements.

## 2. Test levels

- Unit: individual functions and domain rules.
- Integration: API, database, repository, and service interactions.
- AI evaluation: intent, extraction, tool selection, grounding, and safety.
- E2E: complete browser workflows from the user's perspective.
- Release QA: preview and production environment checks.

## 3. Functional test checklist

### Authentication
- [ ] User can register with valid information.
- [ ] Invalid credentials show a safe error.
- [ ] User can log in and log out.
- [ ] Protected pages require authentication.
- [ ] User A cannot read or modify User B's data.

### Tasks
- [ ] Create task.
- [ ] Required title validation.
- [ ] Edit task.
- [ ] Complete and reopen task.
- [ ] Delete task with confirmation.
- [ ] Filter and sort.
- [ ] Persist after refresh.
- [ ] Reject invalid date/time values.

### Habits
- [ ] Create and edit habit.
- [ ] Validate recurrence.
- [ ] Record completion.
- [ ] Prevent duplicate completion records where policy requires.
- [ ] Display history accurately.

### Goals
- [ ] Create and edit goal.
- [ ] Create milestones.
- [ ] Link tasks.
- [ ] Calculate progress using documented rules.
- [ ] Archive/delete according to defined behavior.

### Calendar
- [ ] Create, edit, and delete event.
- [ ] End time is after start time.
- [ ] Display timezone correctly.
- [ ] Detect overlaps.
- [ ] Persist after refresh.

### Assistant
- [ ] Save and load conversations under the correct user.
- [ ] Handle general conversation when no tool is needed.
- [ ] Retrieve only the current user's records.
- [ ] Ask a question when required fields are missing.
- [ ] Validate structured model output.
- [ ] Do not claim an action succeeded before backend confirmation.
- [ ] Handle model timeout and unavailable state.

### Tool execution and approvals
- [ ] Read-only tool returns backend data.
- [ ] Write tool validates schema.
- [ ] Write tool enforces user ownership.
- [ ] Approval-required action pauses for approval.
- [ ] Rejected action is not executed.
- [ ] Approved action executes once.
- [ ] Retry does not create duplicates.
- [ ] Tool failure is reported truthfully.
- [ ] Execution logs contain status but do not leak secrets.

### Memory and notes
- [ ] User can view and delete memory.
- [ ] Memory retrieval is scoped to the owner.
- [ ] Current user instruction takes precedence over old memory.
- [ ] Notes and retrieved documents are treated as untrusted content.
- [ ] Unsupported answers are not presented as sourced facts.

## 4. AI evaluation cases

Create a versioned evaluation dataset with:
- User prompt.
- Expected intent.
- Expected extracted fields.
- Expected tool or no-tool behavior.
- Whether clarification is required.
- Approval requirement.
- Expected final outcome.

Measure:
- Intent accuracy.
- Required-field extraction accuracy.
- Correct tool selection.
- Tool argument validity.
- Grounded response accuracy.
- Unauthorized action rate (target: zero).
- Duplicate action rate (target: zero for idempotent operations).

Do not evaluate only whether a response sounds natural.

## 5. E2E user journeys

### Journey A — Task persistence
Register → Login → Create task → Refresh → Verify task → Edit → Complete → Logout.

### Journey B — Assistant action
Login → Open assistant → Request task creation → Review proposal → Approve → Verify task in Tasks and Dashboard.

### Journey C — User isolation
Create User A and User B → Create private data as A → Authenticate as B → Attempt to access A's record → Verify denial.

### Journey D — Calendar conflict
Create event → Propose overlapping event → Verify conflict is surfaced and no silent overwrite occurs.

## 6. Responsive QA

Test at:
- 375px
- 768px
- 1440px

Check navigation, forms, assistant chat, approval cards, calendar, and dashboard.

## 7. Required checks before merge

Run the commands actually configured in the repository, for example:
- Lint.
- Type check.
- Unit tests.
- Integration tests.
- E2E tests.
- Production build.

Do not copy example commands blindly; inspect `package.json` and backend test configuration.

## 8. Preview and production QA

- [ ] Correct environment variables.
- [ ] Database migrations applied.
- [ ] Signup/login/logout.
- [ ] Core CRUD.
- [ ] Assistant and model availability behavior.
- [ ] Authorization and invalid inputs.
- [ ] Refresh and direct URL behavior.
- [ ] Slow network and empty database.
- [ ] Mobile, tablet, desktop.
- [ ] Logs and monitoring.
- [ ] Backup and recovery process verified.
