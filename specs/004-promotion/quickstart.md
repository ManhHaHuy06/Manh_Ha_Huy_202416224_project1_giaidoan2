# F04 Quickstart
Apply migrations and sign in as manager to create a current promotion. Use member preview with an active product and verify VND, cap, expiry, channel and minimum. Cashier preview with no member must show no offer. Run Jest for real PostgreSQL races, replay and limit-reduction rejection, and Playwright for administration and preview. Real order/POS acceptance E2E-21/22 waits F05/F07.

## Acceptance Verification — 2026-12-13

T001–T008 complete. Build, typecheck, lint and PostgreSQL 17 migration passed. Jest 23/23 and Vitest 2/2 passed. Playwright Edge on Docker Compose passed 14/14 after Converge. T008 covers a 3 billion VND subtotal and removal of the previous selection when the quantity changes. The browser suite covers the manager publishing a campaign and the member selecting an offer priced on the server.

E2E-21 and E2E-22 have domain-level evidence for reservations and channel eligibility. Full checkout and POS verification belong to F05 and F07. GitHub Actions is pending remote execution. Vite reported a bundle size warning. Build completed successfully.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 and Quality Gate
- Approval Status: Approved under delegated authority for F04 local integration
