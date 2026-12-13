# F05 Transactional Design Checklist

- [x] CHK001 Cart lifecycle and nonempty order testable in FR-CART-01 and AT-CART-01.
- [x] CHK002 Owner, role and CSRF defined for all customer commands in contracts/sales.md.
- [x] CHK003 Snapshot, server totals, lock order, rollback and race expectations documented in research.md and data-model.md.
- [x] CHK004 Valid versus excess receipts, deadline, retries and terminal replay mapped to BR-PAY-01 and FR-PAY-01/03.
- [x] CHK005 Spend, accrue, release and private history covered by FR-LOY-01–04.
- [x] CHK006 F06/F07 dependencies, Compose verification and regression boundaries identified in quickstart.md.
