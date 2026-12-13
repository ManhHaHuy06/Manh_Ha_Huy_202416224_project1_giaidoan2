# Đặc tả UI mới — Quản lý

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-MANAGER-001 — Trang đích quản lý

- **Route giữ nguyên:** `/khu-vuc/SUPPORT_MANAGER`. **Quyền:** SUPPORT_MANAGER.
- **Vị trí mới:** Quản lý > Tổng quan.
- **Chức năng nguồn:** Danh tính, điều hướng ưu đãi/nhân viên/hội viên/hỗ trợ/báo cáo, đăng xuất và đổi mật khẩu.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Sidebar nhóm Tổng quan, Báo cáo, Hội viên, Nhân viên, Khuyến mãi, Hỗ trợ, Phản hồi. Trang tổng quan là launchpad (không tự bịa số), có CTA Xem báo cáo hoạt động, nhóm công việc quản trị. Có thể dùng dữ liệu báo cáo thực với kỳ hiển thị rõ nếu tận dụng cùng API, không tự động query ngoài quyền.

### Responsive fallback (tablet/mobile)
Sidebar drawer, lối tắt 2 cột, avatar menu tài khoản riêng.

### Hành vi và ràng buộc
Dùng route landing hiện có, auth.landing(role) quyết định danh tính. Header/avatar menu Đổi mật khẩu + Đăng xuất, mở dialog 2 trường currentPassword/newPassword (15–64), nút Lưu; logout chỉ phiên hiện tại, đổi mật khẩu thu hồi tất cả. Không đặt các link nghiệp vụ cùng cụm với logout. Chưa xác thực: đúng cổng; sai role: trang từ chối không render dữ liệu. Quản lý không bán, giao, chỉnh kho hoặc nhắn tin thay CSKH.

### Kiểm thử nghiệm thu màn hình
Direct URL sai role, hết phiên, logout phiên hiện tại, đổi mật khẩu thu hồi mọi phiên, reload/back, nav bằng bàn phím; không fake KPI.

### Truy vết nghiệp vụ/API
FR liên quan: FR-AUTH-02, FR-AUTH-03.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `POST /api/auth/logout` | API-008 |
| `POST /api/auth/password` | API-009 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-MANAGER-002 — Báo cáo hoạt động

- **Route giữ nguyên:** `/bao-cao`. **Quyền:** SUPPORT_MANAGER.
- **Vị trí mới:** Quản lý > Báo cáo hoạt động.
- **Chức năng nguồn:** Ngày bắt đầu, đến hết ngày, kênh, 28 chỉ số, N/A, thiếu ngày đăng ký, trạng thái tại lúc xem.
- **Nguồn UI:** apps/web/src/OperationalReports.tsx.

### Bố cục desktop
Filter sticky trên content: từ ngày/đến hết ngày/kênh, Xem báo cáo; caption kỳ và viewedAt. Tổng quan 4 KPI (M06 M07 M03 M20) chỉ khi report có dữ liệu. Tabs Hội viên | Bán hàng & giao | Đánh giá | Hỗ trợ | Điểm; compact stat/table, đồ thị tỷ trọng M09 và thanh M28 chỉ từ object. Xem chi tiết tài liệu metrics.

### Responsive fallback (tablet/mobile)
Filters stack, KPI 2 cột, tab cuộn trong vùng, table trong container; biểu đồ có bảng thay thế.

### Hành vi và ràng buộc
GET /reports/operations start,end exclusive (+1 ngày), channel ALL/ONLINE/POS; mặc định đầu tháng→hôm nay theo VN. 28 metrics đủ, object subfields không bỏ; M01/M02/CSKH không lọc kênh, M09 toàn kênh; M25/M28 tại lúc xem. Không chuỗi thời gian, tăng trưởng hoặc funnel giả. N/A cho null, 0 khác null, M06/M27 chuỗi VND format BigInt, tỷ lệ từ fraction; seconds→phút, undatedProfiles/uncertainTotalProfiles luôn giữ nếu có. Kỳ mới không hiển thị số cũ như số mới; abort request stale.

### Kiểm thử nghiệm thu màn hình
Kỳ sai, inclusive UI/exclusive API, null/0, chuỗi tiền lớn, cả kênh, 28+subfields, snapshot, hồ sơ thiếu ngày, stale request, sai role.

### Truy vết nghiệp vụ/API
FR liên quan: FR-RPT-01, FR-RPT-02, FR-RPT-03, FR-RPT-04.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/reports/operations` | API-081 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-MANAGER-003 — Quản lý chương trình

- **Route giữ nguyên:** `/khuyen-mai`. **Quyền:** SUPPORT_MANAGER.
- **Vị trí mới:** Quản lý > Khuyến mãi.
- **Chức năng nguồn:** Tạo/sửa, hiệu lực và kênh, giảm/trần, đơn tối thiểu, thời gian, lượt mỗi hội viên.
- **Nguồn UI:** apps/web/src/Promotion.tsx.

### Bố cục desktop
Bảng chương trình tên/loại/mức giảm-trần/đơn tối thiểu/kênh/thời gian/lượt mỗi hội viên/trạng thái. CTA Thêm chương trình, row sửa/kích hoạt/ngừng. Drawer form nhóm thông tin, điều kiện và hiệu lực; preview giá trị bằng dữ liệu nhập, không hứa đủ điều kiện.

### Responsive fallback (tablet/mobile)
Card gọn, drawer full width, form 1 cột.

### Hành vi và ràng buộc
CampaignInput name,kind FIXED/PERCENT,value,cap,minimum,channel,startsAt,endsAt,memberLimit,active. FIXED VND, PERCENT hiển thị % và gửi basis points ×100, cap bắt buộc PERCENT, FIXED cap null. Giữ ISO time conversion; toggle gửi contract hiện tại. Không hạ limit dưới cam kết, snapshot cũ giữ nguyên, không tạo phân khúc khách ngoài baseline.

### Kiểm thử nghiệm thu màn hình
Tạo/sửa 2 loại, cap, kênh, thời gian sai, limit/held/used, toggle, preview chọn đủ điều kiện, quyền manager.

### Truy vết nghiệp vụ/API
FR liên quan: FR-PRO-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/promotions` | API-035 |
| `PATCH /api/promotions/{id}` | API-037 |
| `POST /api/promotions` | API-036 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-MANAGER-004 — Danh sách nhân viên

- **Route giữ nguyên:** `/nhan-vien`. **Quyền:** SUPPORT_MANAGER.
- **Vị trí mới:** Quản lý > Nhân viên.
- **Chức năng nguồn:** Danh sách bốn nhóm và trạng thái; form tạo/sửa và đổi trạng thái có lý do. D07 chặn khi còn việc.
- **Nguồn UI:** apps/web/src/Membership.tsx.

### Bố cục desktop
Bảng tên/mã/username/role/trạng thái và action Sửa/Khóa/Mở. Toolbar tìm/lọc client nếu source hỗ trợ tập dữ liệu đủ, CTA Thêm nhân viên. Drawer tạo/sửa; dialog trạng thái lý do bắt buộc, không hiển thị password đã lưu.

### Responsive fallback (tablet/mobile)
Card tên/role/trạng thái, menu action; modal full width.

### Hành vi và ràng buộc
Chỉ bốn nhóm SUPPORT_STAFF DELIVERY_STAFF CASHIER INVENTORY_STAFF, không tạo/sửa manager khác; form tạo/sửa có name, username, role; tạo thêm password ban đầu; không gửi password khi sửa theo StaffInput. D07-A từ chối khóa nhân viên còn công việc theo rule, lỗi giải thích và không optimistic lock. Mở khóa phải login mới; CSKH mặc định tắt nhận việc. POST/PATCH staff, PATCH status; chỉ request field đúng DTO.

### Kiểm thử nghiệm thu màn hình
Tạo/sửa bốn nhóm, trùng username, role trái phép, lý do, D07 còn việc, lock session/relogin, unlock availability, quyền manager.

### Truy vết nghiệp vụ/API
FR liên quan: FR-STF-01, FR-STF-02, FR-STF-03.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/staff` | API-031 |
| `PATCH /api/staff/{id}` | API-033 |
| `PATCH /api/staff/{id}/status` | API-034 |
| `POST /api/staff` | API-032 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
