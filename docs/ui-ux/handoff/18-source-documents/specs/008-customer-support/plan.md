# F08 Implementation Plan

## Summary
Customer support ticket creation, FIFO/Least Workload dispatch, scoped conversation and resolution, manager transfer, staff readiness and D07 lock guard. Extend the existing worker and account guard.

## Technical Context
Use NestJS, PostgreSQL 17, React and Compose. Existing account ID and canonical staff identifier remain authoritative. Persist active assignment guard through staff_open_work. Add ticket, messages and audit history only.

## Constitution Check
C13/C14, D06 and D07-A apply. Protect customer ownership and the current staff assignment. Serialize concurrent allocation, transfer and closure. Include API/PostgreSQL and browser evidence.

## Project Structure
apps/api/src/support, API migration, existing worker, apps/api/test, apps/web/src and tests/e2e.

## Complexity Tracking
Use one PostgreSQL transaction advisory lock for FIFO allocation and load transitions. Use account and ticket row locks for role/availability and scoped writes. No new worker or message broker.
