# Use Case — identity

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Các liên kết tác nhân lấy từ ma trận quyền. PUBLIC là khách chưa xác thực, không phải vai trò tài khoản thứ bảy. SYSTEM là nội bộ, không vẽ như tác nhân bên ngoài. Quan hệ giữa các UC được mô tả trong activity; không gán include/extend máy móc.

## Truy vết
- FR-AUTH-01 / UC-AUTH-01 — Đăng nhập: Nhập định danh và mật khẩu; kiểm tra tài khoản; tạo phiên theo vai trò
- FR-AUTH-02 / UC-AUTH-02 — Đăng xuất: Kết thúc phiên hiện tại
- FR-AUTH-03 / UC-AUTH-03 — Đổi mật khẩu: Xác minh mật khẩu cũ, kiểm tra mật khẩu mới, cập nhật
- FR-MEM-01 / UC-MEM-01 — Đăng ký hội viên: Tên, điện thoại duy nhất, mật khẩu; không OTP; tạo ví 0 điểm
- FR-MEM-02 / UC-MEM-02 — Quản lý hồ sơ: Xem/sửa tên, email và ngày sinh tùy chọn; không đổi số điện thoại
- FR-MEM-03 / UC-MEM-03 — Quản lý địa chỉ: Thêm/sửa/xóa địa chỉ; chọn một trong ba phường phục vụ; lưu địa chỉ mặc định nếu có
- FR-MEM-04 / UC-MEM-04 — Tra cứu hội viên: Nhân viên tìm theo mã, tên hoặc số điện thoại theo quyền; thu ngân chỉ xác định hội viên
- FR-MEM-05 / UC-MEM-05 — Khóa/mở khóa hội viên: Quản lý ghi lý do, thu hồi phiên khi khóa; giữ lịch sử và xử lý nghĩa vụ đơn cũ
- FR-STF-01 / UC-STF-01 — Tạo và sửa nhân viên: Quản lý tạo/sửa tài khoản bốn nhóm nhân viên; không tạo quản lý khác
- FR-STF-02 / UC-STF-02 — Khóa và mở khóa: Kiểm tra công việc còn phụ trách, cập nhật trạng thái và phiên
- FR-STF-03 / UC-STF-03 — Tra cứu nhân viên: Xem danh sách bốn nhóm và trạng thái

## PlantUML

```plantuml
@startuml
title Use Case — identity
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Khách hàng" as CUSTOMER
actor "Nhân viên CSKH" as SUPPORT_STAFF
actor "Quản lý CSKH" as SUPPORT_MANAGER
actor "Nhân viên vận chuyển" as DELIVERY_STAFF
actor "Thu ngân" as CASHIER
actor "Nhân viên hàng hóa" as INVENTORY_STAFF
actor "Khách chưa xác thực" as PUBLIC
rectangle "Supermarket CRM" {
usecase "UC-AUTH-01\nĐăng nhập" as UC_AUTH_01
usecase "UC-AUTH-02\nĐăng xuất" as UC_AUTH_02
usecase "UC-AUTH-03\nĐổi mật khẩu" as UC_AUTH_03
usecase "UC-MEM-01\nĐăng ký hội viên" as UC_MEM_01
usecase "UC-MEM-02\nQuản lý hồ sơ" as UC_MEM_02
usecase "UC-MEM-03\nQuản lý địa chỉ" as UC_MEM_03
usecase "UC-MEM-04\nTra cứu hội viên" as UC_MEM_04
usecase "UC-MEM-05\nKhóa/mở khóa hội viên" as UC_MEM_05
usecase "UC-STF-01\nTạo và sửa nhân viên" as UC_STF_01
usecase "UC-STF-02\nKhóa và mở khóa" as UC_STF_02
usecase "UC-STF-03\nTra cứu nhân viên" as UC_STF_03
}
CUSTOMER -- UC_AUTH_01
SUPPORT_STAFF -- UC_AUTH_01
SUPPORT_MANAGER -- UC_AUTH_01
DELIVERY_STAFF -- UC_AUTH_01
CASHIER -- UC_AUTH_01
INVENTORY_STAFF -- UC_AUTH_01
CUSTOMER -- UC_AUTH_02
SUPPORT_STAFF -- UC_AUTH_02
SUPPORT_MANAGER -- UC_AUTH_02
DELIVERY_STAFF -- UC_AUTH_02
CASHIER -- UC_AUTH_02
INVENTORY_STAFF -- UC_AUTH_02
CUSTOMER -- UC_AUTH_03
SUPPORT_STAFF -- UC_AUTH_03
SUPPORT_MANAGER -- UC_AUTH_03
DELIVERY_STAFF -- UC_AUTH_03
CASHIER -- UC_AUTH_03
INVENTORY_STAFF -- UC_AUTH_03
PUBLIC -- UC_MEM_01
CUSTOMER -- UC_MEM_02
CUSTOMER -- UC_MEM_03
SUPPORT_STAFF -- UC_MEM_04
SUPPORT_MANAGER -- UC_MEM_04
CASHIER -- UC_MEM_04
SUPPORT_MANAGER -- UC_MEM_05
SUPPORT_MANAGER -- UC_STF_01
SUPPORT_MANAGER -- UC_STF_02
SUPPORT_MANAGER -- UC_STF_03
@enduml
```
