# F08 Tasks

- [x] T001 Add schema for support tickets, messages, audit, and staff availability reset.
- [x] T002 Add owner-scoped creation and Least Workload/FIFO worker, with concurrent PostgreSQL coverage. FR-SUP-01/02/07, E2E-12/25.
- [x] T003 Add scoped list/detail, text-only messages, wait/resolve/reopen/close and D07 work retention. FR-SUP-03/04/05, E2E-13/24/30.
- [x] T004 Add manager transfer with active availability check and revalidation against concurrent writes. FR-SUP-06, E2E-30.
- [x] T005 Add role-specific responsive UI and browser scenario.
- [x] T006 Converge, run build, lint, PostgreSQL and Compose regression, and record acceptance.

T001 → T002 → T003/T004 → T005 → T006.

## Phase 5: Convergence

- [x] T007 Verify second-transfer write revocation and stable initial tie-breaking under parallel queue dispatch. Show prior and next assignees in manager history. [FR-SUP-02/05/06, E2E-25/30]
- [x] T008 Load persisted availability before rendering the staff switch. Verify full browser regression with reused Compose data. [FR-SUP-07]
- [x] T009 Make the shared inventory regression distinguish Next Page from the multi-page jump control on longer catalogs. [F03 regression]
