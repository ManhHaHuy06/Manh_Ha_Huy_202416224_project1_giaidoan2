# F05 Research

- Preserve one cart per member and keep the row with zero lines after deletion/checkout (F05-CART-A). Serialize edits and checkout via cart lock.
- Reuse active-session transaction for customer writes. Lock aggregate row, then inventory by product ID, promotion, loyalty. Worker acquires aggregate without actor lock. Late and concurrent state transitions use a shared row lock.
- Read clock_timestamp() after lock acquisition to honor strict deadline. Record terminal result once per attempt, unique accepted attempt per order and unique refund per successful attempt. Preserve PAID for valid receipt when separately refunding excess (F05-PAY-A).
- Reuse existing API image for a worker without listening port. Scan due work with bounded batches and re-check after order lock. Persist failed retries and full amount, including fee. Keep provider simulation internal.
- Use available points = balance minus held. Maximum spend points = min(available, floor(after-promotion VND / 500)). Earn floor(net merchandise VND / 10000) at completion. Extend outbound movements with SALE, keyed per order/product.
- Evidence dependencies: F05 can verify full checkout races and payment/refund; physical delivery and POS E2E remain with F06/F07.
