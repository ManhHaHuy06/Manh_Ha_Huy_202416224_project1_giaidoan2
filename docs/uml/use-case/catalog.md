# Use Case — catalog

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Các liên kết tác nhân lấy từ ma trận quyền. PUBLIC là khách chưa xác thực, không phải vai trò tài khoản thứ bảy. SYSTEM là nội bộ, không vẽ như tác nhân bên ngoài. Quan hệ giữa các UC được mô tả trong activity; không gán include/extend máy móc.

## Truy vết
- FR-INV-01 / UC-INV-01 — Quản lý danh mục: Tạo, sửa tên và trạng thái danh mục
- FR-INV-02 / UC-INV-02 — Quản lý sản phẩm: SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng
- FR-INV-03 / UC-INV-03 — Cập nhật giá: Nhập giá mới và ghi thời điểm
- FR-INV-04 / UC-INV-04 — Biến động tồn: Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động
- FR-INV-05 / UC-INV-05 — Tra cứu tồn và lịch sử: Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng
- FR-PRD-01 / UC-PRD-01 — Tra cứu sản phẩm: Tìm tên, SKU, mã vạch; lọc danh mục; xem chi tiết và khả dụng

## PlantUML

```plantuml
@startuml
title Use Case — catalog
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Thu ngân" as CASHIER
actor "Nhân viên hàng hóa" as INVENTORY_STAFF
actor "Khách chưa xác thực" as PUBLIC
rectangle "Supermarket CRM" {
usecase "UC-INV-01\nQuản lý danh mục" as UC_INV_01
usecase "UC-INV-02\nQuản lý sản phẩm" as UC_INV_02
usecase "UC-INV-03\nCập nhật giá" as UC_INV_03
usecase "UC-INV-04\nBiến động tồn" as UC_INV_04
usecase "UC-INV-05\nTra cứu tồn và lịch sử" as UC_INV_05
usecase "UC-PRD-01\nTra cứu sản phẩm" as UC_PRD_01
}
INVENTORY_STAFF -- UC_INV_01
INVENTORY_STAFF -- UC_INV_02
INVENTORY_STAFF -- UC_INV_03
INVENTORY_STAFF -- UC_INV_04
INVENTORY_STAFF -- UC_INV_05
PUBLIC -- UC_PRD_01
CASHIER -- UC_PRD_01
@enduml
```
