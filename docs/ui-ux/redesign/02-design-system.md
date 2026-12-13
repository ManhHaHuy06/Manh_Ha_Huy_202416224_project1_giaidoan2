# 02 — Design System (nhẹ, dùng Ant Design hiện có)

## 1. Tokens

Dùng `ConfigProvider` trong `apps/web/src/main.tsx` và CSS custom properties trong styles.css hoặc file theme nhỏ. Không tạo framework UI nội bộ. Font Segoe UI/system-ui hỗ trợ tiếng Việt trên Windows; chỉ dùng font web bổ sung nếu có sẵn tài nguyên hợp lệ, không phụ thuộc tải font ngoài. Bảng dưới là quyết định thiết kế mới, không phải yêu cầu nghiệp vụ.

| Token | Giá trị | Mục đích |
|---|---|---|
| primary | #166534 | CTA, active navigation |
| primaryHover | #14532D | hover |
| brandDark | #153C2E | logo/nhấn thương hiệu |
| primarySoft | #EAF5EC | vùng chọn, subtle background |
| canvas | #F5F7F5 | nền workspace |
| surface | #FFFFFF | card, form, table |
| text | #182820 | nội dung |
| textSecondary | #52635A | phụ đề/metadata |
| border | #DCE5DE | border nhẹ |
| success | #166534 / #EAF5EC | trạng thái thành công |
| warning | #92400E / #FFF4D9 | cảnh báo, chờ đối soát |
| error | #B42318 / #FEECEB | lỗi, hủy, khóa |
| info | #1D4ED8 / #EAF1FF | thông tin, đang xử lý |
| neutral | #475569 / #EEF2F5 | chờ, trung tính |
| focus | #2563EB | viền focus 2px có offset 2px |
| radius | 8px control, 12px card, 16px hero | không bo mọi thứ thành pill |
| spacing | 4, 8, 12, 16, 24, 32, 48 | grid nhịp 4/8 |
| shadow | 0 2px 10px rgba(21,60,46,.06) | chỉ card cần phân tách, drawer/dropdown |

Typography: H1 28/36 desktop, 24/32 mobile; H2 20/28; H3 16/24; body 14–16/22–24; metadata 12–13/18 (không đặt nội dung quan trọng nhỏ hơn 14); giá/KPI 24–32 tabular-nums. Tránh in hoa toàn bộ và chữ đậm quá nhiều. Tiền VND format vi-VN, tỷ lệ có %, đơn vị rõ. Không dùng mã kỹ thuật enum làm label chính; map enum theo nguồn và có fallback không che lỗi.

## 2. Layout — Desktop-first cho mọi vai trò

| Loại | Desktop ≥1280 (chính) | Tablet / cửa sổ hẹp 768–1279 (fallback) | Mobile <768 (fallback) |
|---|---|---|---|
| Storefront | header 72 + nav danh mục; content max 1360, padding 32; grid 12 cột | padding 24, 2–3 cột sản phẩm | padding 16–20, grid 1–2 cột, header co gọn |
| Tài khoản khách | sidebar 224 + content fluid | sidebar thu gọn | drawer hoặc menu tài khoản |
| Admin/kho/CSKH | sidebar 224–240, topbar 64, main min-width:0, padding 24–32 | sidebar collapse 64 hoặc drawer | drawer, main padding 16 |
| POS | topbar 56, full workspace 58/42, tổng cố định trong pane | 2 pane nếu đủ, nếu không tabs | tabs/stack; tổng và CTA không che nội dung |
| Helpdesk | list 300 + conversation minmax(0,1fr) + detail 280; chiều cao khả dụng | list+detail chính, metadata drawer | list/detail tuần tự, back, composer trong vùng |
| Delivery | staff sidebar 224px, bảng theo 3 tab, drawer 480–560px; full workspace | sidebar thu gọn, bảng cuộn cục bộ, drawer | tabs + danh sách thu gọn, drawer toàn chiều rộng |
| Auth | form max 420–440, khối thương hiệu 45% | 2 cột khi đủ | form 1 cột |

CSS: dùng `min-width:0`, grid `minmax(0,1fr)`, không đặt width cứng vượt viewport. Table wide chỉ cuộn trong wrapper có nhãn, không cuộn ngang toàn body. Sticky header/CTA không che dialog/focus; safe area mobile. Shell duy nhất mỗi route (không header lồng header). Tránh padding dọc 7vw hiện tại làm trống trang. Không bắt tất cả trang rộng 1000px.

## 3. Component contract

| Component nhẹ | Hành vi |
|---|---|
| StorefrontShell / StaffShell / PosShell / DeliveryShell | Header, brand, menu đúng role, breadcrumbs, account menu; dùng shared primitives; không tạo auth store thứ hai |
| PageHeader | H1 + mô tả 1 câu + primary action; secondary actions trong toolbar |
| StatusTag | Text tiếng Việt + tone, không chỉ màu; đơn/thu/giao/ticket riêng |
| DataTable | Header rõ, align số phải, row key từ server, action theo trạng thái/role, pagination nếu phù hợp dữ liệu, empty riêng |
| ProductCard | Tên, đơn vị, giá, khả dụng, CTA đúng role; placeholder category/icon, không ảnh sai sản phẩm |
| FormSection / DrawerForm | Label ngoài input, required/optional, help text, error cạnh trường, form submit pending, cancel giữ/confirm draft khi cần |
| ConfirmDialog | Nêu hành động, đối tượng, hệ quả; hủy an toàn; destructive primary đỏ; không thay API payload |
| EmptyState / ErrorState | Empty ≠ loading ≠ permission; CTA có thực; lỗi inline có retry đọc, không auto retry ghi |
| MoneySummary | Tạm tính, giảm, điểm quy tiền, phí, tổng dự kiến; kết quả server sau submit |
| ReviewPanel | Sao có accessible radio, deadline, nhận xét, trạng thái đã gửi/không đủ điều kiện |
| MetricCard / MetricTable | Label, số, đơn vị, null N/A, kỳ/snapshot, không sparkline giả |
| TicketInbox | List selectable, conversation, metadata/history; text wrapping, không HTML injection |

Dùng Ant Design Button/Input/Form/Table/Drawer/Modal/Tabs/Tag/Alert/Empty/Spin, icon từ dependency hiện có (nếu không có thì text/icon SVG đơn giản). Tránh dựng lại table/form/dialog engine. Không đưa nút “...” nếu action thường xuyên có thể hiện rõ. Không thêm menu chức năng không tồn tại. Không thêm graph package chỉ để vẽ 2–4 thanh; CSS bar + số đọc được đủ.

## 4. Trạng thái giao diện và accessibility

- Loading lần đầu skeleton/spinner + aria-busy; không hiển thị số 0 giả. Khi refresh giữ dữ liệu cũ chỉ nếu cùng đối tượng/kỳ và báo cập nhật. Không đổi nhãn kỳ mới cho dữ liệu cũ.
- Lỗi 400 cạnh trường nếu mapping chắc chắn, fallback Alert message; 401 về đúng portal, 403 màn hình từ chối, 404 không tìm thấy/ngoài phạm vi, 409 refresh điều kiện, 429 lỗi đăng nhập chung; lỗi mạng retry GET. Không log thông tin nhạy cảm. Ghi đang pending disable cùng hành động; không disable toàn bộ navigation vô cớ.
- Thành công chỉ sau response có thật; worker pending phải chờ server xác nhận. Không toast “đã hoàn tiền/đã giao” trước kết quả.
- Hit target 44×44 mobile; desktop control thường 36–40px. Focus rõ, tab order theo DOM, dialog trap/restore focus, Escape đóng modal không gửi, label input/select, aria-live cho kết quả, icon-only có tên, heading H1 duy nhất. Không color-only; WCAG AA mục tiêu 4.5:1 chữ thường, 3:1 chữ lớn và ranh giới/focus cần đo thực tế. Không tự tuyên bố đạt WCAG khi chưa audit.
- Ảnh/minh họa trang trí alt rỗng; placeholder sản phẩm không khẳng định hình thực tế. Không dùng ảnh web/stock chưa có quyền.
- Tiếng Việt nhất quán: “Hội viên”, “Khách vãng lai”, “Điểm khả dụng”, “Tồn ghi sổ”, “Đang giữ”, “Chờ đối soát”, “Chờ khách phản hồi”. Giữ distinction tiền/điểm/tồn/thu.

## 5. Ergonomics desktop

| Thành phần | Quy chuẩn triển khai |
|---|---|
| Shell | Sidebar 224–240px; ở 1280px có thể co 64px theo nhu cầu, topbar 56–64px; content fluid, padding 20–24px. Không ép desktop thành layout điện thoại. |
| Bảng | Dòng 44–52px, header 40–44px, text 14px, tiền/số căn phải, ưu tiên cột định danh và trạng thái; wrap địa chỉ/tên, không cắt mất nội dung quan trọng. Header sticky nếu vùng cuộn dài. |
| Toolbar | Tìm/lọc trên cùng, số kết quả chỉ tính từ nguồn thật; CTA chính bên phải, filter local ghi phạm vi. Không tạo bộ lọc không hoạt động. |
| Drawer | 480–560px cho chi tiết thông thường, 600–720px khi form nhiều trường; header và footer rõ, nội dung cuộn riêng. Khôi phục focus về dòng đã chọn; không đóng khi gửi pending. |
| POS | 58/42, pane giỏ tối thiểu đủ đọc tổng và thao tác; ở 1280px ưu tiên co sidebar/giảm số cột sản phẩm thay vì dồn thành trang cuộn dài. |
| Helpdesk | List 260–300px, hội thoại fluid, metadata 260–280px; ở laptop hẹp thu metadata vào drawer nếu cần, giữ list + chat đồng thời. |
| Báo cáo | 3–4 KPI mỗi hàng ở desktop nếu đủ chỗ, 2 ở cửa sổ hẹp; không kéo card toàn chiều rộng cho một số đơn lẻ; bảng và biểu đồ chỉ dùng dữ liệu thật. |
| Tương tác | Tab order theo luồng nghiệp vụ, focus rõ, Enter submit chỉ form đang mở, Escape đóng dialog an toàn; nút có nhãn rõ, không phụ thuộc hover. |

Ở 1366×768, kiểm tra vùng làm việc nhìn thấy ngay tiêu đề, điều hướng, dữ liệu đầu tiên và thao tác chính; phần dài cuộn cục bộ hợp lý. Không giảm font xuống mức khó đọc để ép nội dung vừa một viewport.
