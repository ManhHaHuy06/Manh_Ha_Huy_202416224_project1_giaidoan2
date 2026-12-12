# Mô hình miền — identity

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Mô hình khái niệm, không phải bảng SQL. Account liên kết đúng một Customer hoặc Employee (XOR); online bắt buộc Customer, POS tùy chọn. Giỏ rỗng được phép trước checkout (làm rõ mô tả 1..N dòng trong docs/09). Snapshot đơn, POS draft, AuditLog và lịch sử nhận/trả được mô tả tại docs/09; thiết kế chi tiết ở Plan.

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
title Mô hình miền — identity
skinparam shadowing false
skinparam defaultFontName SansSerif
class Account
class Address
class Customer
class DeliveryZone
class Employee
class LoyaltyAccount
class Role
Account "*" -- "1" Role
Account "1" -- "0..1" Customer
Account "1" -- "0..1" Employee
Customer "1" -- "0..*" Address
Address "*" -- "1" DeliveryZone
Customer "1" -- "1" LoyaltyAccount
@enduml
```
