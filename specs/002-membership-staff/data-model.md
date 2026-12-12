# F02 data model

- member_profiles: account_id PK/FK for CUSTOMER, unique member_code based on sequence, tier fixed at one level, email and birth_date optional. Name and immutable normalized mobile stay on account.
- loyalty_accounts: member account_id PK/FK, integer balance initialized to zero with nonnegative constraint; later loyalty rules own writes.
- member_addresses: id, member account_id, recipient_name, recipient_phone, ward in Hoàng Mai/Hai Bà Trưng/Đống Đa, detail, is_default. Partial unique default per owner. Delete only stored address, never order snapshots.
- staff directory uses the four eligible account roles and same identity. status history: target/actor account IDs, previous/next state, reason and server time.
- staff_open_work: kind DELIVERY or SUPPORT, work UUID, assignee account_id. Both assignment write and lock serialize on the assignee row. Retiring work removes this guard record, not history from its owning feature.
