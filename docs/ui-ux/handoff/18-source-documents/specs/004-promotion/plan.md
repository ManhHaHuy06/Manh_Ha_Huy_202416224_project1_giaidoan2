# F04 Implementation Plan — Promotion
Branch codex/004-promotion · [Spec](spec.md) · F04-A confirmed by Project Owner.

## Summary
A Promotion module stores and administers campaigns and provides a server-priced eligibility preview for members and authenticated cashiers. The module exports transaction-bound hold/consume/release methods for the forthcoming checkouts. No public route creates reservations.

## Technical Context
Existing Node 24, Nest 11, TypeORM, PostgreSQL 17, React SPA and Docker. Amounts are whole VND and fractional percentages are represented exactly as basis points. Store zoned timestamps as timestamptz. Test using existing real PostgreSQL suite and Playwright.

## Constitution Check
Pre-research: two FR, manager permission and member eligibility, no fabricated orders. Post-design: actor checked by F01, use F03 product price, F02 member identity, transactional campaign lock, acquisition/reconciliation idempotency, no new dependencies. Snapshot validity remains unchanged by configuration edits. E2E-21/F05, E2E-22/F07 remain waiting for real checkout; their domain effects tested now.

## Project Structure
apps/api/src/promotion, apps/api/src/migrations/promotion.ts, apps/web/src/Promotion.tsx, apps/api/test/promotion.test.ts and tests/e2e/promotion.spec.ts. See [research](research.md), [model](data-model.md), [contracts](contracts/promotion.md), [quickstart](quickstart.md).
