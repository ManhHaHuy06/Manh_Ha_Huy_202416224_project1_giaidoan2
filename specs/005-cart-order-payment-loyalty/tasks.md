# F05 Tasks

## Foundation
- [x] T001 Add sales persistence and loyalty hold/ledger migration in apps/api/src/migrations/sales.ts and verify up/down on PostgreSQL.

## US1 — Cart and Checkout
- [x] T002 Add customer cart routes and test owner access and retained empty cart in apps/api/src/sales and apps/api/test/sales.test.ts. [FR-CART-01]
- [x] T003 Add atomic checkout using F03/F04 resources and points, with snapshot, prices, rollback and stock/points/promo races. [FR-ORD-01, FR-LOY-01, E2E-05/06/11/21]

## US2 — Payments and Order History
- [x] T004 Implement private list/detail, cancellation and deadline worker in apps/api/src/sales and Compose. [FR-ORD-02/03/04]
- [x] T005 Implement simulated attempts and per-receipt refunds. Test boundary, races, excess, failed refund retry and replay. [FR-PAY-01/03, E2E-07/17]

## US3 — Points
- [x] T006 Implement ledger settlement/release and loyalty history. Verify repeat and failed settlement. [FR-LOY-02/03/04]

## UI and Acceptance
- [x] T007 Implement customer cart, checkout, order detail and points in apps/web/src; verify via tests/e2e/sales.spec.ts.
- [x] T008 Converge, run build/lint/Compose and F01–F05 regression, then record acceptance in quickstart.md and development-progress.md.

T001 → T002 → T003 → T004/T005/T006 → T007 → T008. Align status, movement and ledger replays with existing F03/F04 invariants.

## Phase 6: Convergence

- [x] T009 Align checkout catalog visibility with the public catalog and let customers preview eligible promotions for the whole saved cart. [FR-CART-01, FR-ORD-01, FR-PRO-02]
- [x] T010 Preserve large earned and held point values across checkout and completion, test inaccessible categories, and verify that the worker resumes its durable queue after restart. [FR-LOY-01/02, FR-PAY-03, NFR-05]
- [x] T011 Verify browser regression on reused Compose data by following inventory pagination to the seeded product. Check sales details at 360/768/1280 px and label SALE in inventory history. [NFR-06/11, FR-LOY-02]
- [x] T012 Fix the account/session lock order exposed by concurrent logout and activity during end-to-end regression. Add PostgreSQL concurrent logout coverage. [F01 AUTH regression]
