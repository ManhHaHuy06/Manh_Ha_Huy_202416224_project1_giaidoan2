# F06 Tasks

## Foundation
- [x] T001 Add delivery assignment migration, role-scoped module and verify PostgreSQL.

## US1 — Claim, return, start
- [x] T002 Add projected queue, assigned work and exclusive claim. Cover D07 lock and customer cancellation races. FR-DLV-01, E2E-09.
- [x] T003 Add start and return with reason, stale assignment handling and history. FR-DLV-02/05/06, E2E-23.

## US2 — Settlement
- [x] T004 Implement COD exact settlement and D05-A failure transitions using F05 transactions. Cover E2E-01/02/08/10/29.

## UI and Acceptance
- [ ] T005 Deliver employee UI and browser workflows for queue, own detail, COD and history.
- [ ] T006 Run Converge, build, lint, PostgreSQL and browser regression, and record Acceptance Verification.

T001 → T002 → T003/T004 → T005 → T006.
