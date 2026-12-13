# F06 Data Model

Sales order remains authoritative. staff_open_work(kind DELIVERY, work_id order) records who is responsible right now. The assignment has a UUID, order, employee, assigned time, optional started time and ordinal restricted to 1 or 2, closed time, result and reason. A failure also records returned-stock confirmation time. Only one open assignment per order. The assignment guard and order status update atomically. Historical assignments cannot mutate the current assignment.

Order READY_FOR_DELIVERY can be claimed and can be canceled by the customer. ASSIGNED can be returned or started. SHIPPING can be completed, requeued after first valid failure, or ended after the second. Terminal settlement follows the F05 order status transaction.
