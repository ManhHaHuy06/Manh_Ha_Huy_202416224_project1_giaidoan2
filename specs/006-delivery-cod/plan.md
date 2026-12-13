# F06 Implementation Plan

## Summary
Give authorized delivery employees a private queue, exclusive assignment, delivery attempt tracking and order settlement. D05-A requires confirmation that stock is back before recording a failure. Reuse F05 settlement, refund and resource transactions.

## Technical Context
Existing NestJS, React, TypeORM and PostgreSQL 17 in Compose. Add assignment history, no new deployment service or dependencies. All writes use session/CSRF and role guard. Use current row-lock strategy.

## Constitution Check
Scope, roles and architecture are approved. Protect queue and recipient data by separate projections. Serialize transitions and test acquisition, cancellation, lock and settlement races. Trace D05-A and D07-A.

## Project Structure
Backend apps/api/src/delivery, migration and sales hook, integration tests in apps/api/test. UI in apps/web/src, browser tests in tests/e2e. Use sale worker from F05 for refunds after final failure.

## Complexity Tracking
Order row serializes all transitions. Write open assignment guard and history within the order transaction. No separate dispatch status for stock return.
