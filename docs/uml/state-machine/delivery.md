# Trạng thái — delivery

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Nguồn docs/10 và docs/04. Không đồng nhất trạng thái các đối tượng; các hiệu ứng nguyên tử và điều kiện quyền áp dụng như baseline. PaymentAttempt thử lại bằng lần thử mới; Delivery lỗi lần đầu tạo lần giao chờ mới.

## Truy vết
- FR-DLV-01 / UC-DLV-01 — Nhận đơn giao: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền
- FR-DLV-02 / UC-DLV-02 — Bắt đầu giao: Người phụ trách xác nhận bắt đầu
- FR-DLV-03 / UC-DLV-03 — Xác nhận giao thành công: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần
- FR-DLV-04 / UC-DLV-04 — Xác nhận giao thất bại: Ghi lý do; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí
- FR-DLV-05 / UC-DLV-05 — Tra cứu lịch sử giao: Xem các lần giao do mình phụ trách
- FR-DLV-06 / UC-DLV-06 — Trả đơn chưa giao: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ

## PlantUML

```plantuml
@startuml
title Trạng thái — delivery
skinparam shadowing false
skinparam defaultFontName SansSerif
[*] --> WAITING
WAITING --> ASSIGNED : nhận độc quyền
WAITING --> CANCELLED : hủy đơn
ASSIGNED --> WAITING : trả chưa giao
ASSIGNED --> IN_TRANSIT : bắt đầu
IN_TRANSIT --> DELIVERED
IN_TRANSIT --> FAILED
DELIVERED --> [*]
FAILED --> [*]
CANCELLED --> [*]
@enduml
```
