# Trạng thái — payment-attempt

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Nguồn docs/10 và docs/04. Không đồng nhất trạng thái các đối tượng; các hiệu ứng nguyên tử và điều kiện quyền áp dụng như baseline. PaymentAttempt thử lại bằng lần thử mới; Delivery lỗi lần đầu tạo lần giao chờ mới.

## Truy vết
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-POS-01 / UC-POS-01 — Lập đơn tại quầy: Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm
- FR-POS-02 / UC-POS-02 — Thanh toán tại quầy: Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0
- FR-POS-03 / UC-POS-03 — Tra cứu hóa đơn: Thu ngân xem giao dịch mình lập và chi tiết

## PlantUML

```plantuml
@startuml
title Trạng thái — payment-attempt
skinparam shadowing false
skinparam defaultFontName SansSerif
[*] --> PENDING
PENDING --> SUCCEEDED : kết quả thành công
PENDING --> FAILED : kết quả thất bại
SUCCEEDED --> [*]
FAILED --> [*]
@enduml
```
