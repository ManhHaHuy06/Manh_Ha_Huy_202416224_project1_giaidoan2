# F04 Data Model
- promotions: id, name, active, kind FIXED/PERCENT, value in VND or basis points, cap VND for percentage, minimum VND, channel ONLINE/POS/BOTH, start/end, limit per member. Administrative update cannot make current held+used exceed the new limit for any member.
- promotion_usage: order_ref unique, campaign/member references, channel, state HELD/USED/RELEASED, subtotal VND, discount VND, immutable snapshot and created_at. Count HELD/USED only. Lock campaign for all edits and transitions. Domain caller supplies existing transactional EntityManager and unique order reference.
- promotion_audit: campaign ID, acting manager ID, action and timestamp. No campaign deletion needed.
