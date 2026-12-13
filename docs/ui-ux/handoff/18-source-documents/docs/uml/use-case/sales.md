# Use Case — sales

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Các liên kết tác nhân lấy từ ma trận quyền. PUBLIC là khách chưa xác thực, không phải vai trò tài khoản thứ bảy. SYSTEM là nội bộ, không vẽ như tác nhân bên ngoài. Quan hệ giữa các UC được mô tả trong activity; không gán include/extend máy móc.

## Truy vết
- FR-PRO-01 / UC-PRO-01 — Quản lý chương trình: Tạo/sửa/kích hoạt/ngừng; giảm cố định hoặc %, giới hạn giảm, đơn tối thiểu, kênh, thời gian, lượt mỗi hội viên
- FR-PRO-02 / UC-PRO-02 — Tra cứu và chọn ưu đãi: Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ
- FR-CART-01 / UC-CART-01 — Quản lý giỏ: Thêm, sửa số lượng, xóa, xem tạm tính
- FR-ORD-01 / UC-ORD-01 — Đặt hàng: Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận
- FR-ORD-02 / UC-ORD-02 — Theo dõi đơn: Xem danh sách, chi tiết, lịch sử trạng thái của mình
- FR-ORD-03 / UC-ORD-03 — Hủy đơn: Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả
- FR-ORD-04 / UC-ORD-04 — Hết hạn thanh toán: Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-LOY-01 / UC-LOY-01 — Tính và sử dụng điểm: 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn
- FR-LOY-02 / UC-LOY-02 — Quyết toán điểm: Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch
- FR-LOY-03 / UC-LOY-03 — Giải phóng điểm: Khi đơn hủy hoặc không giao được, bỏ giữ
- FR-LOY-04 / UC-LOY-04 — Xem điểm và lịch sử mua: Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh

## PlantUML

```plantuml
@startuml
title Use Case — sales
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Khách hàng" as CUSTOMER
actor "Quản lý CSKH" as SUPPORT_MANAGER
actor "Nhân viên vận chuyển" as DELIVERY_STAFF
actor "Thu ngân" as CASHIER
rectangle "Supermarket CRM" {
usecase "UC-PRO-01\nQuản lý chương trình" as UC_PRO_01
usecase "UC-PRO-02\nTra cứu và chọn ưu đãi" as UC_PRO_02
usecase "UC-CART-01\nQuản lý giỏ" as UC_CART_01
usecase "UC-ORD-01\nĐặt hàng" as UC_ORD_01
usecase "UC-ORD-02\nTheo dõi đơn" as UC_ORD_02
usecase "UC-ORD-03\nHủy đơn" as UC_ORD_03
usecase "UC-ORD-04\nHết hạn thanh toán" as UC_ORD_04
note right of UC_ORD_04 : Tác vụ nội bộ hệ thống
usecase "UC-PAY-01\nThanh toán online" as UC_PAY_01
note right of UC_PAY_01 : Tác vụ nội bộ hệ thống
usecase "UC-PAY-02\nGhi nhận COD" as UC_PAY_02
usecase "UC-PAY-03\nHoàn tiền" as UC_PAY_03
note right of UC_PAY_03 : Tác vụ nội bộ hệ thống
usecase "UC-LOY-01\nTính và sử dụng điểm" as UC_LOY_01
note right of UC_LOY_01 : Tác vụ nội bộ hệ thống
usecase "UC-LOY-02\nQuyết toán điểm" as UC_LOY_02
note right of UC_LOY_02 : Tác vụ nội bộ hệ thống
usecase "UC-LOY-03\nGiải phóng điểm" as UC_LOY_03
note right of UC_LOY_03 : Tác vụ nội bộ hệ thống
usecase "UC-LOY-04\nXem điểm và lịch sử mua" as UC_LOY_04
}
SUPPORT_MANAGER -- UC_PRO_01
CUSTOMER -- UC_PRO_02
CASHIER -- UC_PRO_02
CUSTOMER -- UC_CART_01
CUSTOMER -- UC_ORD_01
CUSTOMER -- UC_ORD_02
CUSTOMER -- UC_ORD_03
CUSTOMER -- UC_PAY_01
DELIVERY_STAFF -- UC_PAY_02
CUSTOMER -- UC_LOY_01
CASHIER -- UC_LOY_01
CUSTOMER -- UC_LOY_04
@enduml
```
