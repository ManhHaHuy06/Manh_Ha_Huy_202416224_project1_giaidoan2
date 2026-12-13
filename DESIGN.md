# DESIGN.md — Supermarket CRM

- **Phiên bản** — 3.0 · Desktop-first / Task-oriented
- **Phạm vi** — giao diện web F01–F10, sáu vai trò và khách chưa đăng nhập.
- **Trạng thái** — chuẩn thiết kế chính thức do chủ dự án xác nhận. Nghiệm thu giao diện được ghi nhận riêng theo Desktop V3.

## 1. Mục đích và thứ tự áp dụng

Giao diện phải phục vụ công việc thực tế: dễ tìm chức năng, dễ đọc dữ liệu, dễ thực hiện thao tác đúng, dễ nhận biết kết quả. Ưu tiên bố cục quen thuộc, chuyên nghiệp, đơn giản; không sáng tạo thêm nghiệp vụ để làm đẹp màn hình.

- Tuân thủ Constitution và AGENTS.md đang có hiệu lực, Business Baseline V1.1, Clarify đã duyệt, quyền hạn và contract thực tế. Nếu mâu thuẫn giữa nguồn, ghi nhận và xử lý theo quản trị; không tự thay nghiệp vụ.
- File này là chuẩn UI chung, không thay thế đặc tả chi tiết tại `docs/ui-ux/redesign-v3/`. Tài liệu V3 quyết định vị trí chức năng, menu, layout, action, API, payload và điều kiện hiển thị cụ thể. V1/V2 không còn là chuẩn bố cục.
- Trước khi sửa màn hình, đọc `01-navigation-and-shell.md`, `02-desktop-layouts.md`, file tương ứng trong `screens/`, các dòng liên quan trong `traceability/action-layout-api.csv`, nguồn handoff và mã hiện hành. Dùng `04-reporting.md` cho báo cáo, `05-integration-and-states.md` cho tích hợp, `06-verification.md` và `07-execution-plan.md` cho kiểm thử và trình tự.
- Sử dụng skill `supermarket-ui-ux` và `supermarket-visual-qa` theo [AGENTS.md](AGENTS.md). Skill frontend chung hỗ trợ thực thi trong phạm vi thiết kế V3. Giữ quy trình Spec Kit và báo rõ nếu phiên hiện tại thiếu công cụ kiểm chứng.

## 2. Nguyên tắc sản phẩm

1. Desktop-first cho mọi vai trò, bao gồm giao hàng; responsive chỉ là phương án bổ sung.
2. Task-oriented: đưa người dùng đến công việc chính ngay sau xác thực; không tạo trang hub chỉ có đường dẫn.
3. Một vị trí chính cho mỗi chức năng; menu, tab, thao tác trên dòng và dialog có trách nhiệm khác nhau.
4. Dùng thành phần web cơ bản: sidebar, header, bảng, thanh công cụ, tabs, form, drawer, modal. Dùng React, Vite, Ant Design hiện tại; CSS grid/flex và theme tokens vừa đủ.
5. Mỗi màn hình có một hành động chính rõ ràng; thao tác phụ nằm cạnh đối tượng liên quan. Không giảm số bước bằng cách bỏ validation, xác nhận hoặc quyền hạn.
6. Không tạo dữ liệu giả, KPI giả, nút giả hoặc thông tin ngoài API. Không thay backend, schema, API contract, RBAC, session, CSRF, worker hoặc công thức nghiệp vụ vì mục đích UI.

## 3. Kiến trúc điều hướng

| Người dùng | Điểm đến mặc định | Điều hướng cấp cao theo đúng thứ tự |
|---|---|---|
| Guest (không phải role) | /danh-muc khi mua sắm | Danh mục, tìm kiếm, Đăng nhập, Đăng ký; không giỏ hoạt động |
| CUSTOMER | /danh-muc | Header: Mua sắm, Kiểm tra ưu đãi, Giỏ hàng, Tài khoản; khu tài khoản: Đơn hàng, Điểm & lịch sử mua, Hồ sơ & địa chỉ, Hỗ trợ |
| CASHIER | /ban-tai-quay | Bán tại quầy, Tra cứu hội viên, Kiểm tra ưu đãi, Danh mục sản phẩm (đọc) |
| INVENTORY_STAFF | /ton-kho | Kho hàng |
| DELIVERY_STAFF | /giao-hang | Công việc giao hàng |
| SUPPORT_STAFF | /ho-tro | Hộp thư hỗ trợ, Tra cứu hội viên, Phản hồi khách hàng |
| SUPPORT_MANAGER | /bao-cao | Báo cáo hoạt động; Quản trị: Hội viên, Nhân viên, Khuyến mãi; Dịch vụ khách hàng: Giám sát hỗ trợ, Phản hồi |

- Giữ route `/khu-vuc/:role` để tương thích; chỉ replace tới workspace sau GET `/api/auth/landing/{role}` thành công và xác minh quyền. Không dựa vào role tự khai trong URL.
- Một registry menu theo role xác thực, dùng xuyên suốt route, bao gồm shared routes. Không thay đổi menu khi chuyển trang. Active state theo route và biến thể quyền.
- Sidebar một cấp; tiêu đề nhóm không click; không lặp tab thành menu. Logo về workspace chính. Tài khoản, đổi mật khẩu, đăng xuất trong menu tài khoản; không rải nút trong nội dung.
- Không dùng admin shell cho storefront. Catalog của thu ngân ở chế độ đọc trong staff shell. Account area của khách hàng có nav riêng và vẫn giữ header mua sắm.

## 4. Visual language

Phong cách Fresh Retail & Professional Desktop Workspace: nền sáng, bề mặt phẳng, xanh lá tiết chế, mật độ thông tin vừa đủ.

| Token | Giá trị | Sử dụng |
|---|---|---|
| Primary | #166534 | CTA chính, liên kết nghiệp vụ, active text |
| Selected | #EAF5EC | Menu/dòng đang chọn |
| Background | #F5F7F5 | Nền ứng dụng |
| Surface | #FFFFFF | Sidebar, bảng, form, drawer |
| Text | #182820 | Văn bản chính |
| Muted | #52645B | Metadata, chú thích |
| Border | #DCE5DE | Phân vùng, đường kẻ |
| Warning | #92400E | Cảnh báo có nhãn |
| Error | #B42318 | Lỗi, hành động nguy hiểm |

Sidebar trắng là lựa chọn chính thức V3; không trộn sidebar xanh đậm từ V2. Không dùng màu làm tín hiệu duy nhất. Trạng thái có nhãn tiếng Việt. Không dùng gradient, glassmorphism, shadow nhiều tầng hoặc animation trang trí.

### Typography và spacing
- Segoe UI, system sans hỗ trợ tiếng Việt. Body/label 14px, phụ tối thiểu 13px; H1 24–26px, heading 18px, KPI 26–30px. Văn bản nghiệp vụ có thể 16px khi cần đọc dài.
- Spacing 8/12/16/24px; radius 6–8px. Dùng border nhẹ; không bọc nhiều lớp card.
- Số tiền, số lượng và chỉ số căn phải; dùng tabular numerals nếu hỗ trợ. Tiền VND, thời gian, đơn vị và định dạng theo đặc tả nguồn. Không dùng enum kỹ thuật thay nhãn nghiệp vụ.
- Một bộ icon nhất quán từ thư viện hiện có; icon không thay thế label của thao tác quan trọng. Icon-only phải có accessible name.

## 5. Kích thước và vùng cuộn desktop

| Thành phần | Quy chuẩn |
|---|---|
| Viewport chính | 1440×900 |
| Nghiệm thu | 1366×768, 1280×800; mở rộng 1920×1080 |
| Sidebar | 216px, collapse 64px chủ động |
| Topbar | 60px (56–60px theo shell) |
| Workspace padding | 24px; 16px ở 1280 |
| Storefront | max-width 1440px |
| Form auth | 420px |
| Form đơn | 560–640px |
| Table header / row | 40px / 44–52px |
| Drawer | 520–560px |
| Modal xác nhận | 440–520px |

- Bảng và workspace dùng chiều rộng khả dụng; không giới hạn 800px như trang đọc văn bản. Không để body tràn ngang; bảng rộng có vùng cuộn cục bộ.
- Trang bảng/form thông thường cuộn theo nội dung; Helpdesk/POS dùng chiều cao viewport và pane cuộn độc lập. Dùng `min-width:0`, `min-height:0` cho grid/flex children; không để footer che dữ liệu hoặc nút.
- Ở 1280px, chuyển panel chi tiết Helpdesk sang drawer khi thiếu chỗ. Không ép hội thoại hoặc bảng thành cột quá hẹp. Tablet/mobile fallback không thay thế thiết kế desktop.

## 6. Mẫu bố cục bắt buộc theo công việc

| Mẫu | Cấu trúc | Áp dụng |
|---|---|---|
| L01 | Sidebar + topbar + H1 + toolbar/tabs + bảng + thao tác dòng | Kho, giao hàng, tra cứu, nhân viên, khuyến mãi, phản hồi, lịch sử POS |
| L02 | Header mua sắm + danh mục/lưới hàng hoặc account nav + nội dung | Public, CUSTOMER; catalog CASHIER dùng staff shell đọc |
| L03 | 64% nội dung hàng/địa chỉ/ưu đãi/điểm/thanh toán + 36% tổng | Giỏ, checkout, chi tiết đơn |
| L04 | 56% tìm/chọn sản phẩm + 44% giao dịch, tổng và CTA dưới | POS |
| L05 | List 280–300px + hội thoại flex + chi tiết khoảng 280px | Helpdesk (biến thể theo role) |
| L06 | Bộ lọc kỳ/kênh + metadata + 5 tab + KPI/bảng/biểu đồ có nguồn | Báo cáo quản lý |
| L07 | Brand/form auth hoặc modal nghiệp vụ có đối tượng, điều kiện, input, footer | Login, register, xác nhận, review |

Xem wireframe chi tiết tại `02-desktop-layouts.md`. Không thay các bố cục bằng những card hub hoặc form kéo dài tùy ý.

## 7. Quy tắc theo vai trò và luồng hiển thị

### Khách hàng — storefront
- Catalog: tìm kiếm, lọc danh mục, lưới thẻ khoảng 4 cột khi đủ rộng; tên/giá/khả dụng/CTA theo dữ liệu thực. Placeholder trung tính nếu không có ảnh, không dùng ảnh sai sản phẩm.
- Giỏ/checkout cùng route: bảng hàng, địa chỉ, ưu đãi, điểm, phương thức; summary dự kiến và tổng chính thức có nhãn riêng. COD và trả trước mô phỏng đi đến chi tiết đơn theo kết quả server.
- Đơn hàng: bảng lịch sử, chi tiết, trạng thái, timeline, giao dịch, hủy/thanh toán/đánh giá chỉ khi đủ điều kiện. Điểm và lịch sử mua, hồ sơ/địa chỉ, hỗ trợ có vị trí riêng. Review trong ngữ cảnh đơn hoặc ticket; không thêm sửa review.

### Thu ngân — POS
- Tabs: Bán hàng / Lần thu & đối soát / Hóa đơn. Tab bán dùng L04, tìm tên/SKU/mã vạch theo khả năng hiện có.
- Pane phải: hàng, qty/xóa, hội viên hoặc vãng lai, ưu đãi, điểm và consent, phương thức, tổng dự kiến, CTA bắt đầu thanh toán. Sau attempt, mở drawer snapshot/lần thu; không đặt thêm form ở cuối trang.
- Giữ draft phù hợp khi đổi tab; không double-charge, không reset requestId/attempt tùy ý. D11, đối soát, khoản thu muộn/thu dư và hóa đơn theo đặc tả `screens/04-cashier.md`.

### Kho — bảng nghiệp vụ
- Tabs Sản phẩm & tồn kho / Danh mục. Toolbar tìm/lọc/CTA đúng nguồn; phân biệt tồn ghi sổ, tồn giữ, tồn khả dụng. Tồn thấp là cảnh báo, không đồng nhất trạng thái bán.
- Thao tác sửa, ghi biến động, lịch sử gắn với dòng. Form drawer; lịch sử tồn và giá tách riêng. Không thêm chức năng nhà cung cấp/nhập hàng ngoài baseline.

### Giao hàng — desktop
- Tabs Đang phụ trách / Chờ nhận / Lịch sử. Mỗi tab có cột đúng kiểu dữ liệu, không dùng chung bảng một cách máy móc.
- Chờ nhận chỉ dữ liệu queue được phép; không tên, điện thoại, địa chỉ chi tiết trước claim. Đang phụ trách hiển thị thông tin được phép, trạng thái/lần giao/COD và thao tác đúng điều kiện. Lịch sử chỉ dữ liệu kết quả hiện có.
- Claim, start, return, complete, fail theo server. Không hiển thị thông tin hàng hóa hoặc bản đồ nếu contract không có. Không thêm KPI toàn hệ thống.

### CSKH — Helpdesk
- Sidebar luôn có Hộp thư hỗ trợ, Tra cứu hội viên, Phản hồi khách hàng. Nhận việc nằm toolbar. Không có liên kết quay về hub hoặc tra cứu phản hồi rời rạc phía trên inbox.
- L05 full height; list row 64–76px chọn trực tiếp bằng chuột/bàn phím, filter và nhóm chưa đóng/tất cả/đã đóng theo nguồn. Không nút Xem yêu cầu riêng trên từng card.
- Hội thoại chiếm phần lớn diện tích, mục đang chọn rõ, header mã/chủ đề/trạng thái, tin nhắn cuộn độc lập, composer cố định nếu được phép. Chưa chọn thì empty state hữu ích trong pane đủ cao, không giả tin nhắn.
- Chi tiết/kết quả/lịch sử ở pane phải; 1280 chuyển drawer nếu cần. Khách hàng dùng hai pane + drawer, quản lý giám sát không composer. Không cấp quyền đóng ticket thay khách hàng hoặc tự chuyển giao trái quyền.

### Quản lý — phân tích và quản trị
- Trang đích /bao-cao. Không dashboard song song chỉ để điều hướng. Quản lý hội viên, nhân viên, khuyến mãi, giám sát hỗ trợ, phản hồi theo menu V3 và ma trận quyền.
- Bảng L01, drawer thêm/sửa, modal khóa/mở khóa có lý do khi nghiệp vụ yêu cầu. Không cấp thao tác kho, bán hàng, giao hàng hoặc gửi tin hỗ trợ cho quản lý ngoài baseline.
- Báo cáo dùng L06 và bố trí M01–M28 tại mục 10.

## 8. Thành phần và tương tác chuẩn

### Bảng, tìm kiếm, bộ lọc
- Toolbar sau H1: tìm kiếm, bộ lọc được hỗ trợ, CTA. Không thêm search/filter/sort server nếu API không hỗ trợ; xử lý local chỉ trên tập dữ liệu phù hợp, không giả tổng số bản ghi.
- Header rõ, row 44–52px, mã có thể rút gọn nhưng xem/copy đầy đủ khi cần. Một hành động chính trên dòng; menu phụ cho hành động còn lại. Hành động nguy hiểm có tên rõ.
- Giữ filter, trang, lựa chọn khi đóng drawer; sau mutation refresh đúng query. Không để chọn một dòng nhưng thực hiện hành động trên bản ghi khác.

### Form, drawer, modal
- Label phía trên, nhóm trường theo nghiệp vụ, trường bắt buộc/tùy chọn đúng DTO; không dùng placeholder làm label duy nhất. Lỗi gần trường, lỗi chung gần form. Không tự tạo giá trị mặc định nghiệp vụ.
- Form thêm/sửa mở từ CTA hoặc dòng liên quan; footer Lưu/Hủy. Drawer một cấp; không lồng dialog không cần thiết. Xác nhận hành động phá hủy theo đúng quy tắc nguồn.
- Focus trap/restore, Escape không submit, cảnh báo khi mất draft có ý nghĩa. Password không lưu draft bền vững. Không tự lưu session/token/CSRF vào localStorage.

### Trạng thái và phản hồi
| Trạng thái | Cách hiển thị |
|---|---|
| Loading | Skeleton/spinner trong vùng cần tải, giữ kích thước bố cục |
| Empty | Giải thích chưa có dữ liệu hoặc không khớp lọc; CTA phù hợp quyền nếu có |
| Error | Lỗi dễ hiểu, không biến thành empty; retry nếu an toàn |
| Pending mutation | Disable gửi lặp, giữ dữ liệu, trạng thái đang xử lý |
| Success | Thông báo và cập nhật dữ liệu server, giữ ngữ cảnh |
| Conflict/forbidden | Hiển thị lỗi, refresh dữ liệu/điều kiện quyền; không lách guard |
| Read-only | Dữ liệu đọc được, hành động không hợp lệ không xuất hiện hoặc disabled có lý do |

Không suy diễn trạng thái thành công từ HTTP request đã gửi; lấy kết quả response và GET xác minh khi phù hợp. Không tự retry mutation có nguy cơ trùng hiệu ứng nghiệp vụ.

## 9. Tích hợp và bảo mật

Trước mỗi screen lập/đối chiếu chuỗi: Screen ID + role → action/vị trí → điều kiện → endpoint/method/payload → response/lỗi → invalidation/refresh → test. Dùng `screens/` và `traceability/action-layout-api.csv`, đối chiếu DTO/handler thực tế. Không dùng file này để suy đoán endpoint.

- 81 endpoint phải được phân loại theo `api-disposition.csv`; endpoint kỹ thuật không cần nút. Bảo toàn 54 FR, 160 dòng truy vết, 226 khai báo tương tác nguồn, 27 screen ID / 37 tổ hợp và 34 kịch bản baseline; số liệu là danh mục, không phải PASS.
- Backend quyết định RBAC, owner, state, transaction, số tiền, điểm, tồn, ưu đãi. UI chỉ hỗ trợ điều hướng và ngăn thao tác không hợp lệ. Giữ session, CSRF, idempotency, worker và cơ chế thu hồi phiên.
- Không hiển thị PII ngoài quyền; dữ liệu khách hàng thật, credentials, cookie và token không xuất hiện trong screenshot/log/commit. Giữ dữ liệu demo hợp lệ.
- Nếu thiếu field/contract hoặc khác biệt với đặc tả, ghi gap; không tạo giả response hoặc thay backend để vừa layout.

## 10. Báo cáo và trực quan hóa

Bộ lọc Từ ngày / Đến hết ngày / Kênh / Xem báo cáo; hiện kỳ đã áp dụng, thời điểm xem và cảnh báo thiếu dữ liệu. Đổi tab giữ snapshot và filter, không tự tải lại.

| Tab | KPI chính | Nội dung dưới |
|---|---|---|
| Hội viên | M01, M02, M03, M05 | M04, M10, cảnh báo thiếu ngày |
| Bán hàng & giao hàng | M06, M07, M08, M11 | M09 hai thanh; M12–M15, M27 |
| Đánh giá | Không KPI lặp | M16–M18 tách đơn/ticket; M19, M26 |
| Hỗ trợ | M20–M23 | M28 theo 4 trạng thái tồn đọng |
| Điểm | M24.earned, M24.spent, M25 | Chú thích trong kỳ và tại thời điểm xem |

Công thức, đơn vị, null/N/A, phạm vi bộ lọc và quy tắc lịch sử đọc từ `04-reporting.md`. Không đổi M01/M02 thiếu ngày, M05 ngưỡng 90 ngày, M24 tách cộng/dùng, M25 snapshot. M06 không gồm phí giao, M27 riêng. Không giả series thời gian, không biến tỷ lệ null thành 0, không dùng pie chart khi mẫu số không hợp lệ. Biểu đồ có nhãn, số, đơn vị, nguồn và bảng/giá trị tương đương. Giữ data-metric hoặc cập nhật selector mà không mất assertion.

## 11. Accessibility và tính dễ sử dụng

- Kiểm tra tab order, focus rõ, accessible name, label, trạng thái disabled, keyboard chọn dòng và đóng dialog. Không phụ thuộc vào hover để thực hiện thao tác thiết yếu.
- Kiểm tra contrast văn bản, icon và focus; mục tiêu bổ sung WCAG AA cho thành phần thông thường, không tuyên bố chứng nhận nếu chưa kiểm. Không dùng màu đơn độc để phân biệt trạng thái.
- Kiểm tên/địa chỉ dài, giá trị lớn, danh sách nhiều bản ghi, thông báo tiếng Việt. Không cắt mất dữ liệu thiết yếu; cho xem giá trị đầy đủ khi rút gọn.
- Không yêu cầu người dùng quay lại landing để chuyển tác vụ. Đo số bước trước/sau của luồng chính; ghi thực tế thay vì đặt số cải thiện giả.

## 12. Anti-patterns — không được chấp nhận

- Sidebar chỉ có Tổng quan rồi xuất hiện menu khác khi đổi route.
- Trang trung gian chứa vài card link và phần còn lại bỏ trống.
- Đổi mật khẩu/đăng xuất đặt giữa nội dung nghiệp vụ; lặp tên, tiêu đề, breadcrumb và link quay lại.
- Giao diện điện thoại phóng lớn trên desktop; bảng biến thành danh sách card dọc không có lý do.
- Helpdesk có pane hội thoại thấp, composer ngoài viewport, mỗi ticket một nút xem, body cuộn dài.
- POS tổng tiền hoặc CTA bị chôn dưới danh sách; form thu đặt cạnh form bán cũ.
- Form tạo/sửa dưới hàng trăm record; modal lồng nhau; nhiều lớp border/card/shadow.
- Biểu đồ/KPI không có dữ liệu nguồn, nút giả, dữ liệu mock thay backend.
- Thay đổi logic, quyền, API hoặc làm yếu test để đạt giao diện đẹp.
- Dùng screenshot mẫu hoặc build pass để tự tuyên bố giao diện được nghiệm thu.

## 13. Visual QA và Definition of Done

Sau mỗi nhóm màn hình: chạy app thực tế, thực hiện thao tác, kiểm console/network, chụp ảnh và quan sát ảnh. Không chỉ đọc DOM hoặc tạo screenshot mà không xem. So sánh cùng viewport trước/sau.

- 37 tổ hợp screen/role: 1440×900 và 1366×768; 1280×800 cho POS, Helpdesk, kho, giao hàng, báo cáo; 1920×1080 kiểm shell/tỷ lệ. Fallback mobile/tablet kiểm bổ sung.
- Kiểm đủ populated/empty/loading/error, selected, modal/drawer, pending và trạng thái nghiệp vụ quan trọng. Helpdesk/POS giữ thao tác chính trong viewport, không chồng lấn; bảng cuộn cục bộ nếu cần.
- Đối chiếu 54 FR/160 mapping, 81 endpoint, 226 interaction declarations, 27 ID/37 variants, 34 E2E, M01–M28. Ghi selector, test, network đã che thông tin nhạy cảm, response/GET xác minh và ảnh theo SHA. STATIC/PENDING/BLOCKED không phải PASS.
- Chạy build, lint, migration nếu áp dụng, Jest, Vitest, Playwright Chrome/Edge, CI; kiểm quyền trực tiếp, CSRF, state, hồi quy giao dịch. Không xóa assertion khi đổi selector. Không còn Critical/High đã biết chưa xử lý trước tích hợp.
- Tuân thủ `07-execution-plan.md`: Phase 0–2 trước; chủ dự án thực sự duyệt shell/Helpdesk rồi mới nhân rộng Phase 3–7. Gate cuối cũng cần chủ dự án nghiệm thu trực quan. Không tự merge main hoặc bắt đầu F11.
- Commit/push/checkpoint theo Constitution và AGENTS.md; ghi rõ giới hạn công cụ và kết quả chưa chạy. Không hứa tuyệt đối không lỗi.

## 14. Checklist thực thi trước khi viết code

- [ ] Đọc DESIGN.md và đặc tả màn hình V3 đúng role.
- [ ] Xác nhận vị trí menu, điểm đến, layout L01–L07 và vùng cuộn.
- [ ] Xác nhận đầy đủ chức năng, action, dữ liệu và API thực tế.
- [ ] Xác nhận trạng thái, điều kiện quyền, lỗi và dữ liệu cần refresh.
- [ ] Xác định test hiện có và ca cần bổ sung.
- [ ] Thực hiện trong phase được phép, giữ thay đổi hợp lệ hiện có.
- [ ] Chạy app, kiểm trực quan, hồi quy và cập nhật ledger sau triển khai.

**Quy tắc duy trì:** cập nhật DESIGN.md chỉ khi chuẩn thiết kế chung được thay đổi có chủ đích; đồng bộ đặc tả V3 liên quan, ghi lý do và không tạo bản sao chỉ dẫn mâu thuẫn. Skill phải tham chiếu file này thay vì sao chép toàn bộ nội dung vào SKILL.md.
