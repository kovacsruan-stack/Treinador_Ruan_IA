# ADR-0001 — Hybrid Data Ownership

- Status: Accepted
- Date: 2026-11-06

## Context
The product integrates with MFIT while requiring complementary configuration, recommendation history and audit metadata. Duplicating official student records creates synchronization, privacy and correctness risks.

## Decision
MFIT remains authoritative for records it owns. The Treinador Ruan IA application may maintain a complementary store for its own settings, versioned business rules, analysis history, approval metadata and audit events. It must not silently overwrite or claim authority over MFIT-owned data.

## Consequences
- The adapter references MFIT records without exposing provider identifiers to users.
- Synchronization is explicit and provenance-aware.
- Conflicts remain visible until resolved through supported workflows.
- Data duplication requires documented purpose, minimization, retention and access controls.
- The complementary database schema must not be designed until required use cases and retention rules are approved.
