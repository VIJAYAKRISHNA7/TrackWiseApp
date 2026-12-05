# Release, Deployment, and Production Checklist

## 1. Before preview deployment

### Functionality
- [ ] Core user journeys work.
- [ ] CRUD operations persist after refresh.
- [ ] Validation and error states work.
- [ ] Assistant reports tool outcomes accurately.
- [ ] AI failure does not break manual features.

### UI
- [ ] Mobile, tablet, and desktop checked.
- [ ] Keyboard navigation checked.
- [ ] Loading, empty, and error states checked.
- [ ] No horizontal overflow in primary flows.

### Security
- [ ] No secrets in Git.
- [ ] Authentication and authorization verified.
- [ ] Cross-user data isolation tested.
- [ ] Tool permissions tested.
- [ ] Prompt injection tests run.
- [ ] Production dependencies reviewed.

### Code
- [ ] Lint passes.
- [ ] Type checking passes.
- [ ] Unit and integration tests pass.
- [ ] E2E tests pass.
- [ ] Production build succeeds.
- [ ] Database migrations reviewed.

## 2. Preview deployment flow

```text
Feature branch
   -> Automated checks
   -> Preview deployment
   -> QA testing
   -> Fix issues
   -> Code review
   -> Approved merge
```

Preview is not production. Use separate preview credentials and data.

## 3. Production readiness

- [ ] Production environment variables configured securely.
- [ ] Production database provisioned.
- [ ] Migrations applied through controlled procedure.
- [ ] Backups enabled and restore procedure tested.
- [ ] Logging and error tracking configured.
- [ ] Uptime/performance monitoring configured.
- [ ] Rate limits configured.
- [ ] Model availability and fallback behavior tested.
- [ ] Rollback procedure documented.
- [ ] Privacy and data deletion process tested.

## 4. Production QA

Test the deployed URL:
- [ ] Signup/login/logout.
- [ ] Direct route navigation.
- [ ] Refresh behavior.
- [ ] Core task/habit/goal/calendar operations.
- [ ] Database persistence.
- [ ] Assistant retrieval and approved actions.
- [ ] Invalid input and permission denial.
- [ ] Slow network and model unavailable behavior.
- [ ] Mobile and desktop.
- [ ] Logs do not expose secrets or unnecessary personal data.

## 5. Monitoring and iteration

After deployment:
1. Monitor errors, latency, uptime, and model/tool failures.
2. Collect user feedback with consent.
3. Prioritize bugs and usability problems.
4. Update `TASKS.md`.
5. Record lasting decisions in `DECISIONS.md`.
6. Update `MEMORY.md` and architecture when behavior changes.
7. Repeat preview QA before each production release.
