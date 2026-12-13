# 02 — Hệ bố cục desktop và quy tắc hiển thị

Ưu tiên thiết kế 1440×900; nghiệm thu 1366×768 và 1280×800; mở rộng 1920×1080. Tablet/mobile chỉ fallback. Không mô phỏng màn hình điện thoại trên máy tính. Thiết kế cơ bản: header, sidebar, toolbar, bảng, form, dialog/drawer; không dùng gradient, landing quảng cáo, widget giả. Dùng React + Ant Design hiện có; CSS grid/flex, không thêm framework.

## Token và quy chuẩn
- Nền #F5F7F5; bề mặt #FFFFFF; text #182820; muted #52645B; border #DCE5DE; primary #166534; active background #EAF5EC. Sidebar trắng hoặc xanh đậm #153C2E theo một theme duy nhất; chọn **sidebar trắng** cho V3 để nhẹ và tăng không gian nội dung; active nền xanh nhạt, icon/label xanh đậm. Error #B42318; warning #92400E. Không dùng màu thay chữ trạng thái.
- Font Segoe UI / system sans, thân 14px (tối thiểu 13 cho phụ), label 14px, H1 24–26px, heading 18px, KPI 26–30px. Spacing 8/12/16/24; radius 6–8; border nhẹ, không shadow nhiều tầng.
- Sidebar 216px (có thể collapse 64px chủ động); topbar 60px; workspace padding 24px desktop, 16px ở 1280. Chiều rộng content 100% khả dụng, không max-width 800 cho bảng. Storefront max-width 1440, form auth 420, form đơn 560–640.
- Bảng: header 40px, row 44–52px, tiền và số căn phải, text trái, trạng thái tag, mã hiển thị rút gọn nhưng copy/xem full ID nếu có; row action 1 chính + menu phụ nếu nhiều. Không xếp mỗi record vào card. Search + filter + CTA trên toolbar cùng hàng. Phân trang local chỉ khi dữ liệu đã tải đầy đủ; không giả total server.
- Drawer 520–560px; modal xác nhận 440–520px; form title rõ đối tượng, label trên input; nút Lưu/Hủy trong footer; lỗi ngay trường hoặc banner gần form. Không form ở cuối danh sách dài. Dialog focus trap/restore, Escape không tự submit, dirty confirm nếu mất dữ liệu. Tất cả hành động có tên accessible; icon-only có label.
- Mỗi page một H1. Toolbar đặt sau H1, không link quay về tổng quan; detail breadcrumb có ích. Empty nêu nguyên nhân và CTA phù hợp; loading giữ kích thước; lỗi không giả empty; retry chỉ khi an toàn. Không bịa KPI để lấp không gian.

## L01 — Staff shell và bảng quản trị
```
┌────────216────────┬────────── Topbar 60: tên trang         tài khoản ──────┐
│ Logo              │ H1                            [+ Tạo]                │
│ Menu theo role    │ [Tìm] [Bộ lọc] [Làm mới nếu có]                       │
│                   │ [Tabs nếu màn hình có nhóm chức năng]                 │
│                   │ ┌──────── bảng header sticky ──────────────────────┐ │
│                   │ │ dòng 1        trạng thái            thao tác     │ │
│                   │ │ dòng 2        trạng thái            thao tác     │ │
│                   │ └─────────────────────────────────────────────────┘ │
│                   │ Trang trước / sau (nếu có)                            │
└───────────────────┴──────────────────────────────────────────────────────┘
```
Dùng cho inventory, delivery, directory, campaigns, reviews, POS history. Toolbar cố định theo nội dung, page scroll bình thường; bảng scroll ngang cục bộ nếu cần, không body overflow. Drawer mở bên phải che phần cần thiết; khi đóng giữ lựa chọn/filter/page.

## L02 — Storefront và account
```
┌── logo ───── search / danh mục ───── ưu đãi ── giỏ ── tài khoản ──────────┐
│ Catalog: H1 + category filter | grid 4 thẻ, mỗi thẻ tên, giá, CTA          │
│ Account: nav 216 | H1 + bảng hoặc tabs profile/address/loyalty/orders     │
└───────────────────────────────────────────────────────────────────────────┘
```
Không ảnh hàng hóa sai danh tính; dùng icon danh mục nhỏ hoặc placeholder trung tính, không chiếm phần lớn card. Không header lồng nhau. Giỏ và đơn chi tiết dùng L03.

## L03 — Giỏ/checkout và chi tiết đơn
```
┌─ Header chung ──────────────────────────────────────────────────────────┐
│ H1 / mã đơn + trạng thái                                                 │
│ 64% bảng hàng / địa chỉ / ưu đãi / điểm / payment  │ 36% summary sticky  │
│ các phần theo thứ tự, chỉ dữ liệu cần thiết        │ giá/phí/giảm/tổng   │
│ chi tiết đơn: timeline và giao dịch                │ CTA đúng trạng thái │
└───────────────────────────────────────────────────────────────────────────┘
```
Checkout là một route; không wizard buộc qua nhiều trang. Summary dự kiến và tổng chính thức khác nhãn. Trên màn thấp, summary tự cuộn theo document nếu sticky che controls.

## L04 — POS bán hàng
```
┌ Sidebar ┬ Topbar ──────────────────────────────────────────────────────┐
│         │ Bán hàng | Lần thu & đối soát | Hóa đơn                       │
│         │ Search sản phẩm (56%)    │ Giao dịch hiện tại (44%)            │
│         │ kết quả bảng, chọn nhanh  │ dòng hàng, qty/xóa                  │
│         │ vùng cuộn độc lập         │ hội viên, ưu đãi, điểm, consent     │
│         │                          │ phương thức                         │
│         │                          │ TỔNG DỰ KIẾN / Bắt đầu thanh toán   │
└─────────┴───────────────────────────────────────────────────────────────┘
```
Chiều cao còn lại viewport; pane phải có scroll riêng cho form, footer tổng/CTA sticky không che trường. Sau khi tạo attempt mở drawer 560px có snapshot và form thu, không để cạnh form bán cũ. Lịch sử/hoá đơn mỗi tab dùng L01. Giữ draft khi đổi tab; không giữ password/CSRF trên localStorage.

## L05 — Helpdesk (quan trọng nhất)
```
┌ Sidebar 216 ┬──── Hộp thư hỗ trợ                      [Nhận việc] [Tên] ─┐
│ 3 menu      │ ┌──── list 300 ────┬──── hội thoại flex ──┬─ chi tiết 280 ┐ │
│             │ │ Chưa đóng/Tất cả│ subject, mã, status │ thông tin     │ │
│             │ │ filter status   │ action theo role    │ kết quả       │ │
│             │ │ row có chọn     │                    │ lịch sử       │ │
│             │ │ row ...         │ chat scroll        │              │ │
│             │ │ scroll riêng    │                    │ scroll riêng  │ │
│             │ │                 │ composer / gửi     │              │ │
│             │ └─────────────────┴────────────────────┴──────────────┘ │
└─────────────┴───────────────────────────────────────────────────────────┘
```
Vùng workspace cao `calc(100dvh - topbar - padding)`, min-height:0 cho flex children. Không card hội thoại chỉ cao 100px rồi trống toàn trang. Tại 1440/1366 hội thoại ≥400px, nếu không đủ thì chi tiết chuyển drawer; 1280 dùng list 280 + hội thoại flex, nút Chi tiết. List row 64–76px, clickable + keyboard; không nút Xem yêu cầu riêng mỗi row. Chưa chọn hiện empty state có hướng dẫn bên trong pane full height; không render thông tin giả. Không kéo cuộn toàn document. Customer dùng hai pane + chi tiết drawer; manager không composer. Chi tiết/resolve/transfer chỉ theo variant đặc tả.

## L06 — Báo cáo
```
┌ Sidebar ┬ Báo cáo hoạt động                         [Tên] ──────────────┐
│         │ Từ ngày | Đến hết ngày | Kênh | Xem báo cáo                   │
│         │ Kỳ đã áp dụng + thời điểm xem + cảnh báo thiếu dữ liệu         │
│         │ [Hội viên] [Bán hàng & giao] [Đánh giá] [Hỗ trợ] [Điểm]        │
│         │ KPI 3–4 ô trên 1 hàng (chỉ nhóm active, dữ liệu thực)          │
│         │ bảng / biểu đồ phân bố có nguồn, chú thích đơn vị và phạm vi │
└─────────┴───────────────────────────────────────────────────────────────┘
```
Không duplicate KPI tổng quan ở trang riêng. Biểu đồ chỉ M09/M28 hoặc M16–18 có dữ liệu so sánh; không có series thời gian. Đổi tab giữ snapshot/filters, không tải lại.

## L07 — Auth và modal nghiệp vụ
Auth: brand bên trái, form bên phải, label, lỗi chung, CTA duy nhất. Register dùng storefront. Modal form nghiệp vụ: title + đối tượng + điều kiện/thông tin cần biết + input + lỗi + Hủy/Xác nhận. Thao tác nguy hiểm yêu cầu lý do nếu nguồn bắt buộc, không tự tạo quy tắc mới. Drawer chỉ mở một cấp; không lồng modal nhiều tầng. Review dùng sao có nhãn và hạn thực, không nút sửa.
