# Tasks: F01 Foundation & Authentication

## Phase 1: Setup

- [x] T001 Set up Node/npm workspaces and dependencies in package.json, apps/api/package.json and apps/web/package.json. Verify install and pin the lockfile. [FND-01/06]

## Phase 2: Foundational

- [x] T002 Implement PostgreSQL migrations and CLI DataSource in apps/api/src/database.ts and apps/api/src/migrations/ covering [Account fields](data-model.md#f01-data-model), [Session fields](data-model.md#f01-data-model), [Login bucket fields](data-model.md#f01-data-model) and [Audit record fields](data-model.md#f01-data-model). [FND-02–04]
- [x] T003 Set up API validation, response shaping, health and OpenAPI in apps/api/src/main.ts and apps/api/src/app.module.ts. [FND-01/05]

## Phase 3: User Story 1 — Login and landing (P1)

- [x] T004 [US1] Implement portal canonicalization, throttling, authorization, sessions and CSRF in apps/api/src/auth/. Preserve [Account identifier and role, Login bucket windows, Session idle/absolute and CSRF proof](data-model.md#f01-data-model). [FR-AUTH-01, FND-04/05]
- [x] T005 [US1] Build two portal forms and six minimal route destinations in apps/web/src/App.tsx. [FR-AUTH-01, SC-01/05]
- [x] T006 [US1] Verify correct/incorrect portal, canonical aliases, threshold boundaries, two expiry clocks and direct authorization in apps/api/test/auth.test.ts and apps/web/src/App.test.tsx. [AT-AUTH-01, SC-01/02/05]

## Phase 4: User Story 2 — End a session (P1)

- [x] T007 [US2] Implement logout and multi-session lifecycle in apps/api/src/auth/ and the web landing page. Verify lock/unlock scope and individual revocation in apps/api/test/auth.test.ts. [FR-AUTH-02, AT-AUTH-02, F01-C09]

## Phase 5: User Story 3 — Change password (P2)

- [x] T008 [US3] Implement password policy, verification and account-wide revocation in apps/api/src/auth/ and apps/web/src/App.tsx. Verify invalid current password, length limits, password blocklist and all sessions in apps/api/test/auth.test.ts. [FR-AUTH-03, AT-AUTH-03, SC-03]

## Phase 6: User Story 4 — Run and verify Foundation (P1)

- [x] T009 [US4] Implement operator bootstrap and demo seed in apps/api/src/bootstrap.ts. Use [Account status and unique manager](data-model.md#f01-data-model), verify repeat behavior. [FND-03, C10]
- [x] T010 [US4] Implement Compose, Nginx and CI in compose.yaml, deploy/ and .github/workflows/. Verify frontend/backend build and pipeline steps. [FND-01/02/06, SC-06]
- [x] T011 [US4] Add Playwright suites in tests/e2e/ and run local and Compose acceptance including backend/DB restart. Update README.md and the quickstart with runnable commands. [FND-02/07, SC-04–06]

## Final Phase: Converge, testing and acceptance

- [x] T012 Compare implementation and evidence against spec, resolve gaps and record real outcomes and waiting cross-feature E2E in docs/development-progress.md and specs/001-foundation-auth/quickstart.md.

## Dependencies & Execution Order

T001 → T002/T003 → US1 → US2/US3 → US4 → T012. API authorization and UI work can be reviewed separately against the same contract. Verify each story with real PostgreSQL where applicable. Bootstrap and deployment may be tested independently once the data model is in place. The first demonstrable slice is US1 with seeded accounts. Runtime evidence remains pending until tests actually run.

## Phase 8: Convergence

- [x] T013 Wire the offline SHA-1 deny corpus into Compose and verify configured-corpus rejection independently of the built-in common-password set in apps/api/test/policy.test.ts per F01-C05 and SC-03 (partial).
