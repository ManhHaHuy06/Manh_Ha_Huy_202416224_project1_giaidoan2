# F05 Implementation Plan

## Summary
Customer-owned cart, atomic online checkout, server-driven simulated payment, expiration and refund, order history and loyalty ledger. Shared delivery settlement is internal for F06; POS and D11 stay in F07.

## Technical Context
NestJS/TypeORM, PostgreSQL 17, React/Ant Design, Jest/Vitest/Playwright and existing Compose. Use cookie session/CSRF and customer ownership checks. Use VND integers with safe-range checks and server calculations. Existing UI routes and host security remain in use.

## Constitution Check
Gate passes for existing stack and scope. Protect ownership and member status, serialize competing transitions, keep snapshot and audit history. Test postgres races, idempotency, rollback, permissions and restart. See research, contract and evidence.

## Project Structure
API in apps/api/src/sales and migrations, tests in apps/api/test, customer UI in apps/web/src, Compose worker from API build. No new packages. F06/F07 consume internal transactional operations.

## Complexity Tracking
One database transaction per command. SQL row locks and constraints replace distributed coordination. Persist worker work as order/attempt/refund rows.
