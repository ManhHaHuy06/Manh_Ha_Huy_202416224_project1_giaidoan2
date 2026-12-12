# F03 research

- Inventory edits and category activation use PostgreSQL row locks inside a single transaction. Lock involved categories in ID order before changing a product, so activation and category deactivation serialize. Read Committed is enough for these guarded rows. [PostgreSQL explicit locking](https://www.postgresql.org/docs/17/explicit-locking.html)
- Model integer stock and prices with SQL constraints. Serialize inventory moves on the product row, compare the proposed balance with quantity held, and insert a movement only inside the same transaction. Constraints defend the invariant if a later flow writes directly.
- Public endpoints project sale fields and available stock only. Search terms use parameterized matching with literal semantics. Keep internal history and raw stock reserved counts behind INVENTORY_STAFF.
- Product price writes, including updates to product details, use one transaction to prevent divergence from the price event record. Order snapshots require F05. Actual sale stock settlement requires F05/F06/F07.
