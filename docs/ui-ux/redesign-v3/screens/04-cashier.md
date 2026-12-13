# Đặc tả màn hình — 04-cashier

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-CASHIER-002 · Bán hàng tại quầy (CASHIER)

**Route:** `/ban-tai-quay`. **Nguồn:** [apps/web/src/PointOfSale.tsx](18-source-documents/apps/web/src/PointOfSale.tsx).

### Bố trí cố định trên desktop

Sidebar 216px. Header Bán tại quầy. Tab Bán hàng | Lần thu & đối soát | Hóa đơn. Bán hàng: trái 56% search tên/SKU/mã vạch và bảng hàng compact (tên, SKU/mã vạch, giá, chọn); phải 44% giao dịch: bảng dòng hàng, hội viên, ưu đãi, điểm, consent, phương thức, tổng dự kiến, CTA sticky. Lần thu: bảng ID, thời điểm, phương thức, trạng thái thu, tổng, mở detail drawer 560px. Hóa đơn: bảng ID, tổng, chi tiết.

### Luồng hiển thị và thao tác

Tìm → thêm hàng (50 dòng), sửa/xóa → chọn/bỏ hội viên → preview ưu đãi → điểm/consent → chọn CASH/TRANSFER → bắt đầu thanh toán. Khi tạo thành công mở chi tiết lần thu, không đồng thời hiện form bán và form thu. Giữ draft khi chuyển tab, reset sau tạo được xác nhận. Với lỗi chưa rõ giữ requestId; retry chỉ CANCELLED. D11: pending/reconciliation hiển thị mốc, căn cứ, trạng thái riêng; không thu mới cùng giao dịch chưa rõ. Tiền mặt phải đúng tổng hoặc xác nhận 0 theo D11; chuyển khoản mô phỏng 2 kết quả; khoản đến muộn hoàn riêng; hóa đơn do server.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tìm/chọn hàng | Thu ngân | API-011 `GET /api/catalog/products`; q | Kết quả chọn; thêm/chỉnh/xóa local reset offer,points,consent |
| Tìm hội viên | Từ khóa | API-029 `GET /api/members/search`; q | Chọn/bỏ memberId, reset ưu đãi/điểm |
| Tìm ưu đãi | Có hội viên và dòng | API-038 `POST /api/promotions/preview`; memberId,lines[{productId,quantity}] | Offers; chọn một |
| Bắt đầu thanh toán | Có dòng, vãng lai không ưu đãi/điểm, consent nếu dùng điểm | API-059 `POST /api/pos/attempts`; method,memberId?,promotionId?,points?,consent?,lines,requestId,saleId?; TRANSFER simulation WAIT | GET attempt; refresh; mở drawer lần thu |
| Danh sách lần thu/chi tiết | Chính mình | API-058 `GET /api/pos/attempts`; API-060 `GET /api/pos/attempts/{id}`; id khi mở | Trạng thái/deadline/receipt/line snapshot |
| Ghi nhận tiền mặt | Lần thu CASH còn pending/reconciliation theo D11 | API-061 `POST /api/pos/attempts/{id}/cash`; received | Refresh attempt/lịch sử; 0 theo D11 giải phóng |
| Mô phỏng đã/chưa thu | TRANSFER theo trạng thái | API-062 `POST /api/pos/attempts/{id}/simulate`; success:true/false | Refresh; khoản đến muộn/hoàn riêng |
| Chuẩn bị lần thu mới | CANCELLED xác định | Không gọi API (UI); saleId,lines,memberId,method; reset offers | Quay tab Bán; POST 59 chỉ khi xác nhận |
| Danh sách hóa đơn/chi tiết | Chính mình | API-063 `GET /api/pos/invoices`; API-064 `GET /api/pos/invoices/{id}`; invoiceId | Read-only; không tự phát hành |

### Nghiệm thu riêng

Guest/member, barcode, 50 dòng, consent, cash đúng/sai/0, transfer thành công/thất bại, D11 timeout/late receipt, idempotency, retry không thu trùng, hóa đơn ngoài quyền, giữ draft qua tab.

---
