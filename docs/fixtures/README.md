# Synthetic Test Fixtures

Only synthetic, non-identifying examples belong in this directory. These fixtures represent the application's normalized domain model, not the MFIT provider's raw JSON schema.

Rules:
- Never copy real student names, emails, phones, measurements, health data, IDs, tokens, cursors or provider payloads.
- Mark every fixture synthetic.
- Keep provider contract fixtures separate and add them only after sanitization and schema verification.
- Tests must not rely on fixtures as proof that MFIT accepts the same shape.
