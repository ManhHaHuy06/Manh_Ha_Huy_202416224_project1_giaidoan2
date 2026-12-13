# F03 Data Model

- Category: id, unique code, name, active flag. Restrict deactivation when any member is on sale.
- Product: id, category foreign key, unique SKU and barcode, name, unit label, integer price in VND, active sale flag, nonnegative integer threshold. Stock on hand and held are nonnegative integers, held cannot exceed on hand. Available is on hand minus held.
- Movement: product, actor, action (replenish or adjust), signed integer delta, resulting on hand, reason and occurred time. Positive replenish only. Keep movements after deactivation.
- Price event: product, actor, old/new integer VND price and occurred time. Use as audit; order prices will use a distinct snapshot owned by F05.
