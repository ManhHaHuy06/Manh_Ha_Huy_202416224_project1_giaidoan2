# F09 Research

- Reuse terminal sales history actions DELIVERY_COMPLETED/POS_COMPLETED and ticket closed_at. Use the PostgreSQL clock for a half-open 30-day window of 720 hours. Never infer from creation.
- Primary key per reviewed order/ticket ensures one write even if requests are replayed. Derive owner from source. Stars use a constrained small integer and comment is optional.
- Closed ticket assignee is immutable and defines support review access. Order access is based on an exact linked ticket whose current/final assignee matches. D13 uses resolver for reporting independently of permissions.
- Use only the minimum internal fields. Authenticate customer and staff through existing authorization transaction and reject write payloads that exceed the approved shape.
