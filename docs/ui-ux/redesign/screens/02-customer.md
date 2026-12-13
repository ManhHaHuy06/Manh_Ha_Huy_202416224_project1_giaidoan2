# Đặc tả UI mới — Khách hàng

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-CUSTOMER-001 — Trang đích hội viên

- **Route giữ nguyên:** `/khu-vuc/CUSTOMER`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Tài khoản > Tổng quan.
- **Chức năng nguồn:** Danh tính, vai trò, điều hướng chức năng, đăng xuất, form đổi mật khẩu nội tuyến.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Storefront shell; lời chào tên thật, nhóm lối tắt Mua sắm, Giỏ, Đơn hàng, Điểm, Hồ sơ, Hỗ trợ, Ưu đãi. Không dashboard quản trị và không ép gọi báo cáo.

### Responsive fallback (tablet/mobile)
Menu tài khoản dạng drawer; card lối tắt 2 cột; mua sắm là CTA chính.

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

## SCR-CUSTOMER-002 — Hồ sơ và địa chỉ

- **Route giữ nguyên:** `/hoi-vien`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Tài khoản > Hồ sơ & địa chỉ.
- **Chức năng nguồn:** Tên, điện thoại chỉ đọc, email/ngày sinh tùy chọn. Địa chỉ có phường, thông tin nhận và mặc định; xác nhận xóa.
- **Nguồn UI:** apps/web/src/Membership.tsx.

### Bố cục desktop
Sidebar tài khoản 224px; 2 tab Thông tin cá nhân / Sổ địa chỉ. Hồ sơ form max 640; điện thoại/mã hội viên chỉ đọc, email/ngày sinh tùy chọn. Địa chỉ dạng card với mặc định, nút thêm ở đầu, sửa/xóa trong từng card; drawer form 480.

### Responsive fallback (tablet/mobile)
Tab trên đầu; card địa chỉ dọc; drawer thành màn hình/form toàn chiều rộng.

### Hành vi và ràng buộc
Giữ name,email,birthDate; địa chỉ recipientName,recipientPhone,ward,detail,isDefault; đúng ba phường Hoàng Mai/Hai Bà Trưng/Đống Đa theo enum hiện tại. Không đổi mobile. Xóa xác nhận. Sau ghi đọc lại địa chỉ; khi vào từ checkout giữ đường quay về giỏ (chỉ URL/UI, không tạo đơn).

### Kiểm thử nghiệm thu màn hình
Hồ sơ tùy chọn, địa chỉ thêm/sửa/xóa/mặc định, sai phường, ownership, điều hướng giỏ; 409/400 giữ form.

### Truy vết nghiệp vụ/API
FR liên quan: FR-MEM-02, FR-MEM-03.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `DELETE /api/members/me/addresses/{id}` | API-028 |
| `GET /api/members/me` | API-023 |
| `GET /api/members/me/addresses` | API-025 |
| `PATCH /api/members/me` | API-024 |
| `PATCH /api/members/me/addresses/{id}` | API-027 |
| `POST /api/members/me/addresses` | API-026 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-CUSTOMER-003 — Giỏ và checkout

- **Route giữ nguyên:** `/gio-hang`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Header giỏ > Giỏ hàng & đặt hàng.
- **Chức năng nguồn:** Đổi số lượng/xóa. Chọn địa chỉ, tải ưu đãi, nhập điểm, COD/trả trước, xem đơn được tạo.
- **Nguồn UI:** apps/web/src/Sales.tsx.

### Bố cục desktop
Grid 8/4: cột trái bảng hàng (tên, giá/đơn vị, số lượng, cập nhật, xóa, ngừng bán) rồi các section Địa chỉ, Ưu đãi, Điểm, Thanh toán; cột phải summary sticky trong viewport: tạm tính, giảm, điểm quy tiền, phí, tổng dự kiến, CTA Xác nhận đặt hàng. Không tạo nhiều route checkout mới; có thể chia section theo bước trong cùng route.

### Responsive fallback (tablet/mobile)
Một cột, nhóm hàng compact, form tuần tự, summary cuối + nút dính đáy chỉ khi không che nội dung. Nếu trống, CTA Mua sắm; không hiện form đặt.

### Hành vi và ràng buộc
GET cart/addresses/loyalty; PUT qty nguyên dương, DELETE dòng; thay đổi giỏ reset offers/promo/points. Chọn địa chỉ mặc định/địa chỉ đầu theo hiện trạng, thiếu địa chỉ link hồ sơ. Tìm ưu đãi GET offers; chọn tối đa một; đổi ưu đãi reset điểm. Điểm 0 hoặc ≥100 đến min(available,floor((S−D)/500)), 100 VND/điểm; phí 15000. COD mặc định, PREPAID mô phỏng. POST orders chỉ payload hợp đồng; server tính, UI ghi “dự kiến”. Không giữ hàng ở giỏ. Hàng ngừng bán chặn đặt, lỗi 409 cập nhật dữ liệu và không tự submit lại.

### Kiểm thử nghiệm thu màn hình
Giỏ trống, thêm/đổi/xóa, ngừng bán, địa chỉ thiếu/sai, ưu đãi reset, biên điểm, COD/PREPAID, giá/stock/promo/point cạnh tranh, double-click, không tạo đơn trùng.

### Truy vết nghiệp vụ/API
FR liên quan: FR-CART-01, FR-LOY-01, FR-ORD-01, FR-PRO-02.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `DELETE /api/sales/cart/items/{productId}` | API-043 |
| `GET /api/members/me/addresses` | API-025 |
| `GET /api/sales/cart` | API-039 |
| `GET /api/sales/cart/offers` | API-040 |
| `GET /api/sales/loyalty` | API-049 |
| `POST /api/pos/attempts` | API-059 |
| `POST /api/promotions/preview` | API-038 |
| `POST /api/sales/cart/items/{productId}` | API-041 |
| `POST /api/sales/orders` | API-045 |
| `PUT /api/sales/cart/items/{productId}` | API-042 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-CUSTOMER-004 — Danh sách đơn online

- **Route giữ nguyên:** `/don-hang`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Tài khoản > Đơn hàng online.
- **Chức năng nguồn:** Mã đơn, tổng tiền, trạng thái; mở chi tiết đúng chủ.
- **Nguồn UI:** apps/web/src/Sales.tsx.

### Bố cục desktop
Danh sách dạng bảng/card gọn: mã, ngày tạo, trạng thái đơn, tổng, chi tiết. Header và lọc trạng thái phía client chỉ trên tập server trả về, không giả tổng toàn bộ. Không trộn POS vào danh sách online.

### Responsive fallback (tablet/mobile)
Card mỗi đơn có trạng thái trên cùng, mã/ngày, tổng tiền và xem chi tiết; có empty CTA mua.

### Hành vi và ràng buộc
GET /sales/orders, link /don-hang/:id; chỉ của mình; nếu thêm lọc client phải rõ phạm vi và nút xóa lọc. Không tạo thao tác hủy tại danh sách bỏ qua điều kiện.

### Kiểm thử nghiệm thu màn hình
Danh sách 0/n, chọn đúng ID, link trực tiếp, user khác bị từ chối; không đánh đồng thanh toán với đơn.

### Truy vết nghiệp vụ/API
FR liên quan: FR-ORD-02.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/sales/orders` | API-044 |
| `GET /api/sales/orders/{id}` | API-046 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-CUSTOMER-005 — Điểm và lịch sử mua

- **Route giữ nguyên:** `/diem`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Tài khoản > Điểm & lịch sử mua.
- **Chức năng nguồn:** Số dư/giữ/khả dụng, lịch sử điểm và mua hai kênh; truy cập đánh giá POS.
- **Nguồn UI:** apps/web/src/Sales.tsx.

### Bố cục desktop
Hero số điểm khả dụng, 2 ô Tổng điểm/Đang giữ; chú thích tích 1/10.000 tiền hàng thực trả, 1 điểm=100 VND khi đủ điều kiện. Tab Lịch sử điểm và Đơn đã hoàn thành; bảng dấu +/−, kênh, mã đơn; link online chi tiết/POS đánh giá.

### Responsive fallback (tablet/mobile)
3 số điểm xếp theo thứ tự, tab dọc, lịch sử dạng row.

### Hành vi và ràng buộc
GET /sales/loyalty; balance, held, available không nhập sửa; entries theo EARN/SPEND; purchases cả ONLINE/POS. Không tự tính lại sổ hoặc hiện ngày không có trong response. Link POS đúng id tới /danh-gia/tai-quay/:id.

### Kiểm thử nghiệm thu màn hình
Điểm 0/giữ/khả dụng, quyết toán và hủy, POS và online, lịch sử không trùng; review POS đúng chủ.

### Truy vết nghiệp vụ/API
FR liên quan: FR-LOY-04, FR-REV-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/reviews/own/{kind}/{id}` | API-077 |
| `GET /api/sales/loyalty` | API-049 |
| `POST /api/reviews/own/{kind}/{id}` | API-078 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-CUSTOMER-006 — Chi tiết đơn online

- **Route giữ nguyên:** `/don-hang/:id`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Đơn hàng > Chi tiết.
- **Chức năng nguồn:** Snapshot hàng, người nhận, phí, tiền, điểm, lịch sử, lần thu và hoàn. Mô phỏng/hoàn/hủy/đánh giá theo điều kiện.
- **Nguồn UI:** apps/web/src/Sales.tsx.

### Bố cục desktop
Header mã + tổng + 3 badge riêng Đơn/Thanh toán/Vận chuyển. Timeline dựa history thực (không ép tuyến tính khi hủy/giao lại); cột trái hàng snapshot, người nhận, lịch sử; cột phải breakdown tiền và panel hành động theo trạng thái. Giao dịch/hoàn tiền bảng riêng, đánh giá dưới khi đủ điều kiện.

### Responsive fallback (tablet/mobile)
Mã, trạng thái, hạn và CTA ưu tiên đầu; từng section collapsible có heading, không ẩn refund.

### Hành vi và ràng buộc
GET detail; PENDING_PAYMENT hiển thị deadline server, mô phỏng thành công/thất bại chỉ khi không pending, giữ retry còn hạn; hủy xác nhận chỉ PENDING_PAYMENT hoặc READY_FOR_DELIVERY chưa được nhận. Không nút hoàn thủ công; worker cập nhật. Tách lần thu ACCEPTED/EXCESS, refund amount/state, không ghi đè PAID bởi khoản dư. Poll 1200ms theo điều kiện cũ, dừng khi unmount và xử lý lỗi. COMPLETED gọi review GET rồi POST khi eligible. Dùng snapshot, không catalog hiện tại.

### Kiểm thử nghiệm thu màn hình
Pending/paid/failed/retry/expired; hủy và hoàn, thu đến muộn/dư; first fail quay READY, second fail; giao lại, trạng thái riêng; review hợp lệ/hết hạn/trùng; 404 ownership.

### Truy vết nghiệp vụ/API
FR liên quan: FR-LOY-02, FR-LOY-03, FR-ORD-01, FR-ORD-02, FR-ORD-03, FR-ORD-04, FR-PAY-01, FR-PAY-03, FR-REV-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/members/me/addresses` | API-025 |
| `GET /api/pos/attempts/{id}` | API-060 |
| `GET /api/reviews/own/{kind}/{id}` | API-077 |
| `GET /api/sales/cart/offers` | API-040 |
| `GET /api/sales/loyalty` | API-049 |
| `GET /api/sales/orders` | API-044 |
| `GET /api/sales/orders/{id}` | API-046 |
| `POST /api/delivery/assignments/{id}/complete` | API-056 |
| `POST /api/delivery/assignments/{id}/fail` | API-057 |
| `POST /api/pos/attempts/{id}/cash` | API-061 |
| `POST /api/reviews/own/{kind}/{id}` | API-078 |
| `POST /api/sales/orders` | API-045 |
| `POST /api/sales/orders/{id}/cancel` | API-047 |
| `POST /api/sales/orders/{id}/payment-attempts` | API-048 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-CUSTOMER-007 — Đánh giá POS

- **Route giữ nguyên:** `/danh-gia/tai-quay/:id`. **Quyền:** CUSTOMER.
- **Vị trí mới:** Điểm > Đơn tại quầy > Đánh giá.
- **Chức năng nguồn:** Điều kiện, hạn 30 ngày, 1–5 sao, nhận xét tùy chọn; gửi một lần.
- **Nguồn UI:** apps/web/src/Reviews.tsx.

### Bố cục desktop
Trang gọn max 680, breadcrumb lịch sử mua; card đánh giá 1–5 sao với label, hạn, ô nhận xét và nút gửi. Hiện đánh giá đã gửi dạng đọc.

### Responsive fallback (tablet/mobile)
Các sao có hit area 44px, hỗ trợ radio bàn phím; textarea không tràn.

### Hành vi và ràng buộc
GET/POST reviews/own/orders/{id}; eligible và deadline server quyết định, nhận xét tối đa 2000 theo source, gửi 1 lần, không sửa/xóa. Không giả chi tiết hóa đơn nếu API không trả.

### Kiểm thử nghiệm thu màn hình
Chủ đơn POS, 1/5 sao, optional comment, hết hạn 30 ngày, gửi trùng và ID người khác.

### Truy vết nghiệp vụ/API
FR liên quan: FR-REV-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/reviews/own/{kind}/{id}` | API-077 |
| `POST /api/reviews/own/{kind}/{id}` | API-078 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
