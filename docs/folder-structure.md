# Proposed Folder Structure

- `app/`: App Router pages and API endpoints.
- `components/`: UI units grouped by feature (`search`, `recommendations`).
- `lib/db/`: Prisma client and query helpers.
- `lib/recommendation-engine/`: Pure recommendation scoring logic.
- `lib/services/`: API-facing orchestration and DTO assembly.
- `lib/catalog/`: option normalization and deduping for selectors.
- `lib/constants/`: Shared enum-like constants and labels.
- `lib/formatters/`: Presentational formatters (price, labels).
- `prisma/`: Schema, migrations, and seed script.
- `types/`: Shared TypeScript types and API contracts.
- `tests/`: Unit and integration-style tests.
- `api/`: Python tooling workspace (venv, ruff, mypy, pytest setup) for future connectors.

This keeps business logic outside React components and makes recommendation logic independently testable.
