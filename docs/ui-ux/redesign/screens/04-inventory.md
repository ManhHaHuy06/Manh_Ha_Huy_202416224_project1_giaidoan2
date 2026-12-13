# Đặc tả UI mới — Nhân viên kho

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-INVENTORY-001 — Trang đích kho

- **Route giữ nguyên:** `/khu-vuc/INVENTORY_STAFF`. **Quyền:** INVENTORY_STAFF.
- **Vị trí mới:** Kho > Tổng quan.
- **Chức năng nguồn:** Danh tính, điều hướng kho, đăng xuất và đổi mật khẩu.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Staff shell, 3 lối tắt Sản phẩm & tồn, Danh mục, Cảnh báo tồn thấp tới tab cùng route /ton-kho (lọc client trên dữ liệu được cấp). Không KPI dự đoán.

### Responsive fallback (tablet/mobile)
Card lối tắt to, tài khoản riêng.

### Hành vi và ràng buộc
Dùng route landing hiện có, auth.landing(role) quyết định danh tính. Header/avatar menu Đổi mật khẩu + Đăng xuất, mở dialog 2 trường currentPassword/newPassword (15–64), nút Lưu; logout chỉ phiên hiện tại, đổi mật khẩu thu hồi tất cả. Không đặt các link nghiệp vụ cùng cụm với logout. Chưa xác thực: đúng cổng; sai role: trang từ chối không render dữ liệu.

### Kiểm thử nghiệm thu màn hình
Direct URL sai role, hết phiên, logout phiên hiện tại, đổi mật khẩu thu hồi mọi phiên, reload/back, nav bằng bàn phím; không fake KPI.

### Truy vết nghiệp vụ/API
FR liên quan: FR-AUTH-02, FR-AUTH-03.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `POST /api/auth/logout` | API-008 |
| `POST /api/auth/password` | API-009 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-INVENTORY-002 — Danh mục và tồn kho

- **Route giữ nguyên:** `/ton-kho`. **Quyền:** INVENTORY_STAFF.
- **Vị trí mới:** Kho > Sản phẩm & tồn / Danh mục.
- **Chức năng nguồn:** Tạo/sửa danh mục và sản phẩm, giá, ngưỡng, trạng thái; bổ sung/điều chỉnh có lý do, xem tồn và lịch sử.
- **Nguồn UI:** apps/web/src/Inventory.tsx.

### Bố cục desktop
Hai tab Sản phẩm & tồn kho | Danh mục. Toolbar tìm/lọc tên/SKU/barcode/danh mục/trạng thái/tồn thấp nếu lọc client trên dữ liệu hiện có; bảng: tên, SKU, mã vạch, danh mục/đơn vị, giá, ghi sổ, giữ, khả dụng, ngưỡng, trạng thái, hành động. Khả dụng nổi bật và cảnh báo bằng chữ. Drawer tạo/sửa sản phẩm; drawer biến động, history tab Tồn/Giá. Tab danh mục bảng và form.

### Responsive fallback (tablet/mobile)
Bảng cuộn trong container có cột tên/row action dễ tìm; card gọn với 3 số tồn; drawer full width.

### Hành vi và ràng buộc
POST categories code/name/active; PATCH chỉ name/active (code chỉ lúc tạo); sản phẩm categoryId,sku,barcode,name,unit,price,threshold,active. Không ngừng danh mục có hàng đang bán. Giá dùng PATCH sản phẩm hiện có; API price riêng chưa thấy gọi, không bắt gọi cả hai. REPLENISH/ADJUST delta nguyên có dấu, lý do bắt buộc; không SALE thủ công, không giảm dưới giữ. History movements + prices chỉ đọc actor/time/old/new; refresh sau ghi; threshold <= theo code. Không cho kho xem khách.

### Kiểm thử nghiệm thu màn hình
Trùng mã, danh mục ngừng, chỉnh giá lịch sử, stock 3 số, bổ sung/điều chỉnh âm/dương, giữ hàng cạnh tranh, cảnh báo, history, sai role.

### Truy vết nghiệp vụ/API
FR liên quan: FR-INV-01, FR-INV-02, FR-INV-03, FR-INV-04, FR-INV-05.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/inventory/categories` | API-013 |
| `GET /api/inventory/products` | API-016 |
| `GET /api/inventory/products/{id}/movements` | API-020 |
| `PATCH /api/inventory/categories/{id}` | API-015 |
| `PATCH /api/inventory/products/{id}` | API-018 |
| `PATCH /api/inventory/products/{id}/price` | API-019 |
| `POST /api/inventory/categories` | API-014 |
| `POST /api/inventory/products` | API-017 |
| `POST /api/inventory/products/{id}/movements` | API-021 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
