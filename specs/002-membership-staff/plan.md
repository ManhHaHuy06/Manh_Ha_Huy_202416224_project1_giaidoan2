# F02 Implementation Plan — Membership & Staff

**Branch** codex/002-membership-staff · **Spec** [F02](spec.md) · **Precondition** D07-A approved by Project Owner.

## Summary

Implement public registration, self-service profile and addresses, role-limited member search and manager staff lifecycle. Reuse normalized F01 credentials, browser security, PostgreSQL session revocation and the same SPA. Use a single transaction for registration/profile creation, default address switching and manager status changes.

## Technical Context

Node.js 24, NestJS 11, TypeORM and PostgreSQL 17, React/Vite/Ant Design. PostgreSQL integration, Playwright via Compose, F01/F03 regression. F05/F06/F08 own orders, delivery and tickets; F02 adds an assignment guard with integration tests and a contract for those features, without fake business screens.

## Constitution Check

Before research: eight FR/UC/AT, D07-A, data minimization and server roles. After design: no new dependencies, same architecture, row locking and unique constraints, test direct authorization and null cases. F01 rules and F03 functionality preserved. E2E-28 financial/history assertions remain with dependencies. Delegated review required following Analyze.

## Project structure

- apps/api/src/membership and new migration; authenticated transaction via AuthService.
- apps/web/src/Membership.tsx, member registration, staff and lookup views.
- apps/api/test/membership.test.ts and tests/e2e/membership.spec.ts.
- [Research](research.md), [data model](data-model.md), [HTTP contract](contracts/membership.md), [quickstart](quickstart.md).
