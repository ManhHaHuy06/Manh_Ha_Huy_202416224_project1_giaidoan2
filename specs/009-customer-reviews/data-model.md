# F09 Data Model

Order review has order ID (primary key and FK), stars, optional comment and creation timestamp. Support review has ticket ID (primary key and FK) and the same review fields. Ownership is derived from the immutable source. Assignment and final resolver come from support tickets. Finished income/point/stock data stays in the source feature tables.
