# System Sequence — cancel

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Tương tác hộp đen; không phải API hay trình tự Controller/Service. Nhánh ngoại lệ xem activity và state. Các bước có điều kiện không bắt buộc chạy mọi lần.

## Truy vết
- FR-ORD-01 / UC-ORD-01 — Đặt hàng: Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận
- FR-ORD-02 / UC-ORD-02 — Theo dõi đơn: Xem danh sách, chi tiết, lịch sử trạng thái của mình
- FR-ORD-03 / UC-ORD-03 — Hủy đơn: Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả
- FR-ORD-04 / UC-ORD-04 — Hết hạn thanh toán: Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu

## PlantUML

```plantuml
@startuml
title System Sequence — cancel
skinparam shadowing false
skinparam defaultFontName SansSerif
actor "Khách hàng" as A
participant "Hệ thống" as S
A -> S : Yêu cầu hủy đơn của mình
S --> A : Hủy và giải phóng nếu hợp lệ; trạng thái hoàn nếu có
A -> S : Tra cứu đơn
S --> A : Trạng thái đơn và hoàn tiền
@enduml
```
