# Đặc tả màn hình — 03-customer

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-CUSTOMER-002 · Hồ sơ và địa chỉ (CUSTOMER)

**Route:** `/hoi-vien`. **Nguồn:** [apps/web/src/Membership.tsx](18-source-documents/apps/web/src/Membership.tsx).

### Bố trí cố định trên desktop

Account shell bên trái 220px; phải tab Hồ sơ | Địa chỉ. Hồ sơ form 2 cột: tên/email/ngày sinh, mã và điện thoại chỉ đọc; điểm khả dụng chỉ hiển thị nếu response có. Địa chỉ danh sách hàng compact, nhãn Mặc định; nút Thêm ở toolbar; drawer 520px cho thêm/sửa.

### Luồng hiển thị và thao tác

Mở hồ sơ tải cả profile và địa chỉ. Sửa từng phần độc lập; lưu giữ tab; xóa xác nhận đúng địa chỉ. Từ checkout vào địa chỉ có lối quay lại giỏ, không mất giỏ server.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải hồ sơ/địa chỉ | Chủ tài khoản | API-023 `GET /api/members/me`; API-025 `GET /api/members/me/addresses`; không body | Form và bảng |
| Lưu hồ sơ | Điện thoại chỉ đọc | API-024 `PATCH /api/members/me`; name,email,birthDate | Cập nhật hồ sơ |
| Thêm / sửa / mặc định địa chỉ | Chủ địa chỉ | API-026 `POST /api/members/me/addresses`; API-027 `PATCH /api/members/me/addresses/{id}`; recipientName,recipientPhone,ward,detail,isDefault | Refresh danh sách; mặc định server |
| Xóa địa chỉ | Xác nhận | API-028 `DELETE /api/members/me/addresses/{id}`; id | Refresh; lỗi giữ bản ghi |

### Nghiệm thu riêng

Số điện thoại không sửa; 3 phường; địa chỉ mặc định; xóa/ngoài quyền; lỗi không mất draft.

---

## SCR-CUSTOMER-003 · Giỏ hàng và đặt hàng (CUSTOMER)

**Route:** `/gio-hang`. **Nguồn:** [apps/web/src/Sales.tsx](18-source-documents/apps/web/src/Sales.tsx).

### Bố trí cố định trên desktop

Header storefront. Trái 64%: bảng hàng (tên, đơn vị, giá, số lượng, thành tiền dự kiến, xóa) rồi địa chỉ, ưu đãi, điểm, thanh toán theo thứ tự. Phải 36% (min 300px) summary sticky: S, giảm D, điểm R, phí F, tổng dự kiến và CTA. Không tách thành nhiều route; phần checkout cùng route.

### Luồng hiển thị và thao tác

Giỏ trống: CTA mua sắm, không form checkout. Có hàng: địa chỉ mặc định hoặc chọn; thiếu địa chỉ dẫn hồ sơ. Cập nhật hàng → xóa offer và điểm; tải ưu đãi → chọn tối đa 1 → đổi ưu đãi reset điểm → nhập điểm → chọn COD/trả trước → đặt. Hiển thị lý do ngừng bán; không giữ tồn tại giỏ. Tổng chỉ dự kiến, server quyết định.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải giỏ / địa chỉ / điểm | CUSTOMER | API-039 `GET /api/sales/cart`; API-025 `GET /api/members/me/addresses`; API-049 `GET /api/sales/loyalty`; không body | Giỏ, địa chỉ, available |
| Cập nhật số lượng | Hàng active, nguyên dương | API-042 `PUT /api/sales/cart/items/{productId}`; productId,quantity | Giỏ server, reset ưu đãi/điểm |
| Xóa dòng | Có dòng | API-043 `DELETE /api/sales/cart/items/{productId}`; productId | Giỏ mới; reset ưu đãi/điểm |
| Tìm ưu đãi | Giỏ có hàng | API-040 `GET /api/sales/cart/offers`; không body | Danh sách đủ điều kiện; reset lựa chọn/điểm |
| Chọn địa chỉ/ưu đãi/điểm/phương thức | Địa chỉ của mình; điểm 0 hoặc 100..min(available,floor((S-D)/500)) | Không gọi API (UI); addressId,promotionId,points,method | Summary dự kiến; F=15000 |
| Xác nhận đặt hàng | Giỏ hợp lệ, địa chỉ, không bấm trùng | API-045 `POST /api/sales/orders`; addressId,promotionId,points,method | Đến /don-hang/:id; lỗi giá/tồn/điểm/ưu đãi giữ dữ liệu và refresh |

### Nghiệm thu riêng

Giỏ trống, hàng ngừng, lỗi tồn, ưu đãi/điểm min/max, COD và PREPAID; không trừ điểm ở giỏ; không tự tạo đơn lần hai khi kết quả chưa rõ.

---

## SCR-CUSTOMER-004 · Đơn hàng của tôi (CUSTOMER)

**Route:** `/don-hang`. **Nguồn:** [apps/web/src/Sales.tsx](18-source-documents/apps/web/src/Sales.tsx).

### Bố trí cố định trên desktop

Account shell. Toolbar lọc trạng thái trên dữ liệu đã tải; bảng mã đơn, ngày tạo, phương thức, trạng thái đơn, thanh toán, tổng tiền; bấm mã hoặc dòng để mở chi tiết. Không đẩy POS vào bảng đơn online.

### Luồng hiển thị và thao tác

Tải danh sách; mặc định tất cả; lọc local nếu có; không kết quả phân biệt chưa có đơn với lọc không khớp; bấm đơn đi chi tiết, back giữ filter.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải danh sách | CUSTOMER | API-044 `GET /api/sales/orders`; không body | Danh sách chính chủ |
| Lọc / mở đơn | Dữ liệu đã tải | Không gọi API (UI); status, id | /don-hang/:id; backend xác minh lại |

### Nghiệm thu riêng

Đơn đúng chủ, trạng thái và giá đúng, empty, back, direct URL ngoài quyền.

---

## SCR-CUSTOMER-006 · Chi tiết đơn online (CUSTOMER)

**Route:** `/don-hang/:id`. **Nguồn:** [apps/web/src/Sales.tsx](18-source-documents/apps/web/src/Sales.tsx).

### Bố trí cố định trên desktop

Header mã đơn + 3 badge đơn/thanh toán/giao; banner hành động tiếp theo. Trái 64%: bảng hàng snapshot, timeline lịch sử; phải 36%: thông tin người nhận, tổng tiền, phí, giảm, điểm. Giao dịch và hoàn tiền dưới summary hoặc tab trong chi tiết; đánh giá dưới đơn khi đủ điều kiện.

### Luồng hiển thị và thao tác

PENDING_PAYMENT: hạn 15 phút và hành động mô phỏng đúng điều kiện; pending attempt vô hiệu gửi mới. READY không người phụ trách: hủy hợp lệ; trạng thái khác không hủy. COD không hiện thanh toán trả trước. Hoàn tiền do worker, mỗi receipt hiển thị riêng; khoản dư không đổi PAID của khoản hợp lệ. COMPLETED mới hỏi điều kiện đánh giá server.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải / cập nhật trạng thái | Chủ đơn | API-046 `GET /api/sales/orders/{id}`; id; polling theo nguồn khi pending/waiting | Snapshot, trạng thái, deadline, transactions/history |
| Thanh toán mô phỏng / mô phỏng thất bại | PENDING_PAYMENT, còn hạn, không pending | API-048 `POST /api/sales/orders/{id}/payment-attempts`; simulateFailure:false/true | Đọc lại đơn; không tự đặt PAID |
| Hủy đơn | PENDING_PAYMENT hoặc READY chưa phân công, xác nhận | API-047 `POST /api/sales/orders/{id}/cancel`; id | Đọc lại; lỗi xung đột giữ trạng thái |
| Đánh giá | COMPLETED và eligible từ server | API-077 `GET /api/reviews/own/{kind}/{id}`; API-078 `POST /api/reviews/own/{kind}/{id}`; kind=orders,id,stars 1–5,comment tùy chọn | Một lần; deadline và kết quả |

### Nghiệm thu riêng

Trả trước thành công/thất bại/thử lại/hết hạn, COD, hủy trước nhận và từ chối sau nhận, hoàn và thu dư/đến muộn, review đủ/hết hạn/đã gửi.

---

## SCR-CUSTOMER-005 · Điểm và lịch sử mua (CUSTOMER)

**Route:** `/diem`. **Nguồn:** [apps/web/src/Sales.tsx](18-source-documents/apps/web/src/Sales.tsx).

### Bố trí cố định trên desktop

Account shell. 3 ô số dư/đang giữ/khả dụng trên cùng (khả dụng nổi bật). Tab Lịch sử điểm | Đơn đã hoàn thành. Bảng lịch sử điểm: mã đơn, kênh, loại cộng/dùng, điểm có dấu; không thêm ngày nếu payload không có. Bảng đơn: mã, kênh, tổng; ngày/trạng thái nếu thực có.

### Luồng hiển thị và thao tác

Online liên kết chi tiết; POS liên kết đánh giá POS, không gọi chi tiết online với ID POS. Đang giữ không phải điểm đã chi.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải ví / lịch sử | Chủ tài khoản | API-049 `GET /api/sales/loyalty`; không body | balance,held,available,entries,purchases |
| Mở đơn / đánh giá POS | Đúng channel | Không gọi API (UI); id | /don-hang/:id hoặc /danh-gia/tai-quay/:id |

### Nghiệm thu riêng

Số dư/giữ/khả dụng đúng, online/POS không lẫn, không thêm ngày giả.

---

## SCR-CUSTOMER-007 · Đánh giá đơn tại quầy (CUSTOMER)

**Route:** `/danh-gia/tai-quay/:id`. **Nguồn:** [apps/web/src/Reviews.tsx](18-source-documents/apps/web/src/Reviews.tsx).

### Bố trí cố định trên desktop

Account shell; breadcrumb lịch sử mua → đánh giá đơn POS, form 560–640px, sao 1–5 có nhãn, nhận xét, hạn, nút Gửi; đã gửi hiển thị read-only.

### Luồng hiển thị và thao tác

Tải eligibility theo orders; chưa đủ điều kiện/hết hạn/đã gửi hiển thị riêng. Không chỉnh sửa sau gửi.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải điều kiện/đánh giá | Chủ đơn POS | API-077 `GET /api/reviews/own/{kind}/{id}`; kind=orders,id | eligible,deadline,review |
| Gửi đánh giá | eligible | API-078 `POST /api/reviews/own/{kind}/{id}`; stars,comment optional max 2000 | Read-only; lỗi tải lại điều kiện |

### Nghiệm thu riêng

Đúng chủ, 30 ngày, một lần, lỗi không báo thành công.

---
