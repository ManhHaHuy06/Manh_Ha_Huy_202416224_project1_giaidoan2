# Implementation Plan: F03 Inventory & Catalog

Branch codex/003-inventory-catalog. See [spec](spec.md).

## Summary
Implement internal category/product/price/stock actions and public catalog browsing. Use F01 session and CSRF enforcement, PostgreSQL migration and one Inventory module. Keep checkout and automatic sale consumption as dependent feature work.

## Technical Context
Node 24, Nest 11, TypeORM transactional EntityManager, PostgreSQL 17, React and Ant Design. Existing API and Nginx paths. Jest/Supertest against the dedicated PostgreSQL test DB and Playwright through the web entry.

## Constitution Check
Before research: six FR are traced, inventory invariant and server authorization are required. After design: use single database, role-scoped transactions for writes, row-level locks for category and stock consistency, constraints and tests. No baseline, role or architecture changes. F02 is not a prerequisite.

## Project Structure
apps/api/src/inventory, apps/api/src/migrations/inventory.ts, apps/api/test/inventory.test.ts, apps/web/src/Inventory.tsx and Catalog.tsx, tests/e2e/inventory.spec.ts. Wire to F01 entry points. See [research](research.md), [model](data-model.md), [contract](contracts/inventory.md), and [quickstart](quickstart.md).
