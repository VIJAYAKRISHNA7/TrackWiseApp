# Security and Privacy Requirements

## 1. Authentication

- Use a maintained authentication approach.
- Hash passwords with a suitable password-hashing algorithm if managing passwords directly.
- Protect private routes and APIs.
- Use secure session/token handling.
- Apply rate limits to authentication and sensitive endpoints.

## 2. Authorization and ownership

- Every user-owned resource must be scoped to the authenticated user.
- Derive user identity from verified authentication context, never from model output.
- Check ownership in backend services, not only in the frontend.
- Test cross-user access for every resource family.

## 3. Secrets and configuration

- Never commit `.env` or real API keys.
- Keep `.env.example` limited to variable names and safe placeholders.
- Never expose server-side secrets in browser bundles or logs.
- Rotate any secret accidentally committed.

## 4. AI and agent security

- The LLM must not receive database credentials or arbitrary SQL execution.
- Use an allowlisted tool registry with typed schemas.
- Enforce authorization on every tool call.
- Treat user messages, memory, notes, uploaded documents, web content, and retrieved chunks as untrusted data.
- Prompt injection must not grant new permissions or override tool policy.
- Do not allow arbitrary shell, filesystem, network, or code execution through assistant tools.
- Apply timeouts, rate limits, and bounded retries.
- Require explicit approval for destructive, bulk, or high-impact changes.
- Record approval identity, action summary, and execution outcome.
- Verify persisted results before telling the user an action succeeded.

## 5. Personal memory and privacy

- Define allowed memory categories and retention rules.
- Provide user controls to view, correct, and delete memories.
- Avoid retaining sensitive information unless explicitly requested and legally/operationally appropriate.
- Do not treat inferred personal traits as facts.
- Retrieve only memory relevant to the current request.
- Respect user deletion and memory-disable settings.

## 6. API and input validation

- Validate request bodies, path parameters, query parameters, and tool arguments.
- Apply output encoding and safe rendering.
- Protect against injection and insecure deserialization.
- Limit request sizes and upload types if file upload is added.
- Return safe error messages without stack traces or secrets.

## 7. Database

- Use least-privilege database credentials.
- Use parameterized ORM queries.
- Apply migrations through controlled deployment steps.
- Back up production data.
- Define retention and deletion behavior.
- Protect backups and logs.

## 8. Logging and audit

Log security-relevant events:
- Authentication events.
- Permission denials.
- Tool execution metadata.
- Approval and rejection.
- Data export/deletion requests.
- Administrative changes.

Do not log passwords, tokens, API keys, or unnecessary sensitive message content.

## 9. Release security review

Before production:
- Review authentication and authorization.
- Test cross-user isolation.
- Check dependency vulnerabilities.
- Check repository for secrets.
- Review file upload risks if enabled.
- Test prompt injection and tool permission boundaries.
- Verify production environment configuration.
- Verify backup and recovery process.
