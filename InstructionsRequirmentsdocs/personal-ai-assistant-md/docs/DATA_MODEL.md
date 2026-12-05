# Initial Data Model

This is a conceptual starting point, not a final migration specification. Confirm field types, deletion policy, constraints, and indexes before implementation.

## 1. User and preferences

### users
- id (UUID, primary key)
- email (unique)
- password_hash or external_auth_subject (depending on auth choice)
- display_name
- created_at
- updated_at

### user_preferences
- id
- user_id (FK)
- timezone
- locale
- date_format
- time_format
- working_hours
- notification_preferences
- memory_enabled
- created_at
- updated_at

## 2. Tasks

### tasks
- id
- user_id (FK)
- title
- description
- status
- priority
- due_at
- scheduled_start_at
- scheduled_end_at
- estimated_duration_minutes
- actual_duration_minutes
- goal_id (nullable FK)
- milestone_id (nullable FK)
- created_at
- updated_at
- completed_at
- archived_at

### subtasks (later phase)
- id
- task_id (FK)
- title
- status
- position
- created_at
- updated_at

## 3. Habits

### habits
- id
- user_id (FK)
- name
- description
- recurrence_definition
- target_value
- target_unit
- preferred_time
- start_date
- end_date
- status
- created_at
- updated_at

### habit_completions
- id
- user_id (FK)
- habit_id (FK)
- completion_date
- completed_value
- note
- created_at

Define uniqueness rules for habit/date according to whether multiple measurements per day are supported.

## 4. Goals

### goals
- id
- user_id (FK)
- title
- description
- category
- start_date
- target_date
- status
- created_at
- updated_at
- archived_at

### milestones
- id
- user_id (FK)
- goal_id (FK)
- title
- description
- target_date
- status
- completed_at
- created_at
- updated_at

## 5. Calendar

### calendar_events
- id
- user_id (FK)
- title
- description
- start_at_utc
- end_at_utc
- timezone
- location
- event_type
- recurrence_definition
- related_task_id (nullable FK)
- created_at
- updated_at

## 6. Notes and memory

### notes
- id
- user_id (FK)
- title
- content
- folder_id (nullable)
- created_at
- updated_at

### memories (later phase)
- id
- user_id (FK)
- category
- content
- source_type
- source_reference
- confidence/verification metadata where appropriate
- created_at
- updated_at
- expires_at (nullable)

Do not treat a model-generated confidence score as proof that a memory is true.

## 7. Assistant and workflow

### conversations
- id
- user_id (FK)
- title
- created_at
- updated_at

### conversation_messages
- id
- conversation_id (FK)
- role
- content
- created_at
- metadata (validated, non-secret)

### agent_workflows
- id
- user_id (FK)
- conversation_id (nullable FK)
- workflow_type
- state
- status
- created_at
- updated_at

### tool_execution_logs
- id
- user_id (FK)
- workflow_id (nullable FK)
- tool_name
- status
- safe_argument_summary
- result_reference
- error_code
- started_at
- completed_at

### pending_approvals
- id
- user_id (FK)
- workflow_id (FK)
- action_type
- proposed_action (validated JSON)
- status
- expires_at
- decided_at
- created_at

## 8. Relationships

- One user has many tasks, habits, goals, events, notes, conversations, memories, and preferences.
- One goal has many milestones.
- Tasks may optionally reference a goal and milestone.
- One habit has many completion records.
- One conversation has many messages.
- One workflow may have many tool execution records and an approval.
- All user-owned records must be protected by owner-scoped queries.

## 9. Database implementation rules

- UUID primary keys.
- Foreign keys and appropriate indexes.
- `created_at` and `updated_at` where applicable.
- Explicit enum/status definitions.
- UTC storage for timestamps with timezone-aware conversion at boundaries.
- Migrations for every schema change.
- Define cascade/restrict/archive behavior explicitly.
- Do not calculate critical metrics using unverified LLM output.
