# Security Policy

## Supported deployment status

Treinador Ruan IA is under active development. The repository currently contains domain rules and application use cases, but does not yet provide a production-ready hosted service, concrete persistence, or active MFIT/WhatsApp integrations. Do not deploy it with real student data until the production-readiness checklist below is complete.

## Reporting a vulnerability

Do not open a public issue containing credentials, personal data, student records, exploit details, or other sensitive information. Contact the repository owner privately through GitHub's private vulnerability reporting feature, if enabled, or another private channel already agreed with the owner. Include:
- affected commit, file, and component;
- impact and conditions required to reproduce;
- a minimal reproduction without real personal data;
- suggested mitigation, if known.

Do not include real student or child data in test fixtures or reports.

## Security invariants

- Never commit API keys, tokens, passwords, session cookies, private keys, or production environment files.
- Treat all browser input and all external provider responses as untrusted.
- Enforce owner/workspace authorization on the server for every request; never trust a workspace ID supplied by the browser as proof of access.
- Keep MFIT and WhatsApp credentials server-side and use only official, documented provider capabilities.
- Do not bypass provider permissions, scrape private interfaces, or access MFIT databases directly.
- Require a preview and explicit, fingerprint-bound approval for important external writes.
- Use idempotency keys and reconcile uncertain outcomes; never blindly retry a write whose result is unknown.
- Persist consent evidence and honor revocation before any automated communication.
- Minimize personal data in logs. Never log message bodies, authentication secrets, health details, or children's personal information by default.
- Scope every repository query by the authenticated workspace and test cross-workspace access denial.
- Use integer minor units for money and preserve financial audit history; reverse entries rather than deleting posted history.

## Production-readiness checklist

- [ ] Threat model and data-flow review completed.
- [ ] Concrete authentication, session management, CSRF protection, and server-side owner authorization implemented.
- [ ] Database migrations, least-privilege credentials, transaction boundaries, uniqueness constraints, and backup/restore tested.
- [ ] Rate limiting, request size limits, input validation, secure headers, and restrictive CORS implemented.
- [ ] Secrets stored in a secret manager and rotation procedure documented.
- [ ] Audit trail protected from ordinary application mutation.
- [ ] LGPD review, retention schedule, deletion/export procedures, and child-data safeguards approved.
- [ ] MFIT integration contract tests use only verified official schemas and authorized operations.
- [ ] WhatsApp provider, opt-in/opt-out, template approval, rate limits, delivery reconciliation, and kill switch tested.
- [ ] CI, dependency/security scanning, operational alerts, incident response, and rollback procedures verified.
- [ ] End-to-end tests completed in a non-production environment with synthetic data.

## Safe development

Use synthetic fixtures. Keep production data out of local logs, screenshots, test snapshots, and issue trackers. Any real external write or message send must be explicitly authorized and separately reviewed.
