# Desktop V3 — Phase 0–2

Thiết kế được chủ dự án xác nhận tại chỉ thị START DESKTOP V3. Nguồn chi tiết là [DESIGN.md](../../DESIGN.md) và [Desktop V3](../../docs/ui-ux/redesign-v3/README.md). Business Baseline V1.1, Clarify F01–F10 và quyền từ backend tiếp tục áp dụng.

| Yêu cầu | Tiêu chí nghiệm thu | Nguồn |
| --- | --- | --- |
| V3-01 | Đăng nhập từng vai trò và mở URL landing cũ đều đến đúng workspace sau khi server xác minh. Truy cập trái quyền hiển thị từ chối. | SCR-AUTH-001–002, F01, API-002–005 |
| V3-02 | Sáu vai trò có menu ổn định qua route dùng chung. Guest và CUSTOMER dùng storefront, CUSTOMER có điều hướng tài khoản, thu ngân đọc danh mục trong staff shell. Menu tài khoản đổi mật khẩu và đăng xuất. | SCR-SHARED-001, F01–F03 |
| V3-03 | Nhân viên có inbox, hội thoại và chi tiết, cùng các thao tác nhận việc, gửi tin, chờ và ghi kết quả trong quyền. Poll giữ lựa chọn, dọn dữ liệu khi mất quyền. | SCR-SHARED-002, F08, API-065, 067–070, 073–074 |
| V3-04 | Khách tạo, gửi, mở lại, xác nhận đóng và đánh giá theo điều kiện. Quản lý xem hàng chờ và chuyển giao hợp lệ, hội thoại chỉ đọc. | SCR-SHARED-002, F08–F09, API-065–068, 071–072, 075–078 |
| V3-05 | Thu tiền mặt đầy đủ phát hành hóa đơn, ghi nhận PAID và hiển thị chi tiết. Thu chuyển khoản mô phỏng tiếp tục qua worker. | F07/D11, SCR-CASHIER-002, ca POS hiện có |
| V3-06 | Có bằng chứng tại 1440×900, 1366×768 và 1280×800 cho shell/Helpdesk và các trạng thái chính. Chủ dự án xác nhận trực tiếp trước Phase 3. | 06-verification, 07-execution-plan |

## Clarifications

Chỉ thị của chủ dự án xác nhận V3 thay V1/V2, giữ nhánh hiện tại, chỉ sửa frontend và kiểm thử, dừng sau Phase 2. Điều hướng và luồng theo bảng màn hình V3. Không phát hiện quyết định nghiệp vụ mới cần Clarify cho việc đồng bộ tài liệu hoặc bổ sung chẩn đoán POS.
