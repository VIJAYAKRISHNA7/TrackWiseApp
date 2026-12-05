# Product Requirements Document (PRD)

**Product:** Personal AI Assistant (PA)  
**Version:** 1.0 — initial product definition  
**Status:** Draft for validation

## 1. Problem

People manage tasks, appointments, routines, goals, notes, and plans across separate tools. They must repeatedly organize information, remember commitments, and decide what to do next.

The product aims to provide one personal workspace with a conversational assistant that can understand requests and use controlled application capabilities to help organize the user's activities.

## 2. Target users

Initial target: an individual who wants to manage personal and professional responsibilities in one private workspace.

Representative use cases:
- A professional organizing work and personal tasks.
- A learner managing a study goal, revision schedule, and daily habits.
- A person tracking routines and appointments.
- A user who prefers natural-language interaction over navigating multiple screens.

Do not assume all users share the same schedule, productivity style, or goals.

## 3. Product outcome

A signed-in user can manage their tasks, habits, goals, calendar, and notes manually or by talking to one assistant. The assistant can retrieve relevant context, propose actions, execute permitted actions through backend tools, and report verified outcomes.

## 4. Product principles

1. Assistant-first, not chatbot-only: the assistant is connected to real application capabilities.
2. User control: important or destructive changes require clear approval.
3. Truthfulness: the assistant must not claim an action succeeded until the backend confirms it.
4. Data ownership: each user can access only their own data.
5. Explainability: show proposed changes, conflicts, and relevant sources.
6. Incremental delivery: build and validate core product flows before advanced autonomy.
7. Model independence: business logic must not depend on one LLM provider.
8. Graceful degradation: core manual productivity features remain usable when AI is unavailable.

## 5. MVP scope

### 5.1 Foundation
- Registration, login, logout, protected routes.
- User profile, timezone, and basic preferences.
- Persistent database and migrations.

### 5.2 Productivity
- Dashboard.
- Tasks: create, view, edit, complete, delete.
- Habits: create, view, edit, archive, record completion.
- Goals: create, view, edit, archive, milestones.
- Calendar: day/week/month views and event CRUD.
- In-app reminders and notifications.

### 5.3 AI assistant
- Text-based chat.
- Conversation history.
- Intent recognition for supported requests.
- Read-only tools for retrieving tasks, habits, goals, calendar, and notes.
- Controlled write tools for creating/updating selected records after approval.
- Structured tool results and execution status.
- Safe fallback when model or tool execution fails.

### 5.4 Basic reporting
- Task completion counts.
- Habit completion history.
- Goal and milestone status.
- Weekly summary based on verified database values.

## 6. Later releases

- Persistent personal memory with user controls.
- Semantic search over notes and uploaded documents (RAG).
- Smart daily/weekly planner.
- Specialized agent workflows.
- Proactive recommendations and scheduled workflows.
- Voice input and speech output.
- External calendar, email, and task integrations.
- Advanced analytics and plan-versus-actual reporting.

Each later feature requires its own research, requirements, cost review, and acceptance criteria before implementation.

## 7. Out of scope

- Unrestricted autonomous agent actions.
- Direct LLM database access.
- Native mobile apps in the first release.
- Social feeds, public profiles, payments, or marketplace.
- Medical, legal, investment, or psychological diagnosis/advice.
- Automatically inferring sensitive attributes.
- Sending emails, messages, or invitations without a separately approved integration and confirmation flow.

## 8. Primary user journeys

### Journey A: Manage a task manually
1. User signs in.
2. Opens Tasks.
3. Creates a task with title, optional description, priority, due date, and duration.
4. Sees the task in the task list and relevant dashboard/calendar views.
5. Completes or edits the task.
6. Sees the persisted state after refresh.

### Journey B: Create a task through the assistant
1. User asks: "Remind me to review Python tomorrow at 7 PM."
2. Assistant identifies task/reminder intent and extracts title/date/time.
3. Backend resolves the user's timezone and validates the request.
4. Assistant checks for missing details or conflicts if relevant.
5. Assistant displays a clear proposal.
6. User confirms if required by the action policy.
7. Backend creates the record and returns its ID and status.
8. Assistant reports the verified result.

### Journey C: Plan the day
1. User asks for today's plan.
2. System retrieves tasks, calendar commitments, scheduled habits, and preferences.
3. Planner produces a proposed schedule with assumptions and unscheduled items.
4. System checks overlaps and working-hour constraints.
5. User reviews and approves the proposal.
6. Approved changes are persisted.
7. Assistant summarizes the final schedule.

### Journey D: Track a habit
1. User creates a habit and recurrence.
2. User records completion.
3. System stores a dated completion record.
4. Dashboard and analytics calculate consistency from those records.
5. Assistant may describe observed patterns when sufficient data exists.

### Journey E: Work toward a goal
1. User creates a measurable goal and target date.
2. User creates milestones or asks the assistant to propose them.
3. Proposed milestones and tasks are reviewed.
4. Approved items are saved and linked.
5. Progress is calculated using documented rules.

## 9. Success criteria

MVP is successful when a user can:
- Register, sign in, and sign out.
- Create, edit, complete, and delete a task.
- Create a habit and record completion.
- Create a goal and milestone.
- Create and view calendar events.
- Use the assistant to retrieve supported personal information.
- Use the assistant to propose and perform an approved supported action.
- Refresh the application and see persisted data.
- Access only their own records.
- Use core manual features when the LLM is offline.

## 10. Product risks

| Risk | Mitigation |
|---|---|
| AI invents data or completion status | Backend-sourced facts; verification before response |
| AI creates duplicate records | Idempotency keys and duplicate/retry handling |
| Agent changes the wrong item | Explicit target resolution and confirmation |
| Prompt injection in user content | Treat content as untrusted; enforce tool permissions server-side |
| Local model is unavailable or slow | Clear error state; manual functionality remains available |
| Scope expands continuously | MVP and out-of-scope list; change review |
| User data leaks across accounts | Server-side ownership checks and isolation tests |

## 11. Open product questions

Resolve before the relevant feature is built:
- Is the first release desktop-first or equally optimized for mobile?
- Which calendar semantics are required: events only, or task time-blocking too?
- Which reminder delivery channels are needed for MVP?
- What memory categories may be retained, and what requires explicit opt-in?
- Which local model and hardware can meet latency expectations?
- Is external calendar integration required in the first release?

Do not silently guess answers. Record approved decisions in `DECISIONS.md`.
