# F05 Tasks

## Foundation
- [ ] T001 Add sales persistence and loyalty hold/ledger migration in apps/api/src/migrations/sales.ts and verify up/down on PostgreSQL.

## US1 — Cart and Checkout
- [ ] T002 Add customer cart routes and test owner access and retained empty cart in apps/api/src/sales and apps/api/test/sales.test.ts. [FR-CART-01]
- [ ] T003 Add atomic checkout using F03/F04 resources and points, with snapshot, prices, rollback and stock/points/promo races. [FR-ORD-01, FR-LOY-01, E2E-05/06/11/21]

## US2 — Payments and Order History
- [ ] T004 Implement private list/detail, cancellation and deadline worker in apps/api/src/sales and Compose. [FR-ORD-02/03/04]
- [ ] T005 Implement simulated attempts and per-receipt refunds. Test boundary, races, excess, failed refund retry and replay. [FR-PAY-01/03, E2E-07/17]

## US3 — Points
- [ ] T006 Implement ledger settlement/release and loyalty history. Verify repeat and failed settlement. [FR-LOY-02/03/04]

## UI and Acceptance
- [ ] T007 Implement customer cart, checkout, order detail and points in apps/web/src; verify via tests/e2e/sales.spec.ts.
- [ ] T008 Converge, run build/lint/Compose and F01–F05 regression, then record acceptance in quickstart.md and development-progress.md.

T001 → T002 → T003 → T004/T005/T006 → T007 → T008. Align status, movement and ledger replays with existing F03/F04 invariants.
