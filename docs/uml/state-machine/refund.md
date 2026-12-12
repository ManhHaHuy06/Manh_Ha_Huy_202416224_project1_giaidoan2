# Trạng thái — refund

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Nguồn docs/10 và docs/04. Không đồng nhất trạng thái các đối tượng; các hiệu ứng nguyên tử và điều kiện quyền áp dụng như baseline. PaymentAttempt thử lại bằng lần thử mới; Delivery lỗi lần đầu tạo lần giao chờ mới.

## Truy vết
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu

## PlantUML

```plantuml
@startuml
title Trạng thái — refund
skinparam shadowing false
skinparam defaultFontName SansSerif
[*] --> PENDING
PENDING --> SUCCEEDED
PENDING --> FAILED
FAILED --> PENDING : thử lại cùng nghĩa vụ
SUCCEEDED --> [*]
@enduml
```
