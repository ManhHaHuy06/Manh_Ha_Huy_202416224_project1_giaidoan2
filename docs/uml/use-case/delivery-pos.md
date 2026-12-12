# Use Case — delivery-pos

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Các liên kết tác nhân lấy từ ma trận quyền. PUBLIC là khách chưa xác thực, không phải vai trò tài khoản thứ bảy. SYSTEM là nội bộ, không vẽ như tác nhân bên ngoài. Quan hệ giữa các UC được mô tả trong activity; không gán include/extend máy móc.

## Truy vết
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-POS-01 / UC-POS-01 — Lập đơn tại quầy: Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm
- FR-POS-02 / UC-POS-02 — Thanh toán tại quầy: Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0
- FR-POS-03 / UC-POS-03 — Tra cứu hóa đơn: Thu ngân xem giao dịch mình lập và chi tiết
- FR-DLV-01 / UC-DLV-01 — Nhận đơn giao: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền
- FR-DLV-02 / UC-DLV-02 — Bắt đầu giao: Người phụ trách xác nhận bắt đầu
- FR-DLV-03 / UC-DLV-03 — Xác nhận giao thành công: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần
- FR-DLV-04 / UC-DLV-04 — Xác nhận giao thất bại: Ghi lý do; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí
- FR-DLV-05 / UC-DLV-05 — Tra cứu lịch sử giao: Xem các lần giao do mình phụ trách
- FR-DLV-06 / UC-DLV-06 — Trả đơn chưa giao: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ

## PlantUML

```plantuml
@startuml
title Use Case — delivery-pos
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Khách hàng" as CUSTOMER
actor "Nhân viên vận chuyển" as DELIVERY_STAFF
actor "Thu ngân" as CASHIER
rectangle "Supermarket CRM" {
usecase "UC-PAY-01\nThanh toán online" as UC_PAY_01
note right of UC_PAY_01 : Tác vụ nội bộ hệ thống
usecase "UC-PAY-02\nGhi nhận COD" as UC_PAY_02
usecase "UC-PAY-03\nHoàn tiền" as UC_PAY_03
note right of UC_PAY_03 : Tác vụ nội bộ hệ thống
usecase "UC-POS-01\nLập đơn tại quầy" as UC_POS_01
usecase "UC-POS-02\nThanh toán tại quầy" as UC_POS_02
usecase "UC-POS-03\nTra cứu hóa đơn" as UC_POS_03
usecase "UC-DLV-01\nNhận đơn giao" as UC_DLV_01
usecase "UC-DLV-02\nBắt đầu giao" as UC_DLV_02
usecase "UC-DLV-03\nXác nhận giao thành công" as UC_DLV_03
usecase "UC-DLV-04\nXác nhận giao thất bại" as UC_DLV_04
usecase "UC-DLV-05\nTra cứu lịch sử giao" as UC_DLV_05
usecase "UC-DLV-06\nTrả đơn chưa giao" as UC_DLV_06
}
CUSTOMER -- UC_PAY_01
DELIVERY_STAFF -- UC_PAY_02
CASHIER -- UC_POS_01
CASHIER -- UC_POS_02
CASHIER -- UC_POS_03
DELIVERY_STAFF -- UC_DLV_01
DELIVERY_STAFF -- UC_DLV_02
DELIVERY_STAFF -- UC_DLV_03
DELIVERY_STAFF -- UC_DLV_04
DELIVERY_STAFF -- UC_DLV_05
DELIVERY_STAFF -- UC_DLV_06
@enduml
```
