# F08 Data Model

Ticket owns the customer, optional related order, current assignee, subject/group, state, result, resolver and timestamps. OPEN has no assignee. CLOSED retains the last assignment for access and reporting. The separate work guard only contains unfinished assignments. Messages are text, ordered by increasing ID, and refer to the sender. Audit rows track state and assignment events including former and new assignee or resolution text. Account availability and last assigned time are internal staff metadata.
