# UML phân tích — Baseline V1.1

Nguồn chuẩn: docs/12, 04, 05, 08, 10, 11. UML là mô hình dẫn xuất; nếu lệch phải báo và sửa sau rà soát, không thay đổi chính sách. Mỗi mô hình có Markdown chứa mã PlantUML và file .puml tương ứng. Không có class thiết kế/API/ERD.

| Mô hình | Markdown | PlantUML | FR |
|---|---|---|---|
| Use Case — identity | [identity](use-case/identity.md) | [source](use-case/identity.puml) | 11 |
| Use Case — catalog | [catalog](use-case/catalog.md) | [source](use-case/catalog.puml) | 6 |
| Use Case — sales | [sales](use-case/sales.md) | [source](use-case/sales.puml) | 14 |
| Use Case — delivery-pos | [delivery-pos](use-case/delivery-pos.md) | [source](use-case/delivery-pos.puml) | 12 |
| Use Case — support | [support](use-case/support.md) | [source](use-case/support.puml) | 10 |
| Use Case — analytics | [analytics](use-case/analytics.md) | [source](use-case/analytics.puml) | 4 |
| Use Case tổng thể (nhóm mục tiêu) | [system-overview](use-case/system-overview.md) | [source](use-case/system-overview.puml) | 54 |
| Đăng ký hội viên | [membership](activity/membership.md) | [source](activity/membership.puml) | 1 |
| Đặt hàng trực tuyến | [online-order](activity/online-order.md) | [source](activity/online-order.puml) | 14 |
| Hủy đơn và hoàn tiền | [cancel-order](activity/cancel-order.md) | [source](activity/cancel-order.puml) | 19 |
| Vận chuyển và COD | [delivery](activity/delivery.md) | [source](activity/delivery.puml) | 13 |
| Bán hàng tại quầy | [pos](activity/pos.md) | [source](activity/pos.puml) | 14 |
| Biến động tồn kho | [inventory](activity/inventory.md) | [source](activity/inventory.puml) | 5 |
| Giữ và quyết toán quyền lợi | [loyalty-promotion](activity/loyalty-promotion.md) | [source](activity/loyalty-promotion.puml) | 13 |
| Tiếp nhận và giải quyết ticket | [support-ticket](activity/support-ticket.md) | [source](activity/support-ticket.puml) | 10 |
| Đánh giá đơn hoặc hỗ trợ | [review](activity/review.md) | [source](activity/review.puml) | 3 |
| Khóa tài khoản nhân viên | [staff-lock](activity/staff-lock.md) | [source](activity/staff-lock.puml) | 16 |
| Trạng thái — order | [order](state-machine/order.md) | [source](state-machine/order.puml) | 13 |
| Trạng thái — payment-attempt | [payment-attempt](state-machine/payment-attempt.md) | [source](state-machine/payment-attempt.puml) | 6 |
| Trạng thái — refund | [refund](state-machine/refund.md) | [source](state-machine/refund.puml) | 3 |
| Trạng thái — delivery | [delivery](state-machine/delivery.md) | [source](state-machine/delivery.puml) | 6 |
| Trạng thái — ticket | [ticket](state-machine/ticket.md) | [source](state-machine/ticket.puml) | 7 |
| Trạng thái — reservation | [reservation](state-machine/reservation.md) | [source](state-machine/reservation.puml) | 18 |
| Mô hình miền — identity | [identity](domain/identity.md) | [source](domain/identity.puml) | 11 |
| Mô hình miền — sales | [sales](domain/sales.md) | [source](domain/sales.puml) | 29 |
| Mô hình miền — support | [support](domain/support.md) | [source](domain/support.puml) | 10 |
| Mô hình miền tổng thể | [overview](domain/overview.md) | [source](domain/overview.puml) | 54 |
| System Sequence — online-order | [online-order](system-sequence/online-order.md) | [source](system-sequence/online-order.puml) | 13 |
| System Sequence — pos | [pos](system-sequence/pos.md) | [source](system-sequence/pos.puml) | 9 |
| System Sequence — cancel | [cancel](system-sequence/cancel.md) | [source](system-sequence/cancel.puml) | 7 |
| System Sequence — delivery | [delivery](system-sequence/delivery.md) | [source](system-sequence/delivery.puml) | 9 |
| System Sequence — support | [support](system-sequence/support.md) | [source](system-sequence/support.puml) | 10 |

Render bằng PlantUML cài tại máy; xem tools/render-uml.ps1. Không có ảnh render sẵn do môi trường không có PlantUML.
