# F09 Tasks

- [x] T001 Add PostgreSQL review tables with foreign keys and per-source uniqueness.
- [x] T002 Add owner read/write eligibility for online, POS and closed ticket, exact clock boundary and replay tests. FR-REV-01/03, E2E-14/26/33.
- [x] T003 Add manager/staff internal read scope (list/detail), type selection and negative permission tests. FR-REV-02.
- [x] T004 Add member form and review result on order/ticket history and manager/staff UI. Verify browser conversations.
- [x] T005 Converge, run full regression and record Acceptance Verification.

T001 → T002/T003 → T004 → T005.

## Phase 5: Convergence

- [x] T006 Keep form and submission state keyed by target so switching records cannot display a prior review. Verify a second source remains eligible and pagination preserves scoped results. [FR-REV-01/02/03]
