# F03 Quickstart

Run F01 environment instructions, apply migrations, sign in as inventory.demo, create an active category and SKU, replenish then adjust the product, and check availability and history. Search public catalog by name, SKU, barcode and category. Deactivate a product and verify it disappears publicly. Verify with an unauthorized customer session that writes and internal reads are denied. Run PostgreSQL integration and Playwright. E2E-15 uses a held-stock fixture, E2E-27 validates the equal threshold. Sales stock settlement and historical orders are checked by F05/F06/F07.

## Acceptance Verification — 2026-12-13

- Build/typecheck passed locally and both Docker images built. PostgreSQL 17 migration applied locally and through Compose (already applied on the shared demo database).
- Jest 14/14: 10 F01 and 4 F03. AT-INV-01–05 and AT-PRD-01 exercise category consistency, unique codes, price history, stock movements, public output and authorization. E2E-15 uses the approved held-stock fixture and E2E-27 checks the threshold. The parallel case used two staff sessions and accepted only one conflicting reduction.
- Vitest 2/2. Chrome Compose 11/11 and Edge Compose 11/11 including the F03 UI flow and F01 regression. Edge additionally verified 360 px catalog and warehouse layouts.
- Converge T010 closed: viewport checks passed and target-category locking documented. Order snapshots and automated sale stock consumption remain with F05/F06/F07, and remote CI remains pending authorized push.

Approval Authority: Project Owner
Approval Mechanism: Delegated Approval
Technical Verification: Codex Agent
Approval Basis: Constitution 2.0.0 và Quality Gate
Approval Status: Approved under delegated authority for F03 local integration.
