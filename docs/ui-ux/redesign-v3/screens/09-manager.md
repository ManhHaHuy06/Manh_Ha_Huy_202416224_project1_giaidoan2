# Đặc tả màn hình — 09-manager

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-MANAGER-004 · Quản lý nhân viên (SUPPORT_MANAGER)

**Route:** `/nhan-vien`. **Nguồn:** [apps/web/src/Membership.tsx](18-source-documents/apps/web/src/Membership.tsx).

### Bố trí cố định trên desktop

Sidebar Quản trị → Nhân viên. Toolbar Thêm nhân viên; filter local vai trò/trạng thái/tên. Bảng tên, username, vai trò, trạng thái, thao tác Sửa/Khóa/Mở. Drawer tạo/sửa; modal khóa/mở có lý do.

### Luồng hiển thị và thao tác

Tạo chọn đúng 4 nhóm, password chỉ khi tạo. Sửa không reset mật khẩu. D07 chặn khóa khi còn việc; lỗi giữ lý do và không cập nhật trạng thái giả. Mở khóa CSKH mặc định tắt nhận việc.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải nhân viên | Manager | API-031 `GET /api/staff`; không body | Bảng 4 nhóm |
| Tạo/sửa | Manager | API-032 `POST /api/staff`; API-033 `PATCH /api/staff/{id}`; name,username,role,password chỉ tạo | Refresh |
| Khóa/mở | Manager, reason | API-034 `PATCH /api/staff/{id}/status`; id,status,reason | Refresh; D07 conflict giữ trạng thái |

### Nghiệm thu riêng

Không tạo manager; trùng username; khóa còn việc; thu hồi phiên; mở khóa không hồi sinh phiên.

---

## SCR-MANAGER-003 · Quản lý khuyến mãi (SUPPORT_MANAGER)

**Route:** `/khuyen-mai`. **Nguồn:** [apps/web/src/Promotion.tsx](18-source-documents/apps/web/src/Promotion.tsx).

### Bố trí cố định trên desktop

Sidebar Quản trị → Khuyến mãi. Toolbar Thêm chương trình; filter local trạng thái/kênh. Bảng tên, loại/mức giảm, tối thiểu, kênh, kỳ, lượt/hội viên, active, thao tác. Drawer 560px chia Thông tin / Điều kiện / Thời gian & hiệu lực.

### Luồng hiển thị và thao tác

FIXED hoặc PERCENT; PERCENT có cap, UI % chuyển basis points theo code; FIXED cap null. Tạo mặc định chưa active, minimum 0, BOTH, memberLimit 1. Sửa giữ snapshot đơn cũ; bật/ngừng xác nhận nếu cần, không tạo endpoint mới.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải danh sách | Manager | API-035 `GET /api/promotions`; không body | Bảng |
| Tạo/sửa | Manager | API-036 `POST /api/promotions`; API-037 `PATCH /api/promotions/{id}`; name,kind,value,cap,minimum,channel,startsAt,endsAt,memberLimit,active | Refresh; kiểm tra hạn và cap |
| Kích hoạt/ngừng | Manager | API-037 `PATCH /api/promotions/{id}`; payload đầy đủ theo toggle hiện tại,active đảo | Refresh; từ chối hạ giới hạn dưới cam kết |

### Nghiệm thu riêng

FIXED/PERCENT, cap, thời gian/kênh, lượt, không thay snapshot, lỗi conflict.

---

## SCR-MANAGER-002 · Báo cáo hoạt động (trang đích quản lý) (SUPPORT_MANAGER)

**Route:** `/bao-cao`. **Nguồn:** [apps/web/src/OperationalReports.tsx](18-source-documents/apps/web/src/OperationalReports.tsx).

### Bố trí cố định trên desktop

Sidebar Báo cáo. Toolbar cố định trong vùng nội dung: từ ngày, đến hết ngày, kênh, Xem báo cáo. Bên dưới nhãn kỳ đã áp dụng + viewedAt + cảnh báo thiếu ngày. 5 tab Hội viên | Bán hàng & giao hàng | Đánh giá | Hỗ trợ | Điểm. Mặc định Bán hàng & giao hàng. Chỉ render tab active; không tạo dashboard khác. KPI 3–4 ô/hàng, bảng/biểu đồ phân bố có dữ liệu thật.

### Luồng hiển thị và thao tác

Mặc định kỳ tháng hiện tại tới hôm nay (giờ VN); tự tải một lần khi vào nếu hợp lệ, nút Xem báo cáo giữ hành vi query; đổi input chưa áp dụng phải có nhãn, không trộn kỳ. Tab đổi không gọi API mới. Không chuỗi thời gian, không tăng/giảm kỳ trước. N/A khác 0; M25/M28 tại thời điểm xem; M09 toàn kênh; M01/M02 thông báo thiếu ngày. Chi tiết mapping trong 04-reporting.md.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xem báo cáo | Manager, kỳ hợp lệ | API-081 `GET /api/reports/operations`; start,end=ngày sau through,channel ALL/ONLINE/POS | M01–M28, viewedAt,undatedProfiles,uncertainTotalProfiles |
| Đổi tab | Có response | Không gọi API (UI); tab | Hiển thị cùng snapshot, không gọi lại |

### Nghiệm thu riêng

Đủ 28 mã và mọi field object, kỳ [start,end), kênh, N/A, 0, M05 90 ngày, M24 kỳ, M25/M28 snapshot, M09 toàn kênh, M01/M02 thiếu ngày, 403.

---
