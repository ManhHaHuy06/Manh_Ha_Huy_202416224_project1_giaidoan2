# Implementation Plan: F01 — Foundation & Authentication

**Branch**: codex/001-foundation-auth | **Date**: 2026-12-13 | [Spec](spec.md)

## Summary

Build the two login portals, role landing pages and an AUTH backend with persistent sessions, database migrations, bootstrap, actual testing and a repeatable local and Compose setup. Plan only the behavior approved in F01-C01–C10 and FR-AUTH-01–03.

## Technical Context

Node 24 LTS and npm workspaces, TypeScript 5.9, Nest 11, TypeORM 1.1 and PostgreSQL 17. React 19, Vite 8, Ant Design and React Router. Jest/Supertest, Vitest/RTL and Playwright. Nginx proxies API on the deployment origin. Server-only session state, Argon2id and PostgreSQL transactional checks. Windows local development and Linux containers. The feature covers six roles, no domain dashboards. Business reporting performance targets remain with later features.

## Constitution Check

| Gate | Before research | After design |
| --- | --- | --- |
| Baseline and boundaries | FR-AUTH-01–03 and F01-C01–C10 traced | Same. F02 owns account management. |
| Modules, REST and access | Frontend and AUTH API separated | Contracts specify each route and protected resources. |
| Transactions and security | Atomic account/session updates and PostgreSQL integration required | Model defines concurrency and no-secret rules. |
| Reproducibility and quality | Two environments, deploy/CI and tests required | Quickstart records cases and expected evidence. |
| Simplicity | One DB, one module, no extra infrastructure | Worker role remains part of deployment architecture. F01 adds no background business jobs. |
| Governance | Constitution 2.0.0 applies | Checklist, Tasks and Analyze must follow before Implementation. |

## Project Structure

Design artifacts: [research](research.md), [data model](data-model.md), [contract](contracts/auth.md), [quickstart](quickstart.md). Code lives in apps/api (AUTH, database migrations, bootstrap and validation), apps/web (public and protected UI), tests/e2e, repository Compose and deploy/Nginx. CI is in .github/workflows. Existing baseline and diagrams stay intact.

No Constitution exceptions.
