.PHONY: setup dev lint test lint-web lint-api test-web test-api

setup:
	pnpm install
	pnpm prisma:generate
	python3 -m venv api/.venv
	. api/.venv/bin/activate && pip install -U pip && pip install -e ./api[dev]

dev:
	pnpm dev

lint: lint-web lint-api

lint-web:
	pnpm lint

lint-api:
	. api/.venv/bin/activate && cd api && ruff check . && mypy src tests

test: test-web test-api

test-web:
	pnpm test

test-api:
	. api/.venv/bin/activate && cd api && pytest -q
