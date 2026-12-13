# Biến động tồn kho

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Xuất bán tự động tại quyết toán đơn, không phải thao tác thủ công.

## Truy vết
- FR-INV-01 / UC-INV-01 — Quản lý danh mục: Tạo, sửa tên và trạng thái danh mục
- FR-INV-02 / UC-INV-02 — Quản lý sản phẩm: SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng
- FR-INV-03 / UC-INV-03 — Cập nhật giá: Nhập giá mới và ghi thời điểm
- FR-INV-04 / UC-INV-04 — Biến động tồn: Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động
- FR-INV-05 / UC-INV-05 — Tra cứu tồn và lịch sử: Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng

## PlantUML

```plantuml
@startuml
title Biến động tồn kho
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Nhân viên chọn sản phẩm và loại biến động;
:Nhập lượng thay đổi và lý do;
if (Hợp lệ và tồn mới >= tồn giữ?) then (Có)
:Ghi biến động và cập nhật tồn nguyên tử;
else (Không)
:Từ chối;
endif
:Hiển thị khả dụng và cảnh báo theo ngưỡng;
stop
@enduml
```
