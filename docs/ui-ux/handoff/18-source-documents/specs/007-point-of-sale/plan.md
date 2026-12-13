# F07 Implementation Plan

## Summary
Build cashier POS for member and guest sales. Persist a sale reference and independent payment attempts, each with the checkout snapshot and reservations. Apply D11 timeout, reconciliation, release, retry and automatic late refund. Record one invoice and ledger settlement for a completed sale.

## Technical Context
Use the existing NestJS/TypeORM, PostgreSQL 17, React and Node worker in Compose. Reuse sales order lines, inventory, promotion and loyalty projection. A POS attempt uses channel POS in shared storage. The customer online endpoints stay scoped to ONLINE. Retain all repository authorization and CSRF conventions.

## Constitution Check
Amounts originate on the server. Maintain exclusive invoice settlement and replay handling. Only the cashier who created a cash transaction can reconcile it and only while active. Worker handles trusted simulated transfer events. No new stack, third-party integration or real funds.

## Project Structure
apps/api/src/pos, shared sales resource settlement, migration and worker integration. POS UI in apps/web/src and tests in apps/api/test and tests/e2e.

## Complexity Tracking
One sale reference serializes retry through uniqueness. Each attempt owns reservations and snapshot. The same database transaction settles/releases resources and records outcome. Persist simulated event and refund work in PostgreSQL.
