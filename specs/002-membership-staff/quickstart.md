# F02 validation

Run main local workflows and apply migrations. Register a member with a synthetic mobile, sign in, edit profile, manage addresses and verify cross-member denial. From a manager session create staff, refuse creating a manager, change statuses with a reason and test revoked sessions. Cashier can identify membership only. Use a PostgreSQL fixture for an open order/ticket guard; verify unlocking never restores sessions. Run npm test and Playwright including AUTH and Inventory regression. E2E-28 order and refund assertions remain for F05, and actual assignment flows for F06/F08.

## Acceptance Verification — 2026-12-13

- Converge compared all eight FR/AT against real API/UI, the F01 session path, and PostgreSQL constraints. No outstanding F02 implementation gap. Cross-feature behavior stays tracked below.
- Local build and typecheck passed. PostgreSQL 17 applied the F02 migration; Compose rebuilt the API and SPA and became healthy.
- Jest 19/19 (including five F02 cases), Vitest 2/2. Evidence includes concurrent duplicate registration and default address changes, E2E-18, D07-A for ticket/delivery fixtures and an assignment-versus-lock race. E2E-28 verified revocation and no restoration after unlock.
- Edge Compose 13/13 including F01 and F03 regression. The first Chrome suite failed in the browser test because the login form reused the registration phone locator before navigation. The test now waits for the login route.
- Remaining dependencies: E2E-28 order/refund history at F05, real delivery/ticket assignments at F06/F08. GitHub Actions remains unrun without an authorized push.

Approval Authority: Project Owner
Approval Mechanism: Delegated Approval
Technical Verification: Codex Agent
Approval Basis: Constitution 2.0.0 and Quality Gate
Approval Status: Approved under delegated authority for F02 local integration.
