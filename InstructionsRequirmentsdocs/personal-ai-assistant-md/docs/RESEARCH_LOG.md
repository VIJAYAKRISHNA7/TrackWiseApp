# Product and Technical Research Log

The vibe-coding guide recommends research before coding. Keep evidence and decisions here.

## 1. User research

Questions:
- Who experiences the problem?
- What tools do they currently use?
- Which workflows are painful or repetitive?
- What information do they need the assistant to remember?
- Which actions should always require confirmation?
- What would make them trust or distrust an AI assistant?

Record:
- Date
- Participant/source
- Problem observed
- Evidence/quote (with permission)
- Product implication
- Open question

## 2. Competitor research

Review relevant personal assistant, task management, calendar, habit, and note products.

Compare:
- Core features
- Assistant interaction
- Scheduling
- Memory/personalization
- UX and accessibility
- Pricing
- Privacy and data controls
- Strengths and limitations

Do not copy competitor branding or assume a feature is valuable merely because it exists.

## 3. Technical feasibility

Research:
- Official React and TypeScript documentation.
- Official FastAPI and Pydantic documentation.
- SQLAlchemy and Alembic documentation.
- PostgreSQL and pgvector documentation.
- Ollama model/runtime compatibility.
- LangGraph capabilities and persistence/checkpoint behavior.
- Testing and deployment provider documentation.

For each dependency, record:
- Why it is needed.
- Supported versions.
- License/usage considerations.
- Hosting requirements.
- Operational complexity.
- Cost estimate.
- Alternative options.

## 4. Model evaluation

Test candidate local models against a small representative dataset:
- Intent classification.
- Structured parameter extraction.
- Tool selection.
- JSON/schema compliance.
- Instruction following.
- Latency and memory use.
- Failure behavior.

Do not select a model based only on benchmark claims. Record actual hardware and measured results.

## 5. Research status

No competitor, user interview, model benchmark, or hosting-cost findings have been validated in this initial template. Add evidence before making final product or stack decisions.
