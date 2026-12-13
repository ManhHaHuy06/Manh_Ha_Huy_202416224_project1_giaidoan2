# F04 Tasks

## Setup and Foundation

- [x] T001 Reuse existing workspaces, integration DB and Compose. Add promotion migration with constraints and unique order reference in apps/api/src/migrations/promotion.ts. [data-model.md]

## US1 Manage Programs

- [x] T002 [US1] Implement manager API and audit in apps/api/src/promotion. Enforce the limit-reduction rule in the campaign transaction. [FR-PRO-01]
- [x] T003 [US1] Build manager page create, update, activate and stop actions in apps/web/src/Promotion.tsx. [AT-PRO-01]

## US2 Evaluate and Reserve

- [x] T004 [US2] Add authenticated server-priced preview and one selection in apps/api/src/promotion and apps/web/src/Promotion.tsx. [FR-PRO-02]
- [x] T005 [US2] Export transactional hold/consume/release and prove eligibility, replay, limit updates and races on PostgreSQL in apps/api/test/promotion.test.ts. [BR-PRO-01, domain evidence for E2E-21/22]
- [x] T006 [US2] Verify UI and F01–F03 regression via tests/e2e/promotion.spec.ts. [AT-PRO-01/02]

## Acceptance

- [x] T007 Converge and run build, test, Compose, regression. Record evidence in quickstart.md and docs/development-progress.md.

T001 → T002/T004/T005 → T003/T006 → T007. Both UI roles can proceed after the API contract is in place.

## Phase 7: Convergence

- [x] T008 Support warehouse-priced subtotals above the int32 range in SQL filters and clear a stale selection when quote inputs change. Add boundary and browser coverage per FR-PRO-02 (partial).
