# F05 Quickstart

Use Node 24 and existing local PostgreSQL/Compose. Apply migrations with the repository migration entrypoint. Run npm run build, npm run lint and npm test. Build and start Compose, run Playwright against port 8087 in both Chrome and Edge. Verify stock/points/promotion races, failed payment retry, strict expiration, refunds after cancel/late/excess payment, and restart durability. Record actual outcomes at Acceptance Verification.

## Acceptance Verification — 2026-12-13

- Build, typecheck and lint passed. Jest 36/36, Vitest 2/2. Sales and point-range migrations applied in Compose and verified by rollback/reapply on the dedicated test database.
- E2E-05/06/11/21 were verified through checkout and PostgreSQL. E2E-07/17/28 covered cancellation replay, refund retry, expired order with a late receipt, and a member lock with durable refund and history. The customer browser flow checks an initial failed attempt, successful retry, cancellation and full refund.
- Docker Compose Chrome and Edge passed 15/15 each. Order detail fits 360/768/1280 px. Chrome ran with F05_VERIFY_WORKER_RESTART=1. The refund stayed pending while sales-worker was stopped and succeeded after restart. F01 logout concurrency and the F03 catalog selection/pagination regression were verified in the final suite.
- F06 owns physical delivery and COD handoff, including full E2E-01/02/08/09/10/23/29. F07 owns POS transactions and full cross-channel purchases. Remote GitHub Actions is pending. Build output includes the existing Vite bundle size warning.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 and Quality Gate
- Approval Status: Approved under delegated authority for F05 local integration
