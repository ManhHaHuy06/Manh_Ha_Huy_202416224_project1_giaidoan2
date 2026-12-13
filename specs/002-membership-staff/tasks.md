# Tasks — F02

## Phase 1 Setup
- [x] T001 Reuse F01/F03 workspaces, Compose, test DB and the F02 feature pointer.

## Phase 2 Foundation
- [x] T002 Create membership, wallet, address, history and open-work constraints defined in data-model.md via apps/api/src/migrations/membership.ts.

## Phase 3 US1 registration and own profile/addresses
- [x] T003 [US1] Implement registration and self service models/routes in apps/api/src/membership. [FR-MEM-01–03]
- [x] T004 [US1] Add membership registration and profile/address UI in apps/web/src/Membership.tsx. [AT-MEM-01–03]

## Phase 4 US2 member lookup and locking
- [x] T005 [US2] Implement role-based search and member status with session revocation in API and UI. [FR-MEM-04/05]

## Phase 5 US3 staff directory and lock guard
- [x] T006 [US3] Implement four-role management, audit and D07-A guard, API and UI. [FR-STF-01–03]

## Phase 6 Converge and acceptance
- [x] T007 Verify eight AT, registration concurrency, direct denial, role projection, E2E-18 and scoped E2E-28 using apps/api/test/membership.test.ts and tests/e2e/membership.spec.ts.
- [x] T008 Run Converge, build, test and F01/F03 regression. Record gates and evidence in quickstart.md and docs/development-progress.md.

T001/T002 → T003–T006 → T007/T008. Self-service and manager UI can be verified independently once protected routes exist. Future F06/F08 integrate actual assignments, F05 verifies orders/refund history.
