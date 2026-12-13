# Luồng người dùng và chuyển trạng thái

Mã màn hình xem [danh mục](04-screen-inventory.md). Mọi thao tác ghi browser đi qua phiên và CSRF. API ghi trạng thái chính thức; UI đọc lại dữ liệu hoặc chờ worker. Luồng thay thế bị khóa, ngoài quyền, không tìm được hoặc xung đột cần giữ nguyên trạng thái bền vững. Link theo từng feature cung cấp AC, ngoại lệ và kiểm thử.

| Actor · luồng | Màn hình và bước | API và thay đổi | Ngoại lệ và kết thúc |
| --- | --- | --- | --- |
| Khách · đăng nhập | AUTH-001/002 → nhập định danh/mật khẩu → đích theo role | POST auth/login, GET auth/landing/:role | Sai cổng, bị khóa, sai dữ liệu, giới hạn thử. Phiên hợp lệ dẫn về trang đích |
| Sáu vai trò · đăng xuất | Landing → Đăng xuất | POST auth/logout, hủy phiên hiện tại | Các phiên khác giữ hiệu lực. Quay đúng cổng |
| Sáu vai trò · đổi mật khẩu | Landing → mở form → nhập hiện tại và mới | POST auth/password | Sai mật khẩu cũ hoặc vi phạm chính sách giữ nguyên phiên, thành công thu hồi tất cả |
| Khách · đăng ký | PUBLIC-002 → tên, điện thoại, mật khẩu | POST members/register; hồ sơ, ví 0 điểm | Số trùng/không hợp lệ, mật khẩu không đạt. Xong về đăng nhập |
| Hội viên · hồ sơ/địa chỉ | CUSTOMER-002 → sửa hồ sơ, thêm/sửa địa chỉ, mặc định, xác nhận xóa | GET/PATCH members/me, GET/POST/PATCH/DELETE members/me/addresses | Điện thoại chỉ đọc; chỉ địa chỉ mình; chọn phường phục vụ |
| Quản lý · nhân viên | MANAGER-004 → danh sách → tạo/sửa → khóa/mở và lý do | GET/POST/PATCH staff, PATCH staff/:id/status | Bốn nhóm, không tạo quản lý; D07-A từ chối khóa khi còn việc; mở khóa yêu cầu đăng nhập lại |
| Nhân viên · hội viên | SHARED-003 → từ khóa → kết quả; quản lý mở form trạng thái | GET members/search, PATCH members/:id/status | Thu ngân xem trường tối thiểu; khóa thu hồi phiên, giữ nghĩa vụ cũ |
| Kho · danh mục/sản phẩm | INVENTORY-002 → tạo/sửa danh mục → tạo/sửa sản phẩm và giá | inventory/categories và inventory/products | Không trùng SKU/mã vạch; ngừng danh mục có hàng đang bán bị từ chối theo Clarify |
| Kho · tồn | INVENTORY-002 → xem 3 số tồn → bổ sung/điều chỉnh, lý do → lịch sử | GET/POST inventory/products/:id/movements | Không dưới tồn giữ; cảnh báo tại trang khi khả dụng ≤ ngưỡng |
| Quản lý · ưu đãi | MANAGER-003 → tạo hoặc sửa → thiết lập loại, kênh, hạn/lượt, trạng thái | GET/POST/PATCH promotions | F04-A từ chối hạ dưới cam kết, đơn cũ giữ snapshot |
| Công khai/hội viên · mua sắm | PUBLIC-001 → tìm/lọc → PUBLIC-003 → thêm giỏ nếu là hội viên | GET catalog/categories/products, POST sales/cart/items/:productId | Sản phẩm ngừng không bán mới, giá/khả dụng kiểm tra lại khi checkout |
| Hội viên · giỏ/ưu đãi/điểm | CUSTOMER-003 → số lượng/xóa → chọn địa chỉ → ưu đãi → điểm | GET/PUT/DELETE sales/cart, GET offers/loyalty, POST sales/orders | Không giữ hàng ở giỏ, chỉ một ưu đãi, điểm tối thiểu 100 nếu dùng và tối đa 20% phần hàng sau giảm |
| Hội viên · checkout trả trước | CUSTOMER-003 → trả trước → CUSTOMER-006 → chọn kết quả mô phỏng | POST sales/orders → PENDING_PAYMENT, POST payment-attempts, worker hoàn tất | 15 phút; thử lại khi còn hạn; đúng một khoản thành công được chấp nhận |
| Hội viên · checkout COD | CUSTOMER-003 → COD → CUSTOMER-006 | POST sales/orders → READY_FOR_DELIVERY; phí 15.000 | Không có deadline trả trước; ba phường phục vụ |
| Hội viên · theo dõi/hủy | CUSTOMER-004 → CUSTOMER-006 → xác nhận hủy | GET orders/:id, POST orders/:id/cancel | Chỉ PENDING_PAYMENT hoặc READY_FOR_DELIVERY không người phụ trách, kể cả trả đơn hoặc lỗi lần một |
| Hệ thống · hết hạn/hoàn | CUSTOMER-006 theo dõi, không tự bấm hoàn | Worker hủy và giải phóng; khoản đã thu hoàn riêng; GET chi tiết phản ánh kết quả | Thu đến muộn không phục hồi đơn; F05-PAY-A giữ PAID nếu có khoản hợp lệ, khoản dư riêng |
| Giao hàng · nhận/trả | DELIVERY-002 → hàng chờ → nhận → có thể trả trước bắt đầu | POST delivery/orders/:id/claim → ASSIGNED; POST assignments/:id/return → READY | Một người thắng; trả có lý do; không tính lần; chặn trả sau bắt đầu |
| Giao hàng · thực hiện | DELIVERY-002 → bắt đầu → xác nhận giao và thu đủ COD | POST start → SHIPPING, POST complete → COMPLETED | Chỉ đúng người, COD phải đủ, quyết toán một lần |
| Giao hàng · thất bại | DELIVERY-002 → lỗi + lý do + hàng đã về | POST fail → READY lần một hoặc DELIVERY_FAILED lần hai | Không xác nhận nếu hàng chưa về; lần cuối giải phóng và hoàn nếu đã thu |
| Thu ngân · lập POS | CASHIER-002 → tìm hàng/mã → tùy chọn hội viên → ưu đãi/điểm | GET catalog/products, GET members/search, POST promotions/preview và pos/attempts | Vãng lai không điểm/ưu đãi; khi dùng điểm phải ghi nhận đồng ý bằng lời, không xác minh danh tính |
| Thu ngân · thu/hóa đơn | CASHIER-002 → tiền mặt hoặc chuyển khoản mô phỏng → xem hóa đơn | POST pos/attempts/:id/cash hoặc :id/simulate, GET attempts và invoices | Số tiền khớp; thành công một lần; lưu lịch sử; phí 0 |
| Thu ngân · D11 | CASHIER-002 → Chờ đối soát sau 15 phút → căn cứ của đúng lần thu | Đọc attempt; thao tác thu/đối soát theo phương thức, worker xử lý | Giữ tài nguyên và chặn thu lại khi chưa rõ. Chỉ người lập đang hoạt động đối soát tiền mặt. Chưa thu giải phóng ngay; chuyển khoản muộn hoàn một lần |
| Khách · ticket | SHARED-002 → tiêu đề, nhóm, nội dung, đơn của mình tùy chọn | POST support/tickets → OPEN | FIFO/Least Workload chọn ACTIVE+AVAILABLE; nếu không có, giữ OPEN |
| CSKH/quản lý · phân công | SHARED-002 → nhân viên bật/tắt nhận việc; quản lý chuyển ticket đủ trạng thái | PATCH availability, GET recipients, POST transfer | Quản lý không chỉ định ticket OPEN; người nhận phải đang sẵn sàng, giữ trạng thái; mở khóa mặc định tắt nhận việc |
| Khách/CSKH · hội thoại | SHARED-002 → chọn ticket → gửi văn bản; CSKH có thể chờ khách | POST messages/wait → WAITING_CUSTOMER hoặc IN_PROGRESS | Chỉ chủ/nhân viên phụ trách ghi. Quản lý đọc. Không ảnh, tệp, tự đóng |
| CSKH/khách · kết thúc ticket | SHARED-002 → nhân viên lưu kết quả → khách mở lại hoặc xác nhận đóng | POST resolve → RESOLVED; reopen → IN_PROGRESS hoặc close → CLOSED | Chỉ khách quyết định kết thúc; CLOSED cuối; RESOLVED vẫn tính tải |
| Hội viên · đánh giá đơn | CUSTOMER-006/007 → sau hoàn thành → sao và nhận xét | GET/POST reviews/own/orders/:id | Đúng chủ, 1–5 sao, trong 30 ngày, một lần, không sửa |
| Hội viên · đánh giá hỗ trợ | SHARED-002 → ticket CLOSED → đánh giá | GET/POST reviews/own/tickets/:id | Điều kiện tương tự, gắn đúng ticket |
| CSKH/quản lý · đọc phản hồi | SHARED-004 → loại/tra cứu | GET reviews/internal/:kind[/:id] | CSKH chỉ đúng liên kết; quản lý đọc rộng theo nghiệp vụ |
| Quản lý · báo cáo | MANAGER-002 → kỳ/kênh → xem | GET reports/operations | Kỳ sai báo lỗi; đếm 0 và tỷ số không xác định N/A; không có chuỗi thời gian |

## Nguồn và kiểm thử

- [Use case và Acceptance](18-source-documents/docs/08-use-case-specifications.md) · [State model](18-source-documents/docs/10-state-models.md) · [Business Rules và Clarify](02-business-rules.md).
- [Kiểm thử từng feature và 34 kịch bản](12-testing-inventory.md) · [Ma trận liên kết](09-screen-function-api-matrix.csv).
