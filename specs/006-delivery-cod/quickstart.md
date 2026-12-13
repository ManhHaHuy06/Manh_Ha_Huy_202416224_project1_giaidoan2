# F06 Quickstart

Apply migrations locally or start Compose with its migration job. Run npm run build, npm run lint and npm test. Run browser scenarios against Compose with Chrome and Edge using E2E_BASE_URL and PLAYWRIGHT_CHANNEL. Create a real F05 order and use delivery staff to claim/start/complete. Verify wrong or missing COD leaves status and attempt unchanged. For D05-A confirm stock is back only after its return. Verify first/second failure, stale assignment, claim race, claim/cancel race and lock guard. Record actual evidence at Acceptance Verification.

## Acceptance Verification — 2026-12-13

- Build, typecheck and lint passed. Jest 44/44 and Vitest 2/2. Delivery migration applied on Compose and verified up/down in a PostgreSQL test transaction.
- PostgreSQL HTTP workflows covered E2E-01/02/08/09/10/23/29. Claim/claim, claim/cancel and claim/staff lock serialized. Replaying successful COD or prepaid completion created one stock movement and one set of loyalty entries, with at most one accepted payment. A mismatched COD replay was rejected.
- D05-A covered before return, after return on first failure, customer cancellation after first failure, and final failure with one refund for the captured total including the fee. D07-A denies employee lock while work is open.
- Chrome and Edge Playwright passed 16/16 each on Docker Compose. Checked queue and recipient visibility, COD short-versus-exact confirmation, failure form and responsive layout at 360/768/1280 px. Activity, order state and delivery sequence pairs were validated with PlantUML 1.2025.4.
- GitHub Actions is pending remote execution. Vite reports the existing bundle size warning. F07 D11 still requires owner decisions.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 and Quality Gate
- Approval Status: Approved under delegated authority for F06 local integration
