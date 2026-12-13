# F07 Quickstart

Use the existing Node and PostgreSQL setup or start Compose with the migration job and sales worker. Sign in as cashier and run guest cash and member simulated payment scenarios. Verify receipt/invoice, points consent, replay, wrong owner, immediate release after no collection, 15-minute timeout and restart persistence, late success and auto-refund. Run build, lint, PostgreSQL integration tests and Chrome/Edge against Compose. Record observed evidence under Acceptance Verification.

## Acceptance Verification — 2026-12-13

- Build, typecheck, lint and both POS migrations passed on PostgreSQL 17. Jest 52/52, Vitest 2/2.
- E2E-03/04/22/31 covered in PostgreSQL HTTP tests. Covered cashier ownership, CSRF, guest and consent, zero due, exact cash, shared online/POS stock/points/offer constraints, one invoice, idempotent start and lock order with worker settlement.
- D11 cases covered deadline, durable hold during reconciliation, release after verified uncollected, revalidation at retry, and one full automatic refund for the old transfer receipt while the new attempt settles independently.
- Playwright Chrome and Edge passed 17/17 each on Docker Compose. Chrome with F07_VERIFY_WORKER_RESTART=1 verified the pending transfer result persisted while sales-worker was stopped, then processed after start. Checked 360/768/1280 px and cashier invoice view.
- Remote GitHub Actions pending. Build retains the existing Vite bundle-size warning.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 and Quality Gate
- Approval Status: Approved under delegated authority for F07 local integration
