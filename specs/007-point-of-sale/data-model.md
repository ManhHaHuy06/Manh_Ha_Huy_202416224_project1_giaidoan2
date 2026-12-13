# F07 Data Model

A POS sale belongs to one cashier. Each attempt belongs to that sale and references a POS-tagged shared sales row with snapshot, method, optional member, point consent and deadline. A unique open attempt per sale prevents concurrent charge initiation. A closed uncollected attempt cannot hold resources. An invoice uniquely references the sale and settled attempt.

Shared stock, points and promotion records use the POS attempt UUID. Confirmed inventory movements and loyalty entries reference the settled row. Store simulated outcomes as durable events linked to one attempt. A captured late receipt has one full refund obligation. POS sale history is included in combined member history only when completed.
