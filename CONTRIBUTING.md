# Contributing

## Before changing behavior
1. Read the project charter, business rules, AI behavior contract and security policy.
2. Check the MFIT operation catalog and schema validation matrix.
3. Confirm the provider supports the intended operation.
4. Update contracts and tests before implementation when behavior changes.

## Safety
- Never commit real student data, contact details, credentials, tokens or raw provider payloads.
- Use synthetic fixtures.
- Do not bypass MFIT permissions or bulk-data restrictions.
- Never confirm an external write without explicit approval tied to the exact preview.
- Do not expose provider identifiers, edit tokens or cursors in user-facing surfaces.

## Engineering
- Keep domain logic independent from provider SDKs and AI models.
- Validate inputs at runtime at every external boundary.
- Prefer small, cohesive changes and deterministic tests.
- Document assumptions, limitations and operational failure modes.
- Do not mark a feature verified without reproducible evidence.

## Pull requests
Include purpose, scope, tests, security/privacy impact, migration/rollback notes and screenshots where relevant. State explicitly when provider behavior has not been validated.
