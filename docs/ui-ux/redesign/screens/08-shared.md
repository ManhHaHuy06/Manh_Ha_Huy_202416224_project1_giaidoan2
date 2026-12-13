# Đặc tả UI mới — Màn hình dùng chung, theo vai trò

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-SHARED-001 — Kiểm tra ưu đãi

- **Route giữ nguyên:** `/uu-dai`. **Quyền:** CUSTOMER, CASHIER.
- **Vị trí mới:** Khách: Kiểm tra ưu đãi / Thu ngân: Tiện ích ưu đãi.
- **Chức năng nguồn:** Tiền hàng, kênh và hội viên theo quyền; xem kết quả không giữ lượt.
- **Nguồn UI:** apps/web/src/Promotion.tsx.

### Bố cục desktop
Form dòng sản phẩm bên trái, kết quả bên phải; khách không hiện tìm hội viên, cashier chọn hội viên hoặc khách vãng lai. Kết quả tiền hàng + radio tối đa một ưu đãi, ghi rõ chỉ dự kiến không áp dụng vào giao dịch.

### Responsive fallback (tablet/mobile)
Stack form và kết quả, mỗi dòng sản phẩm/qty/bỏ, CTA rõ.

### Hành vi và ràng buộc
GET catalog/products; cashier GET members/search; POST promotions/preview {lines,memberId nếu hợp lệ}, qty 1–10000, tối đa 50 dòng theo UI. Thêm/bỏ dòng; đổi form reset preview/radio. Guest POS không ưu đãi. Không giữ lượt, không tạo đơn, không tự chọn khuyến mãi cho checkout/POS.

### Kiểm thử nghiệm thu màn hình
Khách/cashier, vãng lai, không đủ điều kiện, reset khi đổi giỏ, giới hạn, không mutate tài nguyên.

### Truy vết nghiệp vụ/API
FR liên quan: FR-PRO-02.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/sales/cart/offers` | API-040 |
| `POST /api/promotions/preview` | API-038 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-SHARED-002 — Hỗ trợ khách hàng

- **Route giữ nguyên:** `/ho-tro`. **Quyền:** CUSTOMER, SUPPORT_STAFF, SUPPORT_MANAGER.
- **Vị trí mới:** Khách > Hỗ trợ; CSKH > Hộp thư; Quản lý > Điều phối hỗ trợ.
- **Chức năng nguồn:** Tạo và liệt kê ticket, hội thoại văn bản, mở lại/đóng/đánh giá; nhận việc, xử lý và chuyển giao theo vai trò.
- **Nguồn UI:** apps/web/src/CustomerSupport.tsx.

### Bố cục desktop
Khách: danh sách ticket + CTA Tạo yêu cầu mở form, detail chat và lịch sử. CSKH: desktop 3 cột 300px inbox | flex conversation | 280px metadata/history, switch sẵn sàng trên toolbar; filter local status. Manager: cùng inbox nhưng list toàn bộ/hàng chờ, conversation read-only, panel chuyển giao hợp lệ, không switch/gửi. Hiện trạng thái và kết quả ở đầu detail, composer không đẩy lịch sử xuống hàng trăm dòng.

### Responsive fallback (tablet/mobile)
Master/detail: list→chat, nút quay về; metadata drawer; composer dính cuối trong vùng; không làm mất bản nháp khi poll.

### Hành vi và ràng buộc
Customer tạo subject ≤160, category text ≤80 (không bịa danh mục enum), message ≤4000, orderId optional từ own online+loyalty. GET tickets/detail; staff GET/PATCH availability; manager GET recipients khi chọn và POST transfer recipientId chỉ ticket đã phân công ở IN_PROGRESS/WAITING_CUSTOMER/RESOLVED, target ACTIVE+AVAILABLE khác người hiện tại; không tự gán OPEN, giữ status. Chat text ≤4000, manager read-only; staff wait khi IN_PROGRESS, resolve IN_PROGRESS/WAITING_CUSTOMER, customer reopen/close khi RESOLVED, close xác nhận; CLOSED read-only + customer ReviewPanel. Poll 1500ms như source; không cướp focus/ghi đè draft, bỏ detail nếu không còn quyền; không polling làm sống session. Least workload/FIFO server.

### Kiểm thử nghiệm thu màn hình
Tạo/link online+POS đúng chủ, hàng chờ/auto assign, availability, wait/reply, resolve/reopen/close, chỉ khách đóng, manager transfer/không gửi, scope nhân viên, unlock off, polling chậm/đổi ticket, review closed, draft không mất, 403/404.

### Truy vết nghiệp vụ/API
FR liên quan: FR-REV-03, FR-SUP-01, FR-SUP-02, FR-SUP-03, FR-SUP-04, FR-SUP-05, FR-SUP-06, FR-SUP-07.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/reviews/own/{kind}/{id}` | API-077 |
| `GET /api/support/availability` | API-073 |
| `GET /api/support/recipients` | API-075 |
| `GET /api/support/tickets` | API-065 |
| `GET /api/support/tickets/{id}` | API-067 |
| `PATCH /api/support/availability` | API-074 |
| `POST /api/reviews/own/{kind}/{id}` | API-078 |
| `POST /api/support/tickets` | API-066 |
| `POST /api/support/tickets/{id}/close` | API-072 |
| `POST /api/support/tickets/{id}/messages` | API-068 |
| `POST /api/support/tickets/{id}/reopen` | API-071 |
| `POST /api/support/tickets/{id}/resolve` | API-070 |
| `POST /api/support/tickets/{id}/transfer` | API-076 |
| `POST /api/support/tickets/{id}/wait` | API-069 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-SHARED-003 — Tra cứu hội viên

- **Route giữ nguyên:** `/tra-cuu-hoi-vien`. **Quyền:** CASHIER, SUPPORT_STAFF, SUPPORT_MANAGER.
- **Vị trí mới:** Thu ngân/CSKH/Quản lý > Hội viên.
- **Chức năng nguồn:** Tìm từ khóa; trường theo quyền, quản lý đổi trạng thái có lý do.
- **Nguồn UI:** apps/web/src/Membership.tsx.

### Bố cục desktop
Toolbar tìm mã/tên/điện thoại, kết quả bảng theo role; detail drawer chỉ field server cấp. CASHIER ưu tiên định danh + điểm khả dụng; SUPPORT_STAFF chỉ đọc; SUPPORT_MANAGER có đổi trạng thái với dialog lý do. Không dùng một bảng tất cả field cho mọi role.

### Responsive fallback (tablet/mobile)
Card theo role, tìm kiếm ở đầu, action trạng thái chỉ manager.

### Hành vi và ràng buộc
GET /members/search q theo hợp đồng. Không tải tất cả khách vào store toàn cục. Không hiện field không được phép, không edit hồ sơ người khác. PATCH members/{id}/status chỉ manager, lý do, server thu hồi session và giữ nghĩa vụ cũ.

### Kiểm thử nghiệm thu màn hình
Tra cứu 3 role, tối thiểu dữ liệu cashier, người ngoài bị chặn, khóa/mở lý do và session, không leak email/ngày sinh.

### Truy vết nghiệp vụ/API
FR liên quan: FR-MEM-04, FR-MEM-05, FR-POS-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/catalog/categories` | API-010 |
| `GET /api/catalog/products` | API-011 |
| `GET /api/catalog/products/{id}` | API-012 |
| `GET /api/members/search` | API-029 |
| `PATCH /api/members/{id}/status` | API-030 |
| `POST /api/pos/attempts` | API-059 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-SHARED-004 — Tra cứu phản hồi

- **Route giữ nguyên:** `/phan-hoi`. **Quyền:** SUPPORT_STAFF, SUPPORT_MANAGER.
- **Vị trí mới:** CSKH/Quản lý > Phản hồi.
- **Chức năng nguồn:** Tách đánh giá đơn/ticket, lọc và phân trang; phạm vi phụ trách.
- **Nguồn UI:** apps/web/src/Reviews.tsx.

### Bố cục desktop
Tab Đánh giá đơn | Đánh giá hỗ trợ, danh sách bảng/card tên/chủ đề hoặc mã/kênh, sao, thời gian, nhận xét wrap. Trang trước/sau offset 50; lọc loại ở server như source. Có thể dùng chi tiết API đã tồn tại nếu cần, không bắt buộc gọi.

### Responsive fallback (tablet/mobile)
Tab trên, card dễ đọc, pagination giữ scroll hợp lý.

### Hành vi và ràng buộc
GET reviews/internal/{kind}?offset; reset offset khi đổi loại, không giả tổng số trang, next theo length=50. SUPPORT_STAFF chỉ ticket phụ trách lúc đóng và đơn liên kết với ticket đang phụ trách hoặc lúc đóng; manager đọc theo quyền. Không sửa/xóa/phản hồi đánh giá nếu không có API. GET detail là endpoint có nhưng không thấy UI gọi trực tiếp, giữ hợp đồng, không ép dùng.

### Kiểm thử nghiệm thu màn hình
Đổi loại, offset, rỗng, nhận xét dài, staff phạm vi đúng/ngoài, manager, 403/404, không ghi.

### Truy vết nghiệp vụ/API
FR liên quan: FR-REV-02.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/reviews/internal/{kind}` | API-079 |
| `GET /api/reviews/internal/{kind}/{id}` | API-080 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
