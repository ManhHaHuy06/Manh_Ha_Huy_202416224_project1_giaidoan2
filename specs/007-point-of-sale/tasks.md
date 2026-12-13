# F07 Tasks

## Foundation and US1
- [x] T001 Add POS sale, attempt, invoice, durable result schemas and shared resource settlement in apps/api/src.
- [x] T002 Add cashier-owned attempt creation and current server pricing with member consent and guest checks. FR-POS-01, E2E-22/31.
- [x] T003 Verify shared stock, points and offer races against online checkout on PostgreSQL.

## US2 — Payments
- [x] T004 Process exact cash, transfer simulation, zero-due, deadline, uncollected release and old-attempt refund. FR-POS-02, AT-POS-02.
- [x] T005 Verify replay, deadline, late refund, wrong owner, and restart persistence.

## US3 — History and Acceptance
- [x] T006 Add invoice, combined member history and cashier UI with browser paths. FR-POS-03, FR-LOY-04, E2E-03/04.
- [x] T007 Converge, run regression and record Acceptance Verification.

T001 → T002 → T003/T004 → T005/T006 → T007.

## Phase 6: Convergence

- [x] T008 Deduplicate repeated start requests by cashier and request key. Serialize the transfer worker with cashier writes using the same actor/order lock order. Verify pending hold, one invoice and simultaneous transfer settlement and cashier start. [FR-POS-02, NFR-04/05]
