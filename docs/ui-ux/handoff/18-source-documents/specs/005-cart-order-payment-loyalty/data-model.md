# F05 Data Model

Cart is unique per account and has zero or more cart lines unique per product. Order has one or more immutable snapshot lines, ownership, amount breakdown, recipient/address snapshot, method, optional deadline, order/payment/shipping status and shipping assignee when added by F06. Status history is append-only.

Attempts belong to an order and have a terminal outcome and classification. A unique accepted receipt per order and one refund row per captured attempt enforce receipt/return uniqueness. Order-level refund reflects the accepted receipt while each exceptional refund retains its own status.

Order lines represent held stock while order is active. Final state drives release or consumption under an order lock. Loyalty account keeps balance and held, while append-only entries link debit/credit with order and constrain repeats. Promotion usage uses existing service. Validate all amounts and stock bounds.
