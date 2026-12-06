# Personal Assistant UI and Centralized Architecture

## Product areas

- Workspace: Dashboard, AI Assistant.
- Daily Management: My Day, Todos, Habits, Calendar & Planner.
- Personal Growth: Goals, Milestones, Progress Tracking.
- Intelligence: AI Planning, AI Insights, Analytics.
- Communication: Notifications.
- Preferences: Profile, Settings.

## Desktop layout

- Fixed, scrollable left sidebar with the six product groups and nested module links.
- Sticky utility bar with breadcrumb, global search, notification affordance, and account context.
- Main content with module title, contextual action, and responsive page panels.
- Dashboard will combine assistant entry, today summary, tasks, agenda, habits, goals, and evidence-based progress.
- Dense data views use tables/list rows where scanning matters; charts and cards summarize trends without replacing source records.
- Forms use reusable field components, inline validation, dialog/drawer presentation, and confirmation for destructive actions.

## Mobile layout

- No persistent sidebar. A five-item bottom bar exposes Home, My Day, Assistant, Todos, and More.
- More opens a grouped bottom sheet for Personal Growth, Intelligence, Communication, and Preferences.
- Assistant is a prominent center action. Calendar uses agenda-first mobile navigation; task and habit views use touch-sized cards; forms use full-screen or bottom-sheet presentation.
- Dashboard panels stack vertically. Analytics charts become single-column with text summaries and horizontally scrollable date choices.
- Safe-area padding and reduced-motion support are included; the layout avoids normal-flow horizontal scrolling.

## Module screen inventory

| Module | Desktop contents and actions | Mobile adaptation |
|---|---|---|
| Dashboard | Assistant prompt; My Day summary; tasks due; upcoming events; habit check-ins; active goal; verified metrics | Stacked summary cards; prompt near top; compact agenda |
| AI Assistant | Conversation list, chat, suggestions, workflow status, action preview, approve/reject | Chat-first view; separate conversation list; inline action review |
| My Day | Date control, priority list, agenda, habits, unscheduled tasks | Vertical timeline, sticky date switcher, touch completion |
| Todos | Search, filters, sortable table/list, create/edit/delete/complete | Filter chips, task cards, full-screen task form |
| Habits | Habit list, recurrence editor, check-in, history and consistency chart | Check-in cards, compact history, large completion targets |
| Calendar & Planner | Day/week/month, event detail/editor, proposals, conflict indicators | Agenda default, date strip, event bottom sheet |
| Goals | Goal list/detail, target date, progress, linked tasks and milestones | Stacked goal cards and separate detail screen |
| Milestones | Goal-scoped list, status, due date, completion | Nested list under goal, concise edit sheet |
| Progress Tracking | Goal/habit trends, metric definitions, range controls | Single-column charts plus accessible value summaries |
| AI Planning | Proposed schedule, assumptions, conflicts, approve/revise/reject | Review cards with explicit confirmation actions |
| AI Insights | Evidence-linked observations, save/dismiss | One insight per card with source details |
| Analytics | Task, habit, goal, and plan-versus-actual summaries | Vertical charts, range chips, no sideways page scroll |
| Notifications | Filterable read/unread list and related links | Compact notification cards and mark-read action |
| Profile | Name, email, locale, timezone | Labeled stacked form |
| Settings | Working hours, notifications, memory, export, deletion | Grouped settings list and dedicated forms |

All data-backed screens must support loading, empty, validation, server error, success, disabled, and permission-denied states. Charts only render from verified API records; empty/error states explain missing data.

## Frontend centralized architecture

```text
frontend/src/
  app/{App.jsx,routes.jsx,navigation.jsx,providers.jsx}
  config/{constants.js,endpoints.js,postActions.js,apiClient.js}
  components/{common,layout,forms,tables,charts,feedback}/
  layouts/{DesktopLayout.jsx,MobileLayout.jsx,AuthLayout.jsx}
  pages/{Dashboard,Authentication,Profile,Settings,NotFound}/
  hooks/  services/  context/  styles/{variables.css,global.css,responsive.css}
```

Routes are registered in `app/routes.jsx`; desktop and mobile navigation are defined in `app/navigation.jsx`. All API paths live in `config/endpoints.js`; all module HTTP operations call the shared `apiClient` via `config/postActions.js`. Pages and business logic remain modular.

## Backend centralized architecture

```text
backend/app/
  main.py
  core/{config.py,database.py,security.py,dependencies.py}
  centralized/{routes.py,schemas.py,models.py,endpoints.py,constants.py}
  api/  services/  repositories/  middleware/  utils/
backend/alembic/  backend/tests/
```

`centralized/routes.py` registers module routers; `centralized/endpoints.py` provides their canonical paths. `schemas.py` owns request/response validation, `models.py` owns the shared SQLAlchemy Base and model declarations, and `constants.py` owns common enums. Handlers delegate to services; services enforce rules and coordinate repositories. Authenticated owner scoping must live in service/repository queries.

## API integration map

| Area | Endpoints (under `/api/v1`) | Main actions |
|---|---|---|
| Auth | `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/refresh` | register, login, logout, refresh session |
| Users | `/users/me`, `/users/profile`, `/users/preferences` | read identity, update profile/preferences |
| Dashboard | `/dashboard/summary` | retrieve date-scoped verified summaries |
| Todos | `/tasks`, `/tasks/{id}`, `/tasks/{id}/complete` | GET, POST, PUT, PATCH, DELETE |
| Habits | `/habits`, `/habits/{id}`, `/habits/{id}/completions` | CRUD and date completion |
| Growth | `/goals`, `/goals/{id}`, `/goals/{id}/milestones`, `/milestones/{id}` | CRUD and progress updates |
| Calendar | `/calendar/events`, `/calendar/events/{id}` | range query, CRUD, conflict check |
| Planner | `/planner/proposals`, `/planner/proposals/{id}/approve` | propose then approve/reject |
| Assistant | `/assistant/conversations`, `/assistant/conversations/{id}/messages` | history and message exchange |
| Intelligence | `/insights`, `/analytics/summary` | evidence-based insight and metrics read |
| Communication | `/notifications`, `/notifications/{id}/read` | list/filter and mark read |
| Privacy | `/memory`, `/memory/{id}`, `/users/me/export`, `/users/me/deletion-request` | consented memory and data controls |

Endpoint names are represented in both frontend and backend registries. Contract drift should be checked during integration. No provider, database, or session strategy has been selected in the source requirements, so implementations currently return explicit 501 responses instead of pretending to persist records.

## Data model and schema mapping

- `User` has one `UserPreferences`, and many tasks, habits, goals, calendar events, and conversations.
- `Task` optionally references `Goal`; all task writes and reads are owner scoped.
- `Habit` has dated `HabitCompletion` records; initial uniqueness is one completion per habit/date.
- `Goal` has many `Milestone`; both share `user_id` for authorization checks.
- `CalendarEvent` stores timezone-aware UTC instants and the originating timezone.
- `Conversation` has `ConversationMessage`; AI workflows and pending approvals are separate auditable records.
- `Notification` belongs to a user. Memory records are deferred until consent, categories, and retention are confirmed.
- Pydantic request/update/response schemas are centralized and distinct from ORM records.

## Development sequence

1. Confirm approved product scope, auth/session strategy, DB/migration approach, timezone rules, and memory policy.
2. Set up centralized registries, app shell, design tokens, desktop sidebar, and mobile bottom navigation.
3. Implement auth/profile and user preferences.
4. Implement Dashboard and My Day from real API records.
5. Implement Todos, Habits, Goals/Milestones, and Calendar as vertical slices.
6. Add notifications and settings/privacy controls.
7. Add assistant read-only tools, then proposal/approval writes.
8. Add AI planning, insights, and analytics from verified data.
9. Run responsive/accessibility/security checks and tests; prepare preview deployment.
