# Đặc tả UI mới — Nhân viên giao hàng

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-DELIVERY-001 — Trang đích giao hàng

- **Route giữ nguyên:** `/khu-vuc/DELIVERY_STAFF`. **Quyền:** DELIVERY_STAFF.
- **Vị trí mới:** Giao hàng > Tổng quan.
- **Chức năng nguồn:** Danh tính, điều hướng giao hàng, đăng xuất và đổi mật khẩu.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
StaffShell desktop: sidebar Tổng quan/Công việc, topbar danh tính và tài khoản. Tiêu đề Tổng quan giao hàng, 3 lối tắt Đang phụ trách/Chờ nhận/Lịch sử dẫn /giao-hang với tab UI. Không bản đồ, tiền thu tổng không có dữ liệu. Không tạo dashboard KPI giả.

### Responsive fallback (tablet/mobile)
Fallback responsive: sidebar thu gọn, lối tắt xếp hàng dọc nếu thiếu chiều rộng; không phải bố cục thiết kế chính.

### Hành vi và ràng buộc
Dùng route landing hiện có, auth.landing(role) quyết định danh tính. Header/avatar menu Đổi mật khẩu + Đăng xuất, mở dialog 2 trường currentPassword/newPassword (15–64), nút Lưu; logout chỉ phiên hiện tại, đổi mật khẩu thu hồi tất cả. Không đặt các link nghiệp vụ cùng cụm với logout. Chưa xác thực: đúng cổng; sai role: trang từ chối không render dữ liệu.

### Kiểm thử nghiệm thu màn hình
Direct URL sai role, hết phiên, logout phiên hiện tại, đổi mật khẩu thu hồi mọi phiên, reload/back, nav bằng bàn phím; không fake KPI.

### Truy vết nghiệp vụ/API
FR liên quan: FR-AUTH-02, FR-AUTH-03.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `POST /api/auth/logout` | API-008 |
| `POST /api/auth/password` | API-009 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-DELIVERY-002 — Hàng chờ, công việc và lịch sử

- **Route giữ nguyên:** `/giao-hang`. **Quyền:** DELIVERY_STAFF.
- **Vị trí mới:** Giao hàng > Công việc.
- **Chức năng nguồn:** Nhận, bắt đầu, trả trước giao, hoàn thành và COD, thất bại có lý do và hàng đã về kho. Địa chỉ chỉ sau nhận.
- **Nguồn UI:** apps/web/src/Delivery.tsx.

### Bố cục desktop
Desktop-first: StaffShell, topbar, title Công việc giao hàng, nút Làm mới và 3 tab Đang phụ trách (mặc định), Chờ nhận, Lịch sử. Mỗi tab là bảng riêng; bộ lọc local nếu cần chỉ trên tập API đã trả, không tự thêm query contract. Có thể hiển thị số bản ghi của từng tab từ mảng server đã tải, không gọi đó là tổng toàn hệ thống.

| Tab | Cột và thao tác |
|---|---|
| Đang phụ trách | Mã đơn, trạng thái/lần giao, người nhận/điện thoại, phường/địa chỉ (wrap), thanh toán, COD phải thu hoặc Đã trả trước, thao tác tiếp theo. Chọn dòng mở drawer; ASSIGNED có Bắt đầu giao và Trả đơn, SHIPPING có Xác nhận giao thành công và Báo giao thất bại. |
| Chờ nhận | Mã đơn, phường, COD phải thu hoặc Trả trước, nút Nhận đơn. Không tên, điện thoại, địa chỉ cụ thể, sản phẩm hoặc chi tiết không có trong Queued. |
| Lịch sử | Mã đơn, kết quả, lần giao, thời điểm nhận/bắt đầu/kết thúc, lý do, thời điểm hàng về kho; chi tiết đọc trong drawer, không có nút sửa. |

Drawer 480–560px trên desktop: tiêu đề mã đơn, status, thông tin người nhận chỉ với đơn đã nhận, phương thức/COD, dữ liệu lần giao và vùng hành động. Không đưa danh sách sản phẩm vào drawer vì Assigned không trả items. Định danh row/assignment giữ ID đầy đủ khi gọi API; mã rút gọn chỉ để hiển thị. Form return/fail có lý do bắt buộc tối đa 500 ký tự; fail có checkbox hàng đã về kho mặc định false; complete COD yêu cầu số tiền nguyên, không tự điền xác nhận đã thu. Lỗi hiển thị cạnh form, giữ draft hợp lệ, không đóng drawer khi lỗi. Sau ghi thành công refresh queue/assigned/history; nếu bản ghi không còn thuộc tab, thông báo và cập nhật lựa chọn an toàn. Không chuyển tab tùy tiện làm mất ngữ cảnh.

### Responsive fallback (tablet/mobile)
Fallback responsive: bảng cuộn trong vùng riêng hoặc danh sách tóm tắt giữ đầy đủ dữ liệu trong drawer; hit target ≥44, không body overflow. Không bản đồ/GPS. Desktop vẫn là tiêu chuẩn nghiệm thu chính.

### Hành vi và ràng buộc
GET queue/assigned/history, Làm mới; POST claim chỉ một người thắng, nhận rồi mới đọc địa chỉ. ASSIGNED: start hoặc return(reason), không tính lần; SHIPPING: complete(codReceived nếu COD) hoặc fail(reason,stockReturned=true). COD phải đủ; sai số không coi fail. Lần 1 về READY chỉ khi hàng về; lần 2 DELIVERY_FAILED giải phóng/hoàn theo worker. Không trả sau start. Refresh các list sau hành động; không lộ thông tin hàng chờ.

### Kiểm thử nghiệm thu màn hình
Hai người claim, return trước start, chặn sau start, thiếu/sai COD, trả trước, fail chưa về kho, fail lần 1/2, lịch sử, quyền, khách hủy sau trả/lỗi 1.

### Truy vết nghiệp vụ/API
FR liên quan: FR-DLV-01, FR-DLV-02, FR-DLV-03, FR-DLV-04, FR-DLV-05, FR-DLV-06, FR-PAY-02.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/delivery/assigned` | API-051 |
| `GET /api/delivery/history` | API-052 |
| `GET /api/delivery/queue` | API-050 |
| `POST /api/delivery/assignments/{id}/complete` | API-056 |
| `POST /api/delivery/assignments/{id}/fail` | API-057 |
| `POST /api/delivery/assignments/{id}/return` | API-055 |
| `POST /api/delivery/assignments/{id}/start` | API-054 |
| `POST /api/delivery/orders/{id}/claim` | API-053 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

### Nghiệm thu bố cục desktop bổ sung

Ở 1440×900, 1366×768 và 1280×800, kiểm tra cả ba tab, bảng nhiều dòng, địa chỉ dài, drawer return/fail/complete, lỗi claim cạnh tranh và COD không đủ. Nút hành động chính nhìn thấy rõ, drawer không che mất nút xác nhận hoặc thông báo lỗi. Không hiển thị PII trước claim; không thêm dữ liệu chỉ vì wireframe đẹp.
