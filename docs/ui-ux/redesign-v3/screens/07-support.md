# Đặc tả màn hình — 07-support

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-SHARED-002 · Hỗ trợ khách hàng (CUSTOMER)

**Route:** `/ho-tro`. **Nguồn:** [apps/web/src/CustomerSupport.tsx](18-source-documents/apps/web/src/CustomerSupport.tsx).

### Bố trí cố định trên desktop

Account shell; toolbar Yêu cầu hỗ trợ + nút Tạo yêu cầu. Trái danh sách 300px; phải hội thoại và trạng thái; chi tiết/lịch sử dạng panel thu gọn. Tạo bằng modal 600px, không form dài luôn mở.

### Luồng hiển thị và thao tác

Tạo yêu cầu → modal chủ đề/nhóm/đơn tùy chọn/nội dung → chọn ticket mới; server tự phân công. RESOLVED: kết quả + 2 hành động xử lý lại hoặc xác nhận đóng. CLOSED: read-only và điều kiện review. Khi poll thấy ticket mất quyền, xóa detail/draft theo ticket và thông báo; không giữ dữ liệu cũ. Không hiển thị tên hội viên nếu payload không có; orderId chỉ là tham chiếu, không link sang trang khách nếu không có quyền.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải danh sách / mở dòng | Phạm vi role | API-065 `GET /api/support/tickets`; API-067 `GET /api/support/tickets/{id}`; id khi chọn | List/detail; poll 1500ms theo nguồn; bảo vệ response cũ |
| Tạo yêu cầu | CUSTOMER | API-044 `GET /api/sales/orders`; API-049 `GET /api/sales/loyalty`; API-066 `POST /api/support/tickets`; subject≤160,category≤80,message≤4000,orderId optional từ đơn chính mình | Đọc lại; chọn ticket mới |
| Gửi tin | Chủ ticket hoặc CSKH phụ trách, trạng thái hợp lệ theo service | API-068 `POST /api/support/tickets/{id}/messages`; text≤4000 không trắng | Refresh; giữ draft nếu lỗi; không gửi khi CLOSED |
| Yêu cầu xử lý lại | RESOLVED | API-071 `POST /api/support/tickets/{id}/reopen`; {} | IN_PROGRESS theo server |
| Xác nhận đóng | RESOLVED, xác nhận | API-072 `POST /api/support/tickets/{id}/close`; {} | CLOSED |
| Đánh giá hỗ trợ | CLOSED và eligible | API-077 `GET /api/reviews/own/{kind}/{id}`; API-078 `POST /api/reviews/own/{kind}/{id}`; kind=tickets,id,stars,comment? | Read-only sau gửi |

### Nghiệm thu riêng

Tách quyền 3 role; OPEN tự phân công, toggle, wait/reply/resolve/reopen/close, review, transfer đúng người và trạng thái, poll không đổi selection, không leak ticket mất quyền; kiểm tra closed read-only.

---

## SCR-SHARED-002 · Hỗ trợ khách hàng (SUPPORT_STAFF)

**Route:** `/ho-tro`. **Nguồn:** [apps/web/src/CustomerSupport.tsx](18-source-documents/apps/web/src/CustomerSupport.tsx).

### Bố trí cố định trên desktop

Staff shell. Header Hộp thư hỗ trợ; switch nhận việc ở góc phải. Workspace cao đúng viewport: danh sách 300px, hội thoại flex min 400px, chi tiết 280px; tại 1280 chuyển chi tiết thành drawer. 3 vùng có border phân cách, không card lồng; chỉ list và nội dung hội thoại cuộn, composer cố định ở đáy.

### Luồng hiển thị và thao tác

Mặc định tab Chưa đóng (gồm RESOLVED), có Tất cả và Đã đóng; filter local theo status; manager thêm Chờ phân công. Chọn dòng bằng click/Enter, hiển thị subject, category, status, createdAt; không thêm unread/priority/SLA giả. Tự chọn ticket chưa đóng đầu tiên khi vào lần đầu nếu có, nếu không chọn đầu tiên hoặc empty; không tự đổi lựa chọn khi polling. Nhân viên: gửi văn bản, chờ khách, ghi kết quả tại toolbar hội thoại; giải quyết bằng modal text riêng, không reset draft tin nhắn. Khi poll thấy ticket mất quyền, xóa detail/draft theo ticket và thông báo; không giữ dữ liệu cũ. Không hiển thị tên hội viên nếu payload không có; orderId chỉ là tham chiếu, không link sang trang khách nếu không có quyền.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải danh sách / mở dòng | Phạm vi role | API-065 `GET /api/support/tickets`; API-067 `GET /api/support/tickets/{id}`; id khi chọn | List/detail; poll 1500ms theo nguồn; bảo vệ response cũ |
| Đọc / bật tắt nhận việc | SUPPORT_STAFF | API-073 `GET /api/support/availability`; API-074 `PATCH /api/support/availability`; available boolean | Hiển thị server; ticket cũ vẫn xử lý |
| Gửi tin | Chủ ticket hoặc CSKH phụ trách, trạng thái hợp lệ theo service | API-068 `POST /api/support/tickets/{id}/messages`; text≤4000 không trắng | Refresh; giữ draft nếu lỗi; không gửi khi CLOSED |
| Chờ khách | IN_PROGRESS đúng người | API-069 `POST /api/support/tickets/{id}/wait`; {} | WAITING_CUSTOMER từ server |
| Ghi kết quả | IN_PROGRESS/WAITING_CUSTOMER đúng người | API-070 `POST /api/support/tickets/{id}/resolve`; text≤4000 | RESOLVED; không đóng |

### Nghiệm thu riêng

Tách quyền 3 role; OPEN tự phân công, toggle, wait/reply/resolve/reopen/close, review, transfer đúng người và trạng thái, poll không đổi selection, không leak ticket mất quyền; kiểm tra closed read-only.

---

## SCR-SHARED-002 · Hỗ trợ khách hàng (SUPPORT_MANAGER)

**Route:** `/ho-tro`. **Nguồn:** [apps/web/src/CustomerSupport.tsx](18-source-documents/apps/web/src/CustomerSupport.tsx).

### Bố trí cố định trên desktop

Staff shell. Header Hộp thư hỗ trợ; nhãn Giám sát hỗ trợ, không switch. Workspace cao đúng viewport: danh sách 300px, hội thoại flex min 400px, chi tiết 280px; tại 1280 chuyển chi tiết thành drawer. 3 vùng có border phân cách, không card lồng; chỉ list và nội dung hội thoại cuộn, composer cố định ở đáy.

### Luồng hiển thị và thao tác

Mặc định tab Chưa đóng (gồm RESOLVED), có Tất cả và Đã đóng; filter local theo status; manager thêm Chờ phân công. Chọn dòng bằng click/Enter, hiển thị subject, category, status, createdAt; không thêm unread/priority/SLA giả. Tự chọn ticket chưa đóng đầu tiên khi vào lần đầu nếu có, nếu không chọn đầu tiên hoặc empty; không tự đổi lựa chọn khi polling. Quản lý: chỉ đọc hội thoại; không composer; chuyển giao bằng modal chọn người đủ điều kiện, không phân công OPEN. Khi poll thấy ticket mất quyền, xóa detail/draft theo ticket và thông báo; không giữ dữ liệu cũ. Không hiển thị tên hội viên nếu payload không có; orderId chỉ là tham chiếu, không link sang trang khách nếu không có quyền.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải danh sách / mở dòng | Phạm vi role | API-065 `GET /api/support/tickets`; API-067 `GET /api/support/tickets/{id}`; id khi chọn | List/detail; poll 1500ms theo nguồn; bảo vệ response cũ |
| Chọn người nhận / chuyển giao | Có assignee, IN_PROGRESS/WAITING_CUSTOMER/RESOLVED | API-075 `GET /api/support/recipients`; API-076 `POST /api/support/tickets/{id}/transfer`; recipientId; reload recipients khi mở | Refresh, giữ trạng thái, lưu lịch sử; không chuyển OPEN |

### Nghiệm thu riêng

Tách quyền 3 role; OPEN tự phân công, toggle, wait/reply/resolve/reopen/close, review, transfer đúng người và trạng thái, poll không đổi selection, không leak ticket mất quyền; kiểm tra closed read-only.

---
