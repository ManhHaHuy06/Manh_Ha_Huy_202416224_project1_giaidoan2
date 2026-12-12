# F01 quickstart and validation

1. Use Node 24 LTS and Docker Compose. Copy .env.example to .env and supply local DB, session-signing and demo credentials. Leave real data and credentials out of Git.
2. Run npm ci, docker compose up -d db, npm run migrate, npm run seed, then npm run dev:api and npm run dev:web. Open the Vite URL, exercise both login portals and all six landing roles.
3. Run npm run build, npm run lint, npm test and npm run test:e2e. Capture real results for FR-AUTH-01–03 and SC-01–06. Use two isolated browser contexts to verify session scope and a separate PostgreSQL test database from the demo database.
4. Run docker compose up -d --build and repeat AUTH via the Nginx URL. Restart backend and PostgreSQL individually, wait for health, and confirm the unexpired session and seeded data remain. Rerun the manager bootstrap with a different secret and verify no account or credential change. Document withheld remote CI and cross-feature E2E separately.

See [HTTP contract](contracts/auth.md) and [F01 spec](spec.md). Use the [operating instructions](../../README.md#chạy-f01) for environment variables and demo identifiers.

## Acceptance verification — 2026-12-13

| Evidence | Result |
| --- | --- |
| Install and build | Node 24.24.0, Windows npm install, Linux workspace npm ci and Compose image build succeeded. Runtime npm audit found zero known vulnerabilities at the time of the run. Development dependency audit reported 18 moderate advisories. |
| Static checks and PostgreSQL | TypeScript checks passed. PostgreSQL 17 migration applied on local and a clean Compose volume. Demo seed produced six active roles. |
| Unit and integration | Jest 10/10 and Vitest 2/2. Real PostgreSQL API cases cover portal and ownership, throttle contention, two timers, logout, all-session revocation, CSRF, offline blocklist and bootstrap. |
| Playwright | Edge local 10/10 and Chrome Compose 10/10. Includes 360/768/1280 keyboard/layout checks and baseline E2E-34. Reran Chrome after wiring the offline corpus. |
| Restart and provisioning | Jest opened a fresh backend app and DB connection and reused an existing session. Compose API and PostgreSQL restarted, and existing sessions still resolved in the Compose and local paths. Both bootstrap CLIs kept the same manager and credential on repeat. Compose verified rejection of a configured offline corpus entry. |
| Waiting dependencies | E2E-18 and E2E-28 need F02. Other multi-feature E2E cases await their owners. GitHub Actions execution awaits separately authorized push. |

Converge identified missing deployment wiring and evidence for the offline deny corpus (T013). Added a read-only mount, verified fingerprint lookup and reran applicable suites. The bundled corpus is a demo sample and can be replaced by an operator-supplied offline corpus.

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Approval Status: Approved under delegated authority for F01 local integration. Final acceptance remains with the Project Owner.
