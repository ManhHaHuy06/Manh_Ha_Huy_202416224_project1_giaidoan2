# Đặc tả UI mới — Thu ngân

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-CASHIER-001 — Trang đích thu ngân

- **Route giữ nguyên:** `/khu-vuc/CASHIER`. **Quyền:** CASHIER.
- **Vị trí mới:** Thu ngân > Tổng quan.
- **Chức năng nguồn:** Danh tính, điều hướng POS, đăng xuất và đổi mật khẩu.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Compact staff shell, nút lớn Bắt đầu bán hàng, tra cứu hội viên, ưu đãi, danh mục; tài khoản góc phải. Giữ landing độc lập nhưng không là trang trung gian khi đã làm việc.

### Responsive fallback (tablet/mobile)
4 lối tắt, CTA POS ở đầu.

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

## SCR-CASHIER-002 — Bán tại quầy

- **Route giữ nguyên:** `/ban-tai-quay`. **Quyền:** CASHIER.
- **Vị trí mới:** Thu ngân > Bán tại quầy.
- **Chức năng nguồn:** Tìm hàng, hội viên tùy chọn, ưu đãi/điểm với xác nhận lời nói, tiền mặt/chuyển khoản mô phỏng, đối soát và hóa đơn.
- **Nguồn UI:** apps/web/src/PointOfSale.tsx.

### Bố cục desktop
POS full width, tab Bán hàng | Lần thu & đối soát | Hóa đơn. Tab bán: trái 58% search barcode autofocus khi vào (không cướp focus form), grid/row sản phẩm, giá; phải 42% giỏ và chỉnh số lượng/xóa, hội viên, ưu đãi/điểm, phương thức, tổng dự kiến và Bắt đầu thanh toán. Sau tạo attempt, mở panel lần thu đang chọn có số phải thu/snapshot/deadline và hành động. Hai tab lịch sử bảng ngắn, click mở drawer chi tiết (không hàng trăm nút dọc). Banner đối soát chưa rõ trên workspace; không tạo lần thu mới cho cùng giao dịch chưa rõ; không tự áp đặt khóa mọi giao dịch khác.

### Responsive fallback (tablet/mobile)
Tablet ưu tiên 2 pane nếu đủ; mobile tab Sản phẩm/Giao dịch hoặc stack, luôn thấy tổng và lối về, lịch sử riêng; giữ draft khi đổi tab, không giữ bí mật.

### Hành vi và ràng buộc
Giữ q tìm hàng, chọn/thêm, giới hạn 50 dòng theo mã, quantity nguyên; tìm hội viên tối thiểu và chọn/bỏ. Vãng lai không promo/điểm. Chọn/đổi giỏ/hội viên reset offer/points/consent; preview lines. Điểm theo BR, xác nhận lời nói nếu dùng; không xác minh danh tính. CASH/TRANSFER mô phỏng. POST attempts với requestId ổn định đến khi có kết quả xác định, saleId retry chỉ CANCELLED; TRANSFER simulation WAIT theo code. Đọc attempt trước ghi; cash received đúng tổng hoặc bằng 0 theo D11, không coi tiền lẻ là đã thu; mô phỏng thành công/thất bại. RECONCILIATION giữ tài nguyên, chỉ thu ngân tạo đang active được đối soát tiền mặt; không retry khi chưa rõ, 0 chưa thu giải phóng, chuyển khoản muộn hoàn riêng. Hiện receipts, refund, invoice và lịch sử của mình, poll 1100ms theo điều kiện. Không tự phát hành hóa đơn.

### Kiểm thử nghiệm thu màn hình
Vãng lai/hội viên, barcode, giới hạn dòng, ưu đãi/điểm/consent, cash đúng/sai/0, chuyển khoản, idempotency/retry, D11 timeout+late receipt, không thu trùng, invoice của mình, user khác, refresh và tab không mất draft.

### Truy vết nghiệp vụ/API
FR liên quan: FR-LOY-01, FR-POS-01, FR-POS-02, FR-POS-03, FR-PRO-02.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/catalog/categories` | API-010 |
| `GET /api/catalog/products` | API-011 |
| `GET /api/catalog/products/{id}` | API-012 |
| `GET /api/members/search` | API-029 |
| `GET /api/pos/attempts` | API-058 |
| `GET /api/pos/attempts/{id}` | API-060 |
| `GET /api/pos/invoices` | API-063 |
| `GET /api/pos/invoices/{id}` | API-064 |
| `GET /api/sales/cart/offers` | API-040 |
| `GET /api/sales/loyalty` | API-049 |
| `POST /api/pos/attempts` | API-059 |
| `POST /api/pos/attempts/{id}/cash` | API-061 |
| `POST /api/pos/attempts/{id}/simulate` | API-062 |
| `POST /api/promotions/preview` | API-038 |
| `POST /api/sales/orders` | API-045 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
