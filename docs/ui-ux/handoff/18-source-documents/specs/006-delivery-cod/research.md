# F06 Research

- One order lock coordinates delivery, cancellation and payment. Actor lock precedes order lock. D07 uses the staff_open_work guard and relies on the same actor lock as delivery claim.
- Keep a unique UUID per assignment and a trace record with assignment/start/end stamps. An attempt number is assigned only when starting. Reject stale assignment operations. Closing a returned assignment does not consume an attempt.
- Separate queue (ID, ward, COD due), current assignment (recipient and order data) and own history (timestamps, outcome, reason, no recipient contact). Defend on backend.
- Successful COD confirmation must match the current order total. Missing/mismatched amount leaves SHIPPING and all holdings. Completion calls F05 server-side settlement once; first failure holds and requeues; final failure invokes F05 release/refund once.
- Record stock-return confirmation as a write precondition with an audit stamp. There is no additional business state before the goods return.
