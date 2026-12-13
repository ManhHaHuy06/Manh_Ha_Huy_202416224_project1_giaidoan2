# F09 Quickstart

Use existing Compose and PostgreSQL. Complete an online, member POS or support flow then submit an eligible review. Verify another customer cannot read or submit it, parallel repeat is rejected, and manager and staff projections follow assigned scope. Run npm run build, npm run lint and npm test, then Playwright on Chrome and Edge. Record acceptance evidence.

## Acceptance Verification — 2026-12-13

- Build, typecheck and lint passed. Reviews migration applied on PostgreSQL. Jest 60/60 and Vitest 2/2.
- E2E-14/26/33 verified at API/PostgreSQL for online and member POS order eligibility, the exact 30-day cutoff, closed ticket, concurrent duplicate and unchanged review. Covered wrong owner, guest exclusion and unsuccessful source state.
- Access tests covered exact ticket-linked order, sibling order of the same member, current/final assignee, former assignee after transfer, separate last resolver attribution, manager view and scoped pagination.
- Chrome and Edge Compose passed 19/19 each, including customer review and manager support-view flow and viewport sizes 360/768/1280 px. GitHub Actions pending remote execution. Build has the existing bundle-size warning.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 and Quality Gate
- Approval Status: Approved under delegated authority for F09 local integration
