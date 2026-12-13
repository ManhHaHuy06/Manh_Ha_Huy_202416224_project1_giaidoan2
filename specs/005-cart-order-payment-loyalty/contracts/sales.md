# F05 Contracts

- GET /sales/cart and GET /sales/cart/offers. POST /sales/cart/items/:productId adds quantity, PUT sets quantity and DELETE removes the line.
- POST /sales/orders with address ID, payment method COD/PREPAID, optional promotion ID and integer points. Snapshot server totals. GET /sales/orders and GET /sales/orders/:id expose only own orders.
- POST /sales/orders/:id/cancel. POST /sales/orders/:id/payment-attempts starts an internal simulation, with amount fixed by order. Processing/retries and result handling are driven server-side. No generic external callback route.
- GET /sales/loyalty returns available/held/balance, history and completed purchases belonging to member.
- Access requires CUSTOMER and own resource; writes require CSRF. Validation rejects negative/invalid inputs, expired or ineligible transition. Return actionable Vietnamese UI feedback.
