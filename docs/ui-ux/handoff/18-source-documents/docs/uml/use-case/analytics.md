# Use Case — analytics

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Các liên kết tác nhân lấy từ ma trận quyền. PUBLIC là khách chưa xác thực, không phải vai trò tài khoản thứ bảy. SYSTEM là nội bộ, không vẽ như tác nhân bên ngoài. Quan hệ giữa các UC được mô tả trong activity; không gán include/extend máy móc.

## Truy vết
- FR-RPT-01 / UC-RPT-01 — Thống kê hội viên: Chọn kỳ, xem đăng ký mới, hoạt động, mua lại
- FR-RPT-02 / UC-RPT-02 — Thống kê mua và đơn: Xem giá trị, số đơn, kênh, trạng thái, giao hàng
- FR-RPT-03 / UC-RPT-03 — Thống kê đánh giá và hỗ trợ: Tách đánh giá đơn và ticket; số sao, tỷ lệ, trạng thái, thời gian phản hồi/xử lý
- FR-RPT-04 / UC-RPT-04 — Thống kê điểm: Xem điểm cộng, dùng và lượng giữ tại thời điểm báo cáo

## PlantUML

```plantuml
@startuml
title Use Case — analytics
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Quản lý CSKH" as SUPPORT_MANAGER
rectangle "Supermarket CRM" {
usecase "UC-RPT-01\nThống kê hội viên" as UC_RPT_01
usecase "UC-RPT-02\nThống kê mua và đơn" as UC_RPT_02
usecase "UC-RPT-03\nThống kê đánh giá và hỗ trợ" as UC_RPT_03
usecase "UC-RPT-04\nThống kê điểm" as UC_RPT_04
}
SUPPORT_MANAGER -- UC_RPT_01
SUPPORT_MANAGER -- UC_RPT_02
SUPPORT_MANAGER -- UC_RPT_03
SUPPORT_MANAGER -- UC_RPT_04
@enduml
```
