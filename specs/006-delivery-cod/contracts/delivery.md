# F06 HTTP Contracts

All routes below require an active DELIVERY_STAFF session. Writes require CSRF.

- GET /delivery/queue returns only orderId, ward and codDue (null for prepaid).
- GET /delivery/assigned returns own open assignments with recipient, status, order amounts and IDs.
- GET /delivery/history returns own closed assignments with timestamps, attempt number where started, outcome and reason. No recipient contact fields.
- POST /delivery/orders/:orderId/claim. Returns assignment ID.
- POST /delivery/assignments/:id/start; POST /delivery/assignments/:id/return with reason.
- POST /delivery/assignments/:id/complete with codReceived required for COD, compared with server total.
- POST /delivery/assignments/:id/fail with reason and stockReturned true. Failure when stock is absent leaves current status, holder and resources intact.

A foreign or stale assignment cannot modify another delivery. Replay of successful completion admits no new effects.
