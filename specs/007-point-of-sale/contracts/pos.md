# F07 Contracts

Cashier reads candidate products and the existing limited member lookup. POS writes require CSRF. POST /pos/attempts starts an immutable attempt with nonempty lines, optional prior sale ID, optional member, promotion, points/consent and method. Server prices and reserves atomically. GET /pos/attempts and GET /pos/attempts/:id expose only the creator's records. POST /pos/attempts/:id/cash records actual cash and only permits the active creator. Transfers use the internal simulator and trusted durable result data. No public endpoint accepts a provider receipt or receipt amount.

GET /pos/invoices lists the creator's completed invoices and GET /pos/invoices/:id returns the creator's immutable invoice. Member loyalty history includes completed POS purchases. Try again with the same sale reference after a verified uncollected result and current revalidation.
