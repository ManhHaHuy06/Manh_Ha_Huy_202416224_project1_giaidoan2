# Đặc tả màn hình — 06-delivery

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-DELIVERY-002 · Công việc giao hàng (DELIVERY_STAFF)

**Route:** `/giao-hang`. **Nguồn:** [apps/web/src/Delivery.tsx](18-source-documents/apps/web/src/Delivery.tsx).

### Bố trí cố định trên desktop

Sidebar Công việc giao hàng; 3 tab Đang phụ trách (mặc định), Chờ nhận, Lịch sử. Toolbar Làm mới. Bảng đang phụ trách: mã đơn, trạng thái/lần, người nhận, điện thoại, phường/địa chỉ, phương thức/COD, CTA. Chờ nhận chỉ mã, phường, codDue (null = trả trước); lịch sử mã, kết quả, lần, mốc nhận/bắt đầu/kết thúc, lý do, hàng về. Chi tiết drawer mở theo dòng, không chứa sản phẩm nếu không có response.

### Luồng hiển thị và thao tác

Chờ nhận → nhận → chuyển tab đang phụ trách và chọn bản ghi mới nếu server trả về; không xem PII trước claim. ASSIGNED: bắt đầu / trả với lý do. SHIPPING: giao thành công hoặc thất bại, form riêng; COD nhập đúng số thu, PREPAID không nhập. Fail lý do + xác nhận hàng về kho. Sau thành công/fail/return đọc lại ba danh sách, chuyển về danh sách phù hợp, không tự tính trạng thái.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải / làm mới | Đúng role | API-050 `GET /api/delivery/queue`; API-051 `GET /api/delivery/assigned`; API-052 `GET /api/delivery/history`; không body | 3 danh sách riêng |
| Nhận đơn | Queue | API-053 `POST /api/delivery/orders/{id}/claim`; orderId | Refresh; xung đột báo đã được nhận |
| Bắt đầu giao | ASSIGNED đúng người | API-054 `POST /api/delivery/assignments/{id}/start`; assignmentId | SHIPPING; refresh |
| Trả đơn | ASSIGNED chưa bắt đầu | API-055 `POST /api/delivery/assignments/{id}/return`; assignmentId,reason max 500 | Refresh; không tính lần |
| Giao thành công | SHIPPING đúng người | API-056 `POST /api/delivery/assignments/{id}/complete`; codReceived nếu COD | Refresh; đủ COD; không tự quyết toán |
| Giao thất bại | SHIPPING, hàng đã về | API-057 `POST /api/delivery/assignments/{id}/fail`; reason max 500,stockReturned:true | Refresh; lần 1 quay queue, lần 2 terminal/hoàn theo server |

### Nghiệm thu riêng

Claim đồng thời; PII queue; trả trước start; không trả sau start; COD thiếu; fail không hàng về; fail lần 1/2; lịch sử đúng người.

---
