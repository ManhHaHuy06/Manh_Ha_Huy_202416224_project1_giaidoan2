# Đặc tả màn hình — 05-inventory

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-INVENTORY-002 · Sản phẩm, danh mục và tồn kho (INVENTORY_STAFF)

**Route:** `/ton-kho`. **Nguồn:** [apps/web/src/Inventory.tsx](18-source-documents/apps/web/src/Inventory.tsx).

### Bố trí cố định trên desktop

Sidebar Kho hàng. Hai tab Sản phẩm & tồn kho (mặc định) | Danh mục. Toolbar search local, category/status/tồn thấp local khi đủ dữ liệu, Thêm sản phẩm. Bảng ưu tiên tên/SKU/mã vạch, giá, ghi sổ, giữ, khả dụng, cảnh báo, thao tác; mã vạch có thể dòng phụ; không giấu 3 số tồn. Danh mục: mã, tên, trạng thái, sửa. Drawer 560px riêng cho form và lịch sử.

### Luồng hiển thị và thao tác

Chọn dòng → sửa hoặc biến động/lịch sử; không render form dưới bảng dài. Lịch sử drawer có tab Biến động tồn và Giá. Form sản phẩm nhóm nhận diện, phân loại, giá/ngưỡng/trạng thái; danh mục mới code, name, active; code không sửa. Lưu lỗi giữ drawer, thành công tải lại.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải danh mục/sản phẩm | Đúng role | API-013 `GET /api/inventory/categories`; API-016 `GET /api/inventory/products`; không body | Hai bảng; filter local |
| Tạo/sửa danh mục | Tạo code; sửa không đổi code | API-014 `POST /api/inventory/categories`; API-015 `PATCH /api/inventory/categories/{id}`; code khi tạo,name,active | Refresh; chặn ngừng danh mục có hàng đang bán |
| Tạo/sửa sản phẩm / giá | Có danh mục | API-017 `POST /api/inventory/products`; API-018 `PATCH /api/inventory/products/{id}`; categoryId,sku,barcode,name,unit,price,threshold,active | Refresh; giữ endpoint price API-019 dù UI hiện dùng PATCH chung |
| Biến động tồn | Sản phẩm chọn | API-021 `POST /api/inventory/products/{id}/movements`; kind,delta nguyên,reason | Refresh 3 số tồn; không xuống dưới held |
| Lịch sử | Sản phẩm chọn | API-020 `GET /api/inventory/products/{id}/movements`; id | movements và prices; actor,time,reason,delta,onHand,old/newPrice |

### Nghiệm thu riêng

Trùng SKU/barcode; ngừng danh mục bị chặn; giá; threshold; delta âm/dương theo loại; dưới held; lịch sử giá và tồn; không đổi quyền.

---
