# Tasks: F03 Inventory & Catalog

## Phase 1 Setup

- [x] T001 Reuse the AUTH build, session and PostgreSQL integration environment in compose.yaml and apps/api.

## Phase 2 Foundation

- [x] T002 Create category/product and stock/price history migration in apps/api/src/migrations/inventory.ts, mapped to [all fields](data-model.md#f03-data-model).

## Phase 3 US1 category, product and price

- [x] T003 [US1] Implement role/CSRF and category/product/price routes in apps/api/src/inventory and use lock discipline in research.md. [FR-INV-01–03]
- [x] T004 [US1] Implement management forms in apps/web/src/Inventory.tsx. Check validation, pricing history and disallowed state changes in apps/api/test/inventory.test.ts.

## Phase 4 US2 stock

- [x] T005 [US2] Implement stock movements, warning and history in apps/api/src/inventory, apps/web/src/Inventory.tsx. [FR-INV-04/05]
- [x] T006 [US2] Test PostgreSQL constraints and competing changes in apps/api/test/inventory.test.ts. [E2E-15/27]

## Phase 5 US3 public catalog

- [x] T007 [US3] Implement public list/filter/detail in apps/api/src/inventory and apps/web/src/Catalog.tsx. [FR-PRD-01]
- [x] T008 [US3] Test direct authorization, public projection and search in apps/api/test/inventory.test.ts and browser navigation in tests/e2e/inventory.spec.ts.

## Phase 6 Testing and acceptance

- [x] T009 Run Converge, build, tests, F01 regression, and record evidence in quickstart.md and docs/development-progress.md. Keep dependent order/settlement tests pending.

Order T001 → T002 → US1 → US2/US3 → T009. Public catalog integration and stock tests can proceed independently after T003.

## Phase 7: Convergence

- [x] T010 Add F03 narrow-viewport catalog and warehouse checks for NFR-06 and align category-lock documentation with the one-target-row implementation per plan and SC-04 (partial).
