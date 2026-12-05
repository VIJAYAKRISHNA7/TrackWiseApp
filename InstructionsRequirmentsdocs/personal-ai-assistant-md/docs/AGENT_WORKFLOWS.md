# Agent Workflow and Orchestration Specification

## 1. Design principle

Start with one assistant orchestration workflow and a small set of typed tools. Add specialized agents only when a real workflow benefits from separation.

Do not create independent agents with unrestricted access to tools or shared mutable state.

## 2. Proposed logical roles

### Supervisor workflow
- Understands request and current conversation state.
- Routes to a bounded capability.
- Coordinates retrieval, planning, approval, and verification.
- Produces final response from verified results.

### Task planning workflow
- Breaks objectives into tasks.
- Suggests priority and schedule.
- Identifies missing constraints and conflicts.

### Habit analysis workflow
- Summarizes completion history.
- Suggests schedule/target adjustments based on observed records.

### Goal planning workflow
- Proposes milestones and linked actions.
- Uses backend-calculated progress.

### Memory workflow
- Retrieves and manages permitted memories.
- Enforces user controls and memory policy.

### Verification workflow
- Checks schema validity, target resolution, policy, conflicts, and tool result.
- Cannot grant itself approval or override user permissions.

These are logical responsibilities. They do not all need to be separate LLM agents in the MVP.

## 3. Workflow state

Suggested state fields:
- workflow_id
- user_id (set by authenticated backend, not model)
- conversation_id
- user_message_id
- intent
- extracted_parameters
- relevant_context_refs
- proposed_actions
- approval_id
- approval_status
- execution_status
- tool_results
- error_code
- created_at
- updated_at

Avoid storing unnecessary copies of sensitive personal data in workflow state.

## 4. Workflow states

```text
RECEIVED
  -> CLASSIFYING
  -> RETRIEVING_CONTEXT
  -> PLANNING
  -> VALIDATING
  -> WAITING_FOR_APPROVAL (when required)
  -> EXECUTING
  -> VERIFYING
  -> COMPLETED

Any stage may transition to FAILED or CANCELLED where appropriate.
```

## 5. Daily planning workflow

1. Authenticate user.
2. Retrieve tasks, events, habits, and preferences.
3. Determine available time using configured hours and existing events.
4. Generate proposed schedule.
5. Validate duration, dates, overlaps, and deadlines deterministically.
6. Return proposal and unresolved conflicts.
7. Wait for approval.
8. Persist approved schedule in a transaction.
9. Verify records.
10. Return summary.

## 6. Goal decomposition workflow

1. Capture goal title, outcome, target date, and constraints.
2. Ask for missing required details.
3. Propose measurable milestones.
4. Propose tasks linked to milestones.
5. Validate target dates and dependencies.
6. Present complete proposal.
7. Obtain approval.
8. Create goal, milestones, and tasks transactionally.
9. Verify relationships and return result.

## 7. Failure and recovery

- Persist enough state to explain workflow status.
- Use bounded retries for transient errors.
- Do not retry non-idempotent writes without idempotency protection.
- Allow user cancellation before execution.
- If a multi-step operation partially fails, report what succeeded and what did not.
- Use transactions or compensating actions where appropriate.
- Never silently repeat a completed operation.

## 8. Observability

Capture:
- Workflow ID.
- Agent/workflow name and version.
- Model/provider identifier where permitted.
- Start/end time and status.
- Tool name and validated arguments metadata.
- Approval outcome.
- Error category.
- Token/cost/latency metrics when available.

Avoid logging secrets or unnecessary full personal content.
