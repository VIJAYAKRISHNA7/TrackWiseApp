# Architecture and Product Decisions

Record decisions that should remain stable unless explicitly reconsidered.

Use this template:

```md
## ADR-NNN — Short decision title
- Status: Proposed | Accepted | Superseded
- Date:
- Context:
- Decision:
- Alternatives considered:
- Consequences:
- Owner/approval:
```

## ADR-001 — Separate AI orchestration from domain services

- Status: Proposed
- Context: The assistant must operate on personal data without bypassing business rules.
- Decision: LLM and agent workflows call a typed tool registry; tools call domain services; domain services own validation and persistence.
- Consequences: More explicit layers, safer testing, and provider-independent business logic.

## ADR-002 — PostgreSQL is the source of truth

- Status: Proposed
- Context: Tasks, habits, goals, events, and approvals require reliable structured persistence.
- Decision: Use PostgreSQL for canonical application records. Add vector storage only when semantic retrieval is implemented and justified.
- Consequences: Structured records remain queryable and auditable; embeddings do not replace canonical records.

## ADR-003 — User approval for high-impact operations

- Status: Proposed
- Context: AI-generated changes may be incorrect or ambiguous.
- Decision: Destructive, bulk, and high-impact changes require a preview and explicit approval.
- Consequences: Additional approval state and UI, with greater user control.

## ADR-004 — Build core manual features before advanced agents

- Status: Proposed
- Context: AI should operate on reliable application capabilities.
- Decision: Implement authentication and core productivity vertical slices before multi-agent orchestration.
- Consequences: The product remains useful when AI is unavailable and agent tools have stable contracts.

## Decision change policy

Do not silently overwrite accepted decisions. Add a new ADR that explains why the earlier decision is superseded.
