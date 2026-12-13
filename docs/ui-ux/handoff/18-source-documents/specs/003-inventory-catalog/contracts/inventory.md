# F03 REST Contract

| HTTP | Contract | Access |
| --- | --- | --- |
| GET /api/catalog/categories | Active category summaries | Public |
| GET /api/catalog/products | Optional q and categoryId, sale details and available value | Public |
| GET /api/catalog/products/:id | One active sale product or 404 | Public |
| GET/POST /api/inventory/categories | List internal categories or create with code/name/active | INVENTORY_STAFF |
| PATCH /api/inventory/categories/:id | Rename or change active; reject inconsistent deactivation | INVENTORY_STAFF |
| GET/POST /api/inventory/products | List internal products or create valid category, SKU/barcode/name/unit/price/threshold/active | INVENTORY_STAFF |
| PATCH /api/inventory/products/:id | Update product details and record price changes | INVENTORY_STAFF |
| PATCH /api/inventory/products/:id/price | Set time-stamped VND price | INVENTORY_STAFF |
| GET/POST /api/inventory/products/:id/movements | Read stock/price history or add one movement with kind, delta and reason | INVENTORY_STAFF |

Writes require F01 CSRF. Duplicate key, invalid state and insufficient stock are rejected without a side effect. Authentication and rights failures return the F01 error shape.
