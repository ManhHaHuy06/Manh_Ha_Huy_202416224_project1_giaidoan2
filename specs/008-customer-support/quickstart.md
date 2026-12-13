# F08 Quickstart

Start existing Compose with migrations and worker; sign in as support staff and enable availability. Create member tickets with and without own orders, review allocation and FIFO, respond, wait, resolve/reopen and close. Verify transfer, lock and unlock behavior. Run npm run build, npm run lint and npm test; use Chrome and Edge Playwright against Compose. Record actual evidence.

## Acceptance Verification — 2026-12-13

- Build, typecheck, lint and Support migration passed. PostgreSQL Jest 57/57 and web Vitest 2/2.
- API/PostgreSQL covered E2E-12/13/24/25/30, including owned order linking, FIFO/Least Workload, concurrent dispatch, a 73-hour RESOLVED ticket, ownership and write revocation after two transfers, text-only and manager read-only access, D07 lock guard and explicit availability after unlock.
- Chrome and Edge on Docker Compose each passed 18/18. Verified customer creation, worker assignment, conversation, resolution and customer closure, plus 360/768/1280 px. Converge fixed the staff switch reading prior readiness and the inventory test targeting an exact next-page control against a longer catalog.
- GitHub Actions pending remotely. Build has the existing bundle size warning.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 and Quality Gate
- Approval Status: Approved under delegated authority for F08 local integration
