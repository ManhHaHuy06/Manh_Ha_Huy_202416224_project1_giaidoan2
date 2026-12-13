# 01 — Kiến trúc thông tin bắt buộc (desktop)

## Quyết định thiết kế
Không dùng trang tổng quan chỉ chứa lối tắt. Trang đích cũ `/khu-vuc/:role` giữ để xác thực và tương thích, sau GET `/api/auth/landing/{role}` thành công thì replace tới workspace thực. Đây là thay đổi điều hướng frontend có chủ đích; không đổi API auth. Không redirect theo role tự khai trong URL; backend vẫn quyết định quyền. Không thêm mục Tổng quan nhân tạo, nút quay về khu vực tài khoản, các card link hoặc sidebar thứ hai. Trường hợp manager: `/bao-cao` là trang chính, không dashboard song song.

## Menu duy nhất cho từng vai trò

| Vai trò | Điểm đến | Menu theo đúng thứ tự hiển thị |
|---|---|---|
| Guest (không phải role) | /danh-muc khi chọn mua sắm | Header: Danh mục, tìm kiếm, Đăng nhập, Đăng ký. Cổng nội bộ link dưới form đăng nhập. Không giỏ hàng hoạt động. |
| CUSTOMER | /danh-muc | Header: Mua sắm → /danh-muc; Kiểm tra ưu đãi → /uu-dai; Giỏ hàng → /gio-hang; Tài khoản. Account sidebar: Đơn hàng → /don-hang; Điểm & lịch sử mua → /diem; Hồ sơ & địa chỉ → /hoi-vien; Hỗ trợ → /ho-tro. |
| CASHIER | /ban-tai-quay | Bán tại quầy; Tra cứu hội viên → /tra-cuu-hoi-vien; Kiểm tra ưu đãi → /uu-dai; Danh mục sản phẩm → /danh-muc (đọc). Tab trong POS: Bán hàng, Lần thu & đối soát, Hóa đơn. |
| INVENTORY_STAFF | /ton-kho | Kho hàng → /ton-kho. Hai tab Sản phẩm & tồn kho, Danh mục. Không thêm menu nhập hàng nhà cung cấp hoặc báo cáo kho. |
| DELIVERY_STAFF | /giao-hang | Công việc giao hàng → /giao-hang. Ba tab Đang phụ trách, Chờ nhận, Lịch sử. Không tạo menu riêng trùng tab. |
| SUPPORT_STAFF | /ho-tro | Hộp thư hỗ trợ → /ho-tro; Tra cứu hội viên → /tra-cuu-hoi-vien; Phản hồi khách hàng → /phan-hoi. |
| SUPPORT_MANAGER | /bao-cao | Báo cáo hoạt động → /bao-cao; nhóm Quản trị: Hội viên → /tra-cuu-hoi-vien, Nhân viên → /nhan-vien, Khuyến mãi → /khuyen-mai; nhóm Dịch vụ khách hàng: Giám sát hỗ trợ → /ho-tro, Phản hồi → /phan-hoi. |

- Sidebar của nhân viên hiện đủ menu được cấp quyền từ đầu và giữ nguyên xuyên suốt route, kể cả shared route. Menu dùng registry đơn giản theo role xác thực; không tự infer role từ URL hoặc tên component. Public catalog mở trong staff shell đọc nếu vào từ thu ngân; guest/customer dùng storefront.
- Sidebar chỉ cấp 1, tiêu đề nhóm không click; tabs chỉ nằm trong nội dung, không lặp thành sidebar. Active state theo route và variant; `/don-hang/:id` active Đơn hàng, `/danh-gia/tai-quay/:id` active Điểm & lịch sử, `/danh-muc/:id` active Mua sắm (hoặc Danh mục của thu ngân).
- Header 56–60px: một tiêu đề trang hoặc breadcrumb khi vào chi tiết; menu tài khoản góc phải hiển thị tên và role, đổi mật khẩu và đăng xuất. Không lặp tên nhân viên ở nội dung. Tên role kỹ thuật không hiện ra cho người dùng.
- Customer storefront không dùng sidebar admin. Account area dùng nav riêng; cart/checkout và catalog dùng cùng header.
- Logo về điểm đến thực; menu tài khoản mở từ mọi màn hình. Modal đổi mật khẩu gồm currentPassword/newPassword; password không lưu vào persistent draft. Logout đúng portal; 401 dọn dữ liệu. Không tự sign-in role khác.
- Khi mở modal/drawer, giữ route; bấm đóng trả focus đúng dòng. Tab lọc local có thể lưu trong query UI, không gửi query chưa được API hỗ trợ. Không thêm route nghiệp vụ, URL direct cũ vẫn hoạt động đúng role.

## Luồng xuyên phân hệ cần giữ
Guest → danh mục → đăng nhập hội viên → mua sắm → giỏ → đơn chi tiết → thanh toán nếu PREPAID → theo dõi/đánh giá. Kho sửa dữ liệu → catalog đọc lại. Online/COD đủ điều kiện → queue giao → claim → start → complete/fail → khách thấy lịch sử. Thu ngân bán → attempt → kết quả/hóa đơn → khách xem lịch sử mua/đánh giá. Khách tạo ticket → server phân công → CSKH xử lý → khách xác nhận đóng hoặc mở lại → review. Quản lý theo dõi báo cáo/tra cứu/chuyển giao theo quyền, không tham gia thao tác bán/giao/kho/gửi tin.
