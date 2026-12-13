# Đối chiếu thực hiện Desktop V3 — Phase 0–2

Bản ứng dụng tại `30b1b4b`, chạy Compose qua [127.0.0.1:8087](http://127.0.0.1:8087). Ảnh được chụp bằng Chromium Playwright với dữ liệu demo.

Hồi quy local cho bản bàn giao: lint và build toàn repo đạt, Playwright 21/21. Bộ Jest 67/67 và Vitest 2/2 chạy sau thay đổi shell/Helpdesk và trước tinh chỉnh tìm kiếm storefront. Build có cảnh báo kích thước chunk của Vite.

## Truy vết

| Phạm vi | Bằng chứng và quyền |
| --- | --- |
| V3-01 · login và landing | `tests/e2e/auth.spec.ts` kiểm sáu đích, tương thích URL landing, đăng xuất, đổi mật khẩu, sai route và bàn phím. API-002–005, 008–009. |
| V3-02 · shell, storefront và tài khoản | Kiểm tra sáu vai trò mỗi role ở 1440×900, 1366×768, 1280×800. Không quan sát lỗi JavaScript, HTTP 5xx hoặc tràn ngang trong lượt chụp shell. `tests/e2e/inventory.spec.ts` kiểm tìm danh mục từ header và bộ lọc màn hình bằng API catalog. |
| V3-03 · nhân viên CSKH | `tests/e2e/support.spec.ts` kiểm điều phối, đọc, gửi, resolve và cập nhật trạng thái giữa phiên. Playwright thủ công kiểm drawer với Escape, form resolve và dọn lựa chọn/draft khi nhân viên mất quyền sau chuyển giao. API-065, 067–070, 073–074. |
| V3-04 · khách hàng và quản lý | `support.spec.ts` và `reviews.spec.ts` kiểm tạo, xác nhận đóng, đánh giá và đọc đánh giá. Lượt trình duyệt riêng kiểm quản lý không có composer, chọn người nhận, POST transfer thành công, GET giữ IN_PROGRESS và đổi assignee, người cũ bị từ chối đọc, người mới có thao tác resolve. API-065–068, 072, 075–078. Lượt này dùng nhân viên demo riêng và đã chuyển lại ticket rồi khóa tài khoản fixture. |
| V3-05 · POS | CI #33 thất bại tại heading sau ghi nhận tiền mặt và không có artifact trace. #34 và #36 qua. Local baseline 3/3, sau bổ sung assertion xác nhận POST 201 và invoiceId, GET cùng attempt COMPLETED/PAID và heading đúng, không tăng timeout. Lỗi cũ chưa tái hiện nên chưa kết luận nguyên nhân. Không đổi logic POS. |

Đã đối chiếu danh mục V3 gồm 160 dòng, 54 mã FR có giá trị, 27 màn hình, 37 biến thể, 81 API, 109 dòng action và 34 tình huống baseline. Mọi API ID được tham chiếu trong action ledger đều có trong bảng phân loại. Chỉ mục 226 khai báo hành động là snapshot phân tích. Đây là số liệu truy vết, còn kết quả thực tế chỉ áp dụng các luồng trong bảng.

## Ảnh desktop

| Phạm vi | 1440×900 | 1366×768 | 1280×800 |
| --- | --- | --- | --- |
| Shell đại diện | [Storefront](screenshots/customer-1440.png) | [Thu ngân](screenshots/cashier-1366.png) | [Giao hàng](screenshots/delivery-1280.png) |
| Helpdesk đại diện | [Nhân viên](screenshots/staff-active-1440.png) | [Khách hàng](screenshots/customer-active-1366.png) | [Quản lý](screenshots/manager-active-1280.png) |

- [Drawer chi tiết 1280](screenshots/staff-drawer-1280.png) · [Ghi kết quả](screenshots/staff-resolve-1280.png) · [Chuyển giao](screenshots/manager-transfer-1280.png)
- [Đang tải](screenshots/customer-loading-1366.png) · [Danh sách rỗng từ tài khoản mới](screenshots/customer-empty-1366.png) · [Lỗi mạng kiểm soát bằng Playwright](screenshots/customer-network-error-1366.png)

Đã quan sát ảnh đại diện và kiểm tra vùng cuộn thân trang ở ba biến thể Helpdesk tại cả ba viewport. Helpdesk nhân viên có ba pane ở desktop rộng, chuyển chi tiết sang drawer tại 1280. Khách hàng có hai pane và thanh điều hướng tài khoản. Quản lý không có trình soạn tin. Dữ liệu QA được tạo bằng luồng API/ứng dụng hiện có. Hành vi chuyển giao đã được kiểm chứng bằng request, response và trình duyệt.

## Phần chờ

- Chờ chủ dự án trực tiếp nghiệm thu shell và Helpdesk theo `07-execution-plan.md`. Cơ chế ủy quyền kỹ thuật không thay bước này.
- Các biến thể hiếm chưa kiểm trực quan đầy đủ gồm đính kèm đơn online/POS và mở lại sau resolve. Ma trận chung giữ trạng thái chờ cho phần chưa xác minh.
- POS #33 thiếu trace/screenshot từ CI để xác định phản hồi của lần chạy lỗi. Các lần chạy lại đã xác minh hành vi, chưa xác nhận bản sửa nguyên nhân.
- Phase 3, tích hợp main, F11 và đo NFR-01 chưa được thực hiện.
