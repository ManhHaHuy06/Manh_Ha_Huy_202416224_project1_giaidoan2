# F09 Implementation Plan

## Summary
Add immutable order and support reviews, exactly one per eligible source, with a strict 30-day server deadline. Expose customer self-service and internal review lists scoped by approved assignment rules.

## Technical Context
Reuse NestJS, TypeORM, PostgreSQL 17, React and current session/CSRF. Order completion comes from committed sale history, ticket closure from its persisted timestamp. Cover online and member POS orders.

## Constitution Check
Enforce ownership, time windows and uniqueness at the database write. Staff sees only the specifically assigned linked records. Manager reads both types separately. Use existing stack and unit/integration/browser regression.

## Project Structure
apps/api/src/reviews plus migration, PostgreSQL tests, shared review UI and integration with existing sales and support pages.

## Complexity Tracking
One table per review type with explicit foreign key and immutable published fields. Read filters share the same policy for list and direct lookup.
