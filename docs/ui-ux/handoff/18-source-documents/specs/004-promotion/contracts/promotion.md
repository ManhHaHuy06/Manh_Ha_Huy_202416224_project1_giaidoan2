# F04 Contract
| Route | Access and behavior |
| --- | --- |
| GET /api/promotions | SUPPORT_MANAGER, list current campaigns |
| POST /api/promotions | SUPPORT_MANAGER and CSRF, create validated program |
| PATCH /api/promotions/:id | SUPPORT_MANAGER and CSRF, update validated fields or active state. 409 on incompatible limit |
| POST /api/promotions/preview | CUSTOMER for own ONLINE preview; CASHIER for POS with selected member or guest. CSRF applies. Input product IDs and quantities, response server subtotal and eligible single-offer choices. Guest response has no eligible offers. |

Internal checkout methods hold and transition take an existing transaction, lock the campaign and validate by stable order reference. Terminal same-state replay is a no-op, conflicting replay rejected. Existing hold returns its original snapshot for same inputs; a released order reference cannot hold again.
