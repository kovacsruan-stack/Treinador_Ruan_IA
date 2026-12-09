# Treinador Ruan AI

A specification project for an assistant supporting student management, training workflows, and personal-trainer operations, with a planned integration to MFIT Personal through available MCP tools.

## Goals

- Read authorized student information.
- Support workout planning, review, and follow-up.
- Organize strength training, adult functional training, Kids functional training, and online coaching.
- Identify gaps and inconsistencies for human review.
- Support communication and operations without replacing professional judgment.

## Security principles

1. MFIT remains the source of truth for its own records.
2. Read and validate before proposing changes.
3. No write operation without specific approval.
4. Distinguish observed data, reports, inferences, recommendations, and executed actions.
5. Privacy by default and data minimization.
6. AI does not diagnose or replace professional assessment.

## Project status

The documentation describes a foundation/specification phase. MFIT MCP integration capabilities were identified and functionally audited; the custom application has not yet been implemented, according to the main README.

## Documentation

See `docs/` for architecture, contracts, MCP capability audit, error handling, threat model, business rules, quality gates, and roadmap.

## Privacy

Keep this repository private while operational documentation, examples, or fixtures may contain information related to students or training data. Publication requires data sanitization and Git history review.

## AI-assisted development (Vibecoding)

This project is built using Vibecoding, an AI-assisted software development approach. AI tools support solution exploration, documentation implementation, refactoring, documentation, and testing. Requirements, architecture decisions, review, validation, and accountability for the result remain under human direction. AI does not replace professional judgment, privacy controls, tests, or validation.

## Languages

- [Português (Brasil)](README.pt-BR.md)
- [English](README.en.md)

## Documentation index

Browse the [English index](docs/README.en.md) or [Portuguese index](docs/README.md) for architecture, MFIT MCP contracts, business rules, security, quality gates, ADRs, and synthetic fixtures.
