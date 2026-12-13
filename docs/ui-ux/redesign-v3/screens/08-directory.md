# Đặc tả màn hình — 08-directory

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-SHARED-003 · Tra cứu hội viên (CASHIER)

**Route:** `/tra-cuu-hoi-vien`. **Nguồn:** [apps/web/src/Membership.tsx](18-source-documents/apps/web/src/Membership.tsx).

### Bố trí cố định trên desktop

Shell theo role. Toolbar q mã/tên/điện thoại + Tìm. Bảng mã, tên, mobile nếu trả về, điểm khả dụng nếu trả về, trạng thái nếu trả về; không điền giá trị giả. Chỉ đọc, không nút khóa/mở.

### Luồng hiển thị và thao tác

Tìm từ khóa → bảng → thao tác đúng role. Không suy diễn dữ liệu hồ sơ từ ID; không gọi members/me của người khác. POS chọn hội viên ngay trong giao dịch, màn hình này tra cứu độc lập.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tìm hội viên | Đúng role | API-029 `GET /api/members/search`; q | Kết quả đúng projection |

### Nghiệm thu riêng

Ba role, dữ liệu tối thiểu thu ngân, 403 thao tác trái quyền, khóa thu hồi phiên; mở không khôi phục phiên.

---

## SCR-SHARED-003 · Tra cứu hội viên (SUPPORT_STAFF)

**Route:** `/tra-cuu-hoi-vien`. **Nguồn:** [apps/web/src/Membership.tsx](18-source-documents/apps/web/src/Membership.tsx).

### Bố trí cố định trên desktop

Shell theo role. Toolbar q mã/tên/điện thoại + Tìm. Bảng mã, tên, mobile nếu trả về, điểm khả dụng nếu trả về, trạng thái nếu trả về; không điền giá trị giả. Chỉ đọc, không nút khóa/mở.

### Luồng hiển thị và thao tác

Tìm từ khóa → bảng → thao tác đúng role. Không suy diễn dữ liệu hồ sơ từ ID; không gọi members/me của người khác. POS chọn hội viên ngay trong giao dịch, màn hình này tra cứu độc lập.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tìm hội viên | Đúng role | API-029 `GET /api/members/search`; q | Kết quả đúng projection |

### Nghiệm thu riêng

Ba role, dữ liệu tối thiểu thu ngân, 403 thao tác trái quyền, khóa thu hồi phiên; mở không khôi phục phiên.

---

## SCR-SHARED-003 · Tra cứu hội viên (SUPPORT_MANAGER)

**Route:** `/tra-cuu-hoi-vien`. **Nguồn:** [apps/web/src/Membership.tsx](18-source-documents/apps/web/src/Membership.tsx).

### Bố trí cố định trên desktop

Shell theo role. Toolbar q mã/tên/điện thoại + Tìm. Bảng mã, tên, mobile nếu trả về, điểm khả dụng nếu trả về, trạng thái nếu trả về; không điền giá trị giả. Cột thao tác khóa/mở chỉ manager; modal lý do.

### Luồng hiển thị và thao tác

Tìm từ khóa → bảng → thao tác đúng role. Không suy diễn dữ liệu hồ sơ từ ID; không gọi members/me của người khác. POS chọn hội viên ngay trong giao dịch, màn hình này tra cứu độc lập.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tìm hội viên | Đúng role | API-029 `GET /api/members/search`; q | Kết quả đúng projection |
| Khóa/mở khóa | Manager, reason bắt buộc | API-030 `PATCH /api/members/{id}/status`; id,status ACTIVE/LOCKED,reason | Refresh; thu hồi phiên khi khóa |

### Nghiệm thu riêng

Ba role, dữ liệu tối thiểu thu ngân, 403 thao tác trái quyền, khóa thu hồi phiên; mở không khôi phục phiên.

---

## SCR-SHARED-004 · Phản hồi khách hàng (SUPPORT_STAFF)

**Route:** `/phan-hoi`. **Nguồn:** [apps/web/src/Reviews.tsx](18-source-documents/apps/web/src/Reviews.tsx).

### Bố trí cố định trên desktop

Shell. Tabs Đánh giá đơn hàng | Đánh giá hỗ trợ; bảng mã/chủ đề, kênh nếu có, sao, thời điểm, nhận xét rút gọn; mở drawer xem đầy đủ nhận xét từ bản ghi. Footer Trang trước/sau theo offset 50, không tổng trang giả.

### Luồng hiển thị và thao tác

Đổi tab reset offset=0; request cũ hủy; không thêm filter server không tồn tại. CSKH chỉ xem đánh giá đúng phạm vi liên kết; manager đọc toàn phạm vi được phép. Không sửa/xóa/trả lời đánh giá.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải / đổi loại / trang | Role hợp lệ | API-079 `GET /api/reviews/internal/{kind}`; kind=orders/tickets,offset | List; trang sau chỉ khi 50 hàng; không suy đoán tổng |
| Xem nhận xét đầy đủ | Bản ghi trong kết quả | Không gọi API (UI); record | Drawer read-only; API-080 bảo toàn nếu cần xác minh chi tiết đúng quyền |

### Nghiệm thu riêng

Scope CSKH theo phân công/lúc đóng, manager, tab reset, offset, 401/403/404, nhận xét dài.

---

## SCR-SHARED-004 · Phản hồi khách hàng (SUPPORT_MANAGER)

**Route:** `/phan-hoi`. **Nguồn:** [apps/web/src/Reviews.tsx](18-source-documents/apps/web/src/Reviews.tsx).

### Bố trí cố định trên desktop

Shell. Tabs Đánh giá đơn hàng | Đánh giá hỗ trợ; bảng mã/chủ đề, kênh nếu có, sao, thời điểm, nhận xét rút gọn; mở drawer xem đầy đủ nhận xét từ bản ghi. Footer Trang trước/sau theo offset 50, không tổng trang giả.

### Luồng hiển thị và thao tác

Đổi tab reset offset=0; request cũ hủy; không thêm filter server không tồn tại. CSKH chỉ xem đánh giá đúng phạm vi liên kết; manager đọc toàn phạm vi được phép. Không sửa/xóa/trả lời đánh giá.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải / đổi loại / trang | Role hợp lệ | API-079 `GET /api/reviews/internal/{kind}`; kind=orders/tickets,offset | List; trang sau chỉ khi 50 hàng; không suy đoán tổng |
| Xem nhận xét đầy đủ | Bản ghi trong kết quả | Không gọi API (UI); record | Drawer read-only; API-080 bảo toàn nếu cần xác minh chi tiết đúng quyền |

### Nghiệm thu riêng

Scope CSKH theo phân công/lúc đóng, manager, tab reset, offset, 401/403/404, nhận xét dài.

---

## SCR-SHARED-001 · Kiểm tra ưu đãi (CUSTOMER)

**Route:** `/uu-dai`. **Nguồn:** [apps/web/src/Promotion.tsx](18-source-documents/apps/web/src/Promotion.tsx).

### Bố trí cố định trên desktop

Shell tương ứng. Trái 62% bảng dòng sản phẩm/số lượng thêm-bỏ, không chọn hội viên khác. Phải 38% kết quả preview tiền hàng, danh sách ưu đãi và mức giảm; không kết hợp với thao tác đặt đơn.

### Luồng hiển thị và thao tác

Chọn hàng, số lượng 1–10000, tối đa 50 dòng; thay input xóa kết quả cũ. Preview chỉ tham khảo không giữ lượt, không lưu lựa chọn sang giỏ/POS khi chưa có flow hợp lệ. Khách vãng lai không ưu đãi.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải hàng | Đúng role | API-011 `GET /api/catalog/products`; không body | Options |
| Xem ưu đãi | Dòng hợp lệ | API-038 `POST /api/promotions/preview`; lines[{productId,quantity}],memberId? chỉ CASHIER | subtotal,offers; chọn local không giữ |

### Nghiệm thu riêng

Preview không giữ tài nguyên; đổi dữ liệu reset; guest POS không promo; không tạo order.

---

## SCR-SHARED-001 · Kiểm tra ưu đãi (CASHIER)

**Route:** `/uu-dai`. **Nguồn:** [apps/web/src/Promotion.tsx](18-source-documents/apps/web/src/Promotion.tsx).

### Bố trí cố định trên desktop

Shell tương ứng. Trái 62% bảng dòng sản phẩm/số lượng thêm-bỏ, chọn hội viên tùy chọn ở đầu. Phải 38% kết quả preview tiền hàng, danh sách ưu đãi và mức giảm; không kết hợp với thao tác đặt đơn.

### Luồng hiển thị và thao tác

Chọn hàng, số lượng 1–10000, tối đa 50 dòng; thay input xóa kết quả cũ. Preview chỉ tham khảo không giữ lượt, không lưu lựa chọn sang giỏ/POS khi chưa có flow hợp lệ. Khách vãng lai không ưu đãi.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải hàng | Đúng role | API-011 `GET /api/catalog/products`; không body | Options |
| Tìm hội viên | CASHIER | API-029 `GET /api/members/search`; q | Options memberId |
| Xem ưu đãi | Dòng hợp lệ | API-038 `POST /api/promotions/preview`; lines[{productId,quantity}],memberId? chỉ CASHIER | subtotal,offers; chọn local không giữ |

### Nghiệm thu riêng

Preview không giữ tài nguyên; đổi dữ liệu reset; guest POS không promo; không tạo order.

---
