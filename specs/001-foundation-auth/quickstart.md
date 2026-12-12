# F01 quickstart and validation

1. Use Node 24 LTS and Docker Compose. Copy .env.example to .env and supply local DB, session-signing and demo credentials. Leave real data and credentials out of Git.
2. Run npm ci, docker compose up -d db, npm run migrate, npm run seed, then npm run dev:api and npm run dev:web. Open the Vite URL, exercise both login portals and all six landing roles.
3. Run npm run build, npm run lint, npm test and npm run test:e2e. Capture real results for FR-AUTH-01–03 and SC-01–06. Use two isolated browser contexts to verify session scope and a separate PostgreSQL test database from the demo database.
4. Run docker compose up -d --build and repeat AUTH via the Nginx URL. Restart backend and PostgreSQL individually, wait for health, and confirm the unexpired session and seeded data remain. Rerun the manager bootstrap with a different secret and verify no account or credential change. Document withheld remote CI and cross-feature E2E separately.

See [HTTP contract](contracts/auth.md) and [F01 spec](spec.md). Commands are design targets until verified.
