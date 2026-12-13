# 01 — Product Design Specification

## 1. Hướng thiết kế được lựa chọn: Fresh Retail / Operational Workspace

Một thương hiệu thống nhất, hai loại môi trường làm việc Desktop-first: storefront mua sắm thân thiện và workspace nghiệp vụ chuyên biệt cho nhân viên, bao gồm giao hàng. Không tạo sáu ứng dụng riêng; dùng một React SPA với các layout phù hợp vai trò. Màu xanh lá sâu, nền trắng ngà, typography rõ, bảng dữ liệu gọn, giao diện có chiều sâu nhờ tỷ lệ, khoảng cách và thứ bậc thay vì hiệu ứng trang trí. Tên hiển thị giữ “Supermarket CRM”, có thể dùng nhãn tiếng Việt “Siêu thị” trong header, không tự đặt thương hiệu mới.

Mục tiêu: người dùng nhìn một trang là biết mục tiêu trang, trạng thái hiện tại và hành động kế tiếp. Mỗi khu vực chỉ có một hành động chính; thao tác thứ cấp đặt cạnh dữ liệu hoặc trong menu rõ ràng. Không dồn tất cả hành động vào màn hình dài. Tất cả dữ liệu nghiệp vụ hiển thị phải từ backend hoặc tính toán trình bày minh bạch trên dữ liệu server đã trả.

## 2. Bản đồ trải nghiệm

| Nhóm | Công việc quan trọng | Thiết kế bắt buộc |
|---|---|---|
| Khách chưa đăng nhập | Xem danh mục, chi tiết, đăng ký/đăng nhập | Storefront công khai, không phải vai trò thứ bảy; CTA đúng quyền |
| CUSTOMER | Tìm và mua, checkout, xem đơn, điểm, hỗ trợ | Header thương mại, giỏ có tóm tắt, khu tài khoản riêng, theo dõi đơn và chat rõ ràng |
| CASHIER | Lập giao dịch nhanh, thu đúng, xử lý lần thu, hóa đơn | POS hai pane; tách bán / đối soát / hóa đơn; giữ draft khi chuyển tab |
| INVENTORY_STAFF | Tra cứu hàng, quản lý danh mục, giá, tồn, lịch sử | Bảng nghiệp vụ, bộ lọc, drawer; phân biệt 3 số tồn và cảnh báo |
| DELIVERY_STAFF | Nhận đúng đơn, bắt đầu, thu COD, ghi kết quả | Bảng công việc desktop, tab theo nhóm, drawer chi tiết và CTA theo trạng thái; bảo vệ dữ liệu hàng chờ |
| SUPPORT_STAFF | Đọc ticket, hội thoại, chờ/giải quyết, tra cứu | Inbox ba pane, trạng thái nhận việc, composer và lịch sử |
| SUPPORT_MANAGER | Quản lý tài khoản, chuyển giao, khuyến mãi, đọc phản hồi và báo cáo | Sidebar nhóm nhiệm vụ, bảng quản trị, dashboard số liệu tổng hợp; không thao tác vận hành trực tiếp |

## 3. Căn cứ từ hồ sơ hiện tại và phương án xử lý

| Phát hiện nguồn | Quyết định redesign | Bằng chứng cần có sau cải tiến |
|---|---|---|
| UI-01 POS: lịch sử và bán cùng cuộn dọc | 3 tab; split view và drawer chi tiết lần thu | POS có dữ liệu nhiều, D11, hóa đơn, desktop 1280–1920px; thao tác không mất draft |
| UI-02 landing quản lý: link phẳng, logout lẫn nghiệp vụ | Sidebar + account menu thống nhất | Điều hướng từ mọi trang, logout ở menu riêng |
| UI-03 landing trùng tên chức năng | Tên “Tổng quan” và “Bán tại quầy/Công việc”, CTA rõ | Không lặp tiêu đề làm mất định hướng |
| UI-04 báo cáo dài | KPI tổng quan và 5 nhóm; đồ thị chỉ M09/M28 nếu có | 28 chỉ số đủ, null/0 đúng, snapshot đúng |
| UI-05 kho: mọi nhóm cuộn chung | Tabs Danh mục/Sản phẩm & tồn; drawer form & lịch sử | Không mất giá/biến động/3 số tồn |
| UI-06 phản hồi khó tìm | Menu Phản hồi trực tiếp cho đúng 2 role | Không mở thêm quyền |
| UI-07 login giống nhau | Hai portal cùng thương hiệu, label khác, links rõ | Sai cổng, khóa, lỗi chung, 429 |
| UI-08 poll support có độ trễ | Hiển thị đang tải/cập nhật, giữ draft/focus, server là nguồn xác nhận | Không giả đồng bộ tức thì; test đợi API lưu rồi UI cập nhật |

Nguồn: `handoff/13-current-ui-audit.md`, `14-screenshots`, `18-source-documents/apps/web/src/*`. Audit không chứng minh không còn lỗi Critical; đây là định hướng cải tiến từ bằng chứng khảo sát và quyết định thiết kế mới.

## 4. Ranh giới

- UI có thể thay layout, điều hướng, labels tiếng Việt, components, frontend filters trên tập dữ liệu đã được phép, tabs/drawers/modal, trạng thái hiển thị. Giữ 23 khai báo route/wildcard theo code; không bắt buộc tạo route mới. Mọi deep link cũ phải hoạt động.
- Không thay API/controller/service, DTO/schema, migrations, worker, transaction, session policy, RBAC, ownership, định nghĩa báo cáo, số tiền, điểm, tồn, quy tắc ưu đãi, trạng thái và quyết định Clarify. Không bổ sung chức năng ngoài baseline.
- Không thêm ảnh sản phẩm giả, giá gạch ngang giả, flash sale, badge “bán chạy”, tìm kiếm AI, mã QR, bản đồ, upload, thông báo, dashboard xu hướng, biểu đồ hay export không có dữ liệu/hợp đồng.
- Không bỏ chức năng kỹ thuật vì ảnh mẫu không có. Hành động hiếm (đối soát, thu đến muộn, trả đơn, hoàn tiền, khóa, mở lại ticket, lịch sử giá) phải có vị trí rõ và kiểm thử.
- Quyền UI chỉ hỗ trợ điều hướng; server là nguồn quyết định. Không coi disable/ẩn nút là cơ chế bảo mật. Không tự cấp quyền khi API trả 403/404.

## 5. Tiêu chí trải nghiệm có thể kiểm tra

1. Từ bất kỳ màn hình cùng role có lối đi tới các chức năng chính qua shell, không phải quay landing từng lần. Thao tác logout/đổi mật khẩu ở tài khoản, không trộn nghiệp vụ.
2. Mua sắm: tìm/lọc/thêm giỏ ở catalog; checkout thấy địa chỉ, khuyến mãi, điểm, phương thức và tổng trước submit. Không ép khách di chuyển giữa nhiều route chỉ để xem tổng.
3. POS: tìm hàng và cập nhật giỏ không chuyển route; lần thu đang mở có tổng, trạng thái, căn cứ và hành động; tra cứu hóa đơn không cuộn hết danh sách lần thu.
4. Kho: người dùng thấy tồn khả dụng và lý do cảnh báo cạnh hàng; điều chỉnh và lịch sử từ đúng row, không tìm form cuối trang.
5. Giao hàng: bảng công việc, hành động tiếp theo ngay tại dòng hoặc drawer; ở 1366×768 đọc rõ COD, địa chỉ, lý do và xác nhận; không lộ dữ liệu trước nhận.
6. Hỗ trợ: list + detail đồng thời ở desktop; chuyển ticket không làm mất dữ liệu sai đối tượng; nhân viên không cần cuộn qua danh sách lớn để nhắn tin. Quản lý đọc/chuyển giao nhưng không gửi.
7. Báo cáo: dễ so sánh trong một nhóm, luôn thấy kỳ đã áp dụng và ngữ nghĩa snapshot; N/A không biến thành số 0.
8. Tất cả màn hình có trạng thái loading/empty/error/success/permission phù hợp; không có dead end, control giả, số liệu giả hoặc overflow body. Chất lượng thẩm mỹ cuối phải do chủ dự án trực tiếp đánh giá.

## 6. Quy chuẩn Desktop-first bắt buộc cho cả sáu vai trò

- Thiết kế chuẩn 1440×900; tối ưu thực tế 1366×768 và 1280×800, mở rộng 1920×1080. Không mô phỏng khung điện thoại trong workspace. Tablet/mobile là fallback responsive, không quyết định bố cục chính.
- Tận dụng chiều ngang có chủ đích: bảng để so sánh bản ghi, form theo nhóm, split pane cho POS/Helpdesk, drawer cho chi tiết và thao tác có ngữ cảnh; tránh trang kéo dài, thẻ khổng lồ hoặc khoảng trắng dư.
- Điều hướng ổn định, trạng thái tab và bộ lọc được giữ khi quay lại trong phiên phù hợp; không làm mất draft hoặc đổi đối tượng thao tác. Tên hành động theo nghiệp vụ, một CTA chính mỗi vùng, các hành động hiếm đặt ở vị trí dễ tìm.
- Thiết kế thông minh nghĩa là hiển thị đúng việc cần làm tiếp theo từ trạng thái server, không thêm AI, dự báo, số liệu hoặc API mới. Không tăng số lần click chỉ để đẹp. Đánh giá luồng bằng bàn phím, số bước thao tác, khả năng phát hiện lỗi và thời gian tìm thông tin.
- Không dùng trường dữ liệu không có trong API để tạo bảng/KPI/filter. Nếu filter local chỉ áp dụng tập đã tải, ghi rõ phạm vi. Không dùng nút giả trong ứng dụng.
