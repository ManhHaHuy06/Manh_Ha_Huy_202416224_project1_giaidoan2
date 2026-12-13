# F09 HTTP Contracts

- GET /reviews/own/:kind/:id returns source, eligibility deadline and own review, protected by ownership. POST same path accepts stars 1–5 and optional text comment. Require CSRF. Reject invalid state or cutoff and repeat submission without changing the original.
- GET /reviews/internal/:kind and GET /reviews/internal/:kind/:id allow manager and relevant support staff. Kind orders or tickets. Detail and list use one visibility predicate. No customer contact fields or public listing.
- The ticket must link the exact reviewed order and be assigned to the requesting employee. For support reviews use the ticket assignee at closure.
