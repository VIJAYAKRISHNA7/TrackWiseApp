# AI Coding Prompt Templates

The vibe-coding guide recommends a structured prompt with CONTEXT, TASK, FILES, CONSTRAINTS, ACCEPTANCE CRITERIA, and TESTING.

## 1. Project analysis prompt

Read:
- README.md
- docs/PRD.md
- docs/ARCHITECTURE.md
- docs/DESIGN.md
- docs/RULES.md
- docs/TASKS.md
- docs/MEMORY.md
- docs/TEST_PLAN.md
- docs/SECURITY.md

Do not modify files or write code yet.

1. Explain the product and MVP.
2. Explain the architecture and boundaries.
3. Summarize design and coding rules.
4. Identify current project status.
5. Identify missing requirements or contradictions.
6. Recommend the next incomplete task and a small implementation plan.
7. Wait for approval.

## 2. Feature implementation prompt

### CONTEXT
We are building the Personal AI Assistant. Read the relevant requirements and inspect the current implementation before making changes.

### TASK
Implement: [TASK-ID and one specific behavior].

### FILES
Inspect and work only in the relevant existing files. Likely areas: [paths]. Do not assume these paths exist; inspect first.

### CONSTRAINTS
- Follow docs/ARCHITECTURE.md, docs/DESIGN.md, docs/RULES.md, and docs/SECURITY.md.
- Reuse existing patterns.
- Do not modify unrelated files.
- Do not add unrequested features.
- Do not change database schema unless the task requires it and the migration is included.
- Ask before destructive or major architectural changes.

### ACCEPTANCE CRITERIA
- [Observable behavior 1]
- [Observable behavior 2]
- [Validation and error behavior]
- [Authorization behavior]
- [Persistence behavior]

### TESTING
Add appropriate unit/integration/E2E tests. Run configured lint, type check, tests, and build where relevant. Report actual results.

After implementation report files changed, behavior, API/database changes, tests, known issues, and docs updated.

## 3. Debugging prompt

### ERROR
[Paste exact error and relevant logs.]

### EXPECTED BEHAVIOR
[What should happen?]

### ACTUAL BEHAVIOR
[What happens instead?]

### STEPS TO REPRODUCE
1. [Step]
2. [Step]
3. [Step]

### CONSTRAINTS
[For example: do not change database schema; do not refactor unrelated code.]

Do not modify code yet. Find the root cause and explain:
1. What is failing?
2. Why?
3. Which files are responsible?
4. What is the smallest safe fix?
5. How will it be tested?

Wait for approval, then implement the smallest fix and run relevant tests.

## 4. Code review prompt

Do not modify files yet. Review the implementation against:
- docs/PRD.md
- docs/ARCHITECTURE.md
- docs/DESIGN.md
- docs/RULES.md
- docs/TEST_PLAN.md
- docs/SECURITY.md

Check correctness, architecture, security, authorization, error handling, accessibility, responsive behavior, performance, duplication, and test coverage.

Report issues with severity, file/location, impact, and recommended fix. Wait for approval before changing code.
