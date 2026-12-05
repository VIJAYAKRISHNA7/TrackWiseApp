# Assistant Tool Catalog

This document defines the initial allowlisted tool surface. Every tool must have a typed input/output schema, authenticated user scope, permission policy, and tests before being exposed to the model.

## 1. Tool contract requirements

Each tool definition must specify:
- Stable tool name.
- Purpose and description.
- Input JSON schema.
- Output JSON schema.
- Authenticated user scope.
- Read/write/delete classification.
- Approval requirement.
- Idempotency behavior.
- Validation and error cases.
- Audit logging requirements.

The user ID must be injected by trusted backend authentication context, not accepted from model-generated arguments.

## 2. Initial read tools

### `list_tasks`
Input: status, date range, priority, pagination (all optional and validated).  
Output: task summaries and pagination metadata.  
Permission: authenticated owner read.  
Approval: not required.

### `get_task`
Input: task_id.  
Output: task detail if owned by caller.  
Permission: authenticated owner read.  
Approval: not required.

### `list_habits`
Input: active status, date range (optional).  
Output: user's habit summaries.  
Permission: authenticated owner read.  
Approval: not required.

### `get_habit_history`
Input: habit_id, date range.  
Output: completion records and calculated summary.  
Permission: authenticated owner read.  
Approval: not required.

### `list_goals`
Input: status (optional).  
Output: user's goals and milestones.  
Permission: authenticated owner read.  
Approval: not required.

### `list_calendar_events`
Input: start_datetime, end_datetime.  
Output: events within the range and timezone metadata.  
Permission: authenticated owner read.  
Approval: not required.

### `search_notes`
Input: query, optional folder/tag filters.  
Output: matching note excerpts and identifiers.  
Permission: authenticated owner read.  
Approval: not required.

### `search_memory`
Input: query and optional category filter.  
Output: permitted memory records with provenance metadata.  
Permission: authenticated owner read.  
Approval: not required.

## 3. Initial write tools

### `propose_create_task`
Input: title, description, priority, due date/time, estimated duration, optional goal/milestone reference.  
Output: normalized proposal and validation warnings.  
Effect: no database write.  
Approval: not required to propose.

### `create_task`
Input: approved proposal reference or validated task fields plus idempotency key.  
Output: created task ID and persisted summary.  
Effect: database write.  
Approval: required according to assistant policy.  
Validation: ownership of linked goal/milestone, dates, required title, duplicate/retry behavior.

### `update_task`
Input: task_id and explicitly allowed changed fields.  
Output: updated task summary.  
Effect: database write.  
Approval: required when target/change is ambiguous or high-impact.

### `complete_task`
Input: task_id.  
Output: completion state and timestamp.  
Effect: database write.  
Approval: explicit user instruction may authorize this low-impact operation under policy.

### `record_habit_completion`
Input: habit_id, completion date, optional measured value and note.  
Output: persisted completion record.  
Effect: database write.  
Approval: explicit user instruction may authorize this operation.

## 4. Later tools — not available until separately approved

- Create/update/delete calendar event.
- Create/update/archive habit.
- Create/update/archive goal.
- Create milestones and linked tasks.
- Save/update/delete long-term memory.
- Bulk rescheduling.
- External email/calendar integrations.

## 5. Standard error categories

- `VALIDATION_ERROR`
- `NOT_FOUND`
- `PERMISSION_DENIED`
- `CONFLICT`
- `APPROVAL_REQUIRED`
- `APPROVAL_EXPIRED`
- `RATE_LIMITED`
- `MODEL_UNAVAILABLE`
- `MODEL_TIMEOUT`
- `TOOL_EXECUTION_FAILED`
- `DATABASE_ERROR`
- `IDEMPOTENCY_CONFLICT`

Return safe messages; do not expose stack traces or secrets.

## 6. Tool execution invariant

A tool result must represent backend reality. The assistant may say an operation is complete only after receiving a successful result and, where appropriate, verifying persisted state.
