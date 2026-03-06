# AGENTS.md

This repository uses a split stack and strict quality gates.

## Tooling and Environments

- Web workspace must use `pnpm` (not npm/yarn).
- API workspace must use a Python virtual environment (`python -m venv .venv` or equivalent).

## Required Linters, Type Checks, and Tests

### API (Python)

- Linting: `ruff`
- Type checking: `mypy`
- Tests: `pytest`

### Web

- Linting: `eslint`
- Formatting: `prettier`

## Mandatory Validation After Any Change

After making code changes, always run lint and tests before considering work complete.

## Required Task Entrypoints

Add and maintain Makefile targets (or equivalent package scripts) for:

- `setup`
- `dev`
- `test`
- `lint`

These targets/scripts should cover both web and api workflows where applicable.

## Data Collection and Compliance Constraints

- Never implement Terms-of-Service-breaking scraping.
- Retailer connectors must remain stubs unless official API/feed access and keys are explicitly provided.
- If official credentials are unavailable, do not bypass access controls or simulate unauthorized integrations.
