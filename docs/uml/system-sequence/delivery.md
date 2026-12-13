# System Sequence — delivery

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Tương tác hộp đen; không phải API hay trình tự Controller/Service. Nhánh ngoại lệ xem activity và state. Các bước có điều kiện không bắt buộc chạy mọi lần.

## Truy vết
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-DLV-01 / UC-DLV-01 — Nhận đơn giao: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền
- FR-DLV-02 / UC-DLV-02 — Bắt đầu giao: Người phụ trách xác nhận bắt đầu
- FR-DLV-03 / UC-DLV-03 — Xác nhận giao thành công: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần
- FR-DLV-04 / UC-DLV-04 — Xác nhận giao thất bại: Ghi lý do; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí
- FR-DLV-05 / UC-DLV-05 — Tra cứu lịch sử giao: Xem các lần giao do mình phụ trách
- FR-DLV-06 / UC-DLV-06 — Trả đơn chưa giao: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ

## PlantUML

```plantuml
@startuml
title System Sequence — delivery
skinparam shadowing false
skinparam defaultFontName SansSerif
actor "Nhân viên vận chuyển" as A
participant "Hệ thống" as S
A -> S : Nhận đơn chờ
S --> A : Thành công độc quyền hoặc từ chối
A -> S : Bắt đầu giao nếu không trả đơn
S --> A : SHIPPING
alt Xác nhận giao thành công
A -> S : Xác nhận kết quả, nhập số tiền nếu COD
S --> A : Hoàn thành hoặc từ chối nếu điều kiện thanh toán chưa đủ
else Xác nhận giao thất bại
A -> S : Gửi lý do và xác nhận hàng đã về kho
S --> A : Nếu hàng đã về, chờ giao lại hoặc kết thúc; nếu chưa, từ chối
end
@enduml
```
