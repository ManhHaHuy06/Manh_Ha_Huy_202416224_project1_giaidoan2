# 05 — API Integration, state & business integrity

## 1. Phạm vi thay đổi frontend

Giữ `apps/web/src/api.ts` (Axios same-origin, CSRF proof, timeout, error mapping) và `useSessionActivity.ts` về semantics. Có thể gom shell/session UX sau khi kiểm tra, không thay policy backend. `auth.activity()` từ pointerdown/keydown có throttle 15 giây; nếu đưa hook lên shell phải loại hook trùng ở child, không gửi activity khi polling, không thêm token localStorage. Idle 30 phút / absolute 8 giờ theo spec; logout phiên hiện tại, đổi mật khẩu/khóa thu hồi mọi phiên. Khi 401, dọn dữ liệu bảo vệ khỏi UI và về portal đúng; khi 403 không render dữ liệu/controls trái quyền. Không retry tự động POST/PATCH/PUT/DELETE sau timeout nếu kết quả chưa xác định. Mọi ghi dùng writeCrm/auth, giữ CSRF và cookie.

Frontend source snapshot: `App.tsx`, `Catalog.tsx`, `Membership.tsx`, `Sales.tsx`, `PointOfSale.tsx`, `Inventory.tsx`, `Delivery.tsx`, `CustomerSupport.tsx`, `Promotion.tsx`, `Reviews.tsx`, `OperationalReports.tsx`. Tách presentation khỏi state/handlers từng bước; không rewrite toàn bộ logic rồi tái tạo theo suy đoán. Có thể tái sử dụng local state/hook, không đưa dependency store/query mới. Không thay `apps/api`, migrations, worker, Docker contract, không đổi API paths, query, body, enums, status code. Nếu có lỗi nghiệp vụ thực sự cần sửa backend, dừng phần đó, ghi evidence, xin phê duyệt riêng. Không sửa source docs baseline để hợp thức hóa sai khác.

## 2. Bản đồ tích hợp theo module

| Module | API IDs theo danh mục nguồn | Hành vi tích hợp phải giữ |
|---|---|---|
| Auth / shell | 002–005, 007–009 | Login portal, me/landing, CSRF, activity, logout, password; 001 health & 006 accounts phục vụ kỹ thuật/kiểm quyền |
| Catalog | 010–012, 041 | q/categoryId, detail, add cart đúng member |
| Hội viên/nhân viên | 022–034 | Profile nullable, addresses, directory scoped, status reason, D07 |
| Kho | 013–021 | Category/product/movements/history; price API 019 giữ contract dù UI dùng PATCH product |
| Khuyến mãi | 035–038, 040 | CRUD/toggle, preview không giữ, cart offers |
| Sales | 039–049, 025, 077–078 | Cart, address, offer, order, cancel/payment, loyalty, review |
| Delivery | 050–057 | queue/assigned/history, claim/start/return/complete/fail |
| POS | 058–064, 011,029,038 | requestId/saleId, attempt, cash/simulate, invoice, receipts |
| Support | 065–076, 044,049,077–078 | tickets, messages, availability, transfer, liên kết own order/review |
| Reviews | 077–080 | eligibility, gửi 1 lần, list offset, detail endpoint giữ contract |
| Reporting | 081 | operations, filters, viewedAt, all metrics |

Danh sách chi tiết trong `traceability/API-preservation.csv` và `handoff/07-api-catalog.md`; không suy diễn tất cả 81 endpoint phải được gọi bởi UI. `API-001`, `API-006` và các endpoint không có call trực tiếp (như price riêng, review detail theo source) cần bảo toàn backend, không tạo nút giả. OpenAPI runtime thiếu schema response: lấy kiểu TS và service/DTO hiện hành, kiểm tra request/response thực tế; không phát minh field. CSV nguồn ánh xạ theo FR không đồng nghĩa call trực tiếp; điền lại call thực tế ở ledger sau implement.

## 3. Bảng trạng thái/hành động quan trọng

| Đối tượng | Điều kiện chính | UI phải làm | Không được làm |
|---|---|---|---|
| Cart | empty / active lines / inactive | Empty CTA; update qty hoặc xóa, reset offer/points khi đổi dòng; chặn checkout inactive | Giữ tồn ở giỏ hoặc bịa khả dụng |
| Online order | PENDING_PAYMENT | Hạn server, 2 nút mô phỏng (success/failure) khi không có attempt đang xử lý; hủy xác nhận theo quyền | Tạo thanh toán tiền thật/QR, tự hủy bằng đồng hồ client |
| Online order | READY_FOR_DELIVERY chưa nhận | Hủy xác nhận, theo dõi | Hủy khi đã ASSIGNED/SHIPPING |
| Order | ASSIGNED/SHIPPING | Chỉ theo dõi trạng thái đối với khách | Khách thao tác giao |
| Order | CANCELLED/DELIVERY_FAILED | Lịch sử, khoản thu/hoàn nếu có | Khôi phục đơn vì thu muộn |
| Order | COMPLETED | Snapshot, review eligibility | Thêm chức năng đổi trả/sửa giá |
| Payment | ACCEPTED và EXCESS | Hiện riêng khoản thu, refund amount/status; PAID của khoản hợp lệ không bị ghi đè | Gom mọi lần thu thành một badge |
| POS | PENDING_PAYMENT / PENDING | Snapshot, deadline; thao tác phù hợp CASH/TRANSFER | Ghi nhận thu khác phương thức, tạo receipt trùng |
| POS | PENDING_PAYMENT / RECONCILIATION | Chờ đối soát sau 15 phút; giữ tài nguyên; đúng lần thu và đúng thu ngân lập đang ACTIVE đối soát tiền mặt | Thu lại cùng sale khi chưa rõ; quản lý đối soát thay; giải phóng theo đồng hồ UI |
| POS | CANCELLED (đã xác nhận chưa thu) | Prepare retry cùng saleId, lấy điều kiện mới, reset promo/points/consent, giữ requestId theo lần gửi đến khi xác định | Dùng lại snapshot giá cũ như giá hiện tại; retry trước kết luận |
| POS | invoiceId có thật | Xem invoice/receipts, lịch sử của mình | Phát hành hóa đơn giả cho EXCESS |
| Delivery | Queue | Mã, phường, COD tối thiểu; claim | Lộ tên/phone/address trước claim |
| Delivery | ASSIGNED | Start hoặc return với reason | Đếm lần khi trả trước start |
| Delivery | SHIPPING | Complete với codReceived nếu COD, fail với reason + stockReturned | Giao thành công khi thiếu COD; fail khi hàng chưa về; return |
| Delivery | Fail lần 1 / lần 2 | READY lần 1, DELIVERY_FAILED lần 2 do server; lịch sử lần giao | Tự cho giao lần ba |
| Support | OPEN | Khách theo dõi; hệ thống phân công | Manager chỉ định người đầu tiên |
| Support | IN_PROGRESS / WAITING_CUSTOMER | Khách/staff được phép nhắn; staff wait từ IN_PROGRESS, resolve hai trạng thái; manager transfer nếu eligible | Manager gửi tin hoặc tự đóng |
| Support | RESOLVED | Khách reopen/confirm close, hiển thị kết quả; manager transfer đúng điều kiện | Tự đóng theo thời gian, bỏ khỏi tải đang giữ |
| Support | CLOSED | Read-only; review eligibility cho khách | Mở lại/nhắn/sửa đánh giá |
| Accounts | LOCKED | Từ chối phiên; manager đổi trạng thái có reason nếu đủ điều kiện | Phục hồi phiên cũ, D07 khóa khi còn việc, CSKH tự bật nhận việc khi unlock |
| Reviews | eligible / review / expired | Form 1–5 sao, optional comment, deadline; hoặc read-only | Edit/delete hoặc gửi lần hai |

Mọi điều kiện phải đối chiếu source thực tế (một số state cùng tồn tại ở order, payment, assignment). Không đưa bảng này thành logic backend mới. Không tự suy diễn điều kiện chỉ từ caption. Nếu server từ chối 409 do race, cập nhật lại đối tượng và giải thích; không hiển thị thành công trước response. Điều kiện gửi tin RESOLVED/OPEN chi tiết theo service và spec hiện hành, không chặn thêm thao tác hợp lệ chỉ vì thiết kế mới.

## 4. Dữ liệu, validation và refresh

- Giữ exact DTO. Ví dụ CheckoutRequest không gửi tổng tiền client; POS PosRequest gồm lines[{productId,quantity}], requestId, optional saleId/memberId/promotionId, points, consent, method, simulation khi cần. CashRequest `{received}`, SimulationRequest `{success}`, Delivery `reason`, `stockReturned`, `codReceived`; support text/recipientId theo controller. Không truyền object record nguyên nếu DTO không nhận.
- Hồ sơ `name`, `email || null`, `birthDate || null`; address recipientName/recipientPhone/ward/detail/isDefault; StaffInput name/username/role, StaffCreate thêm password; không gửi status/id vào form staff update. CategoryCreate code/name/active, CategoryUpdate name/active (code chỉ lúc tạo). Campaign PERCENT basis points, cap null với FIXED. Giữ validation số nguyên/range theo DTO và error server.
- Giỏ, POS: UI chỉ tính tổng **dự kiến**; server xác nhận giá, snapshot, giữ tài nguyên. Điểm 0 hoặc tối thiểu 100, cap 20% sau promo; điểm tích khi hoàn thành, không sửa sổ. POS không phí, online 15.000 theo 3 phường.
- Sau write: cập nhật từ response hoặc GET lại list/detail đúng quyền; chống stale response bằng abort/guard ID. Không auto retry ghi, không optimistic update tài nguyên/tình trạng tiền. Khi mất mạng, giữ form/draft không nhạy cảm trong bộ nhớ phù hợp; kiểm tra trạng thái server trước thử lại.
- Polling OrderDetail 1200ms theo pending/waiting; PointOfSale 1100ms theo attempt active/refund; CustomerSupport 1500ms khi role hợp lệ, giữ guard selection và cleanup. Nếu tối ưu, chứng minh không mất cập nhật, không đẩy session activity, không làm yếu hồi quy. Dừng khi unmount/không còn quyền. Không cần WebSocket.
- Không tải toàn bộ dữ liệu nhạy cảm vào context global. Bộ lọc local chỉ trên data server trả về và nêu phạm vi; không thêm query param server không hỗ trợ. Pagination review offset 50; không bịa total. Không tự tạo chart dựa trên dữ liệu chưa có.

## 5. Gap handling trước triển khai

| Gap nguồn | Xử lý trong redesign |
|---|---|
| GAP-01 OpenAPI thiếu schema/lỗi | Đọc controller/service/DTO, client type và test; ghi bằng chứng response an toàn |
| GAP-02 price endpoint riêng chưa gọi | Giữ cập nhật giá qua PATCH product, không bắt gọi hai API |
| GAP-03 ngày đăng ký thiếu | Giữ cảnh báo M01/M02/uncertainTotalProfiles |
| GAP-04 34 E2E không ánh xạ 1-1 | Lập ledger từng case, chỉ pass khi có assertion thực |
| GAP-05 trạng thái hiếm chưa chụp | Bổ sung demo hợp lệ cho D11, late receipt, 2 lần fail, timeout, trái quyền; không sửa DB để giả nghiệp vụ |
| GAP-06 route guard shell | Frontend guard UX theo role server, test direct URL/401/403; không nới API |
| GAP-07 tài liệu acceptance cũ D11 | Spec Clarify F07 đã duyệt làm căn cứ, giữ bản gốc |
| GAP-08 accessibility | Audit keyboard, contrast, focus, responsive, aria theo màn hình |
| GAP-09 NFR-01/F11 | Vẫn chờ, ngoài redesign trừ kiểm tra hồi quy liên quan; không tuyên bố đạt |
