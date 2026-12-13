# F08 HTTP Contracts

- GET /support/tickets and GET /support/tickets/:id are scoped to the owning customer, assigned staff member, or manager.
- POST /support/tickets accepts subject, group, message and optional own order ID. POST /support/tickets/:id/messages accepts only text and permits customer/current assignee on an open ticket.
- POST /support/tickets/:id/wait or /resolve by assignee; resolve requires result. POST /support/tickets/:id/close or /reopen by owner after RESOLVED.
- GET and PATCH /support/availability by staff. GET /support/recipients and POST /support/tickets/:id/transfer by manager. Target must differ, be active, and accept work.
- Writes require CSRF. Foreign records are hidden, ineligible transitions leave state unchanged.
