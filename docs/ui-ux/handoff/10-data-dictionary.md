# Từ điển dữ liệu UI

UUID/mã hiển thị, tên, số đo, nullable, enum và ownership cần giữ riêng. Dữ liệu sổ cái và dấu vết ghi nhận chỉ đọc ở UI. Danh sách dưới đây tập trung các trường làm thay đổi lựa chọn thiết kế. Kiểu phản hồi đầy đủ nằm ở kiểu TS frontend và controller/service liên kết; DDL là nguồn lưu trữ.

| Nhóm · tên kỹ thuật | Hiển thị | Kiểu, nullable và đơn vị | Nguồn / quyền |
| --- | --- | --- | --- |
| account id/name/role/status | Tên, mã/người dùng, vai trò, trạng thái | UUID/string; sáu enum vai trò; ACTIVE/LOCKED | /auth/me, /staff, /members/search. Tách vai trò khỏi trạng thái và availability |
| memberCode/mobile/email/birthDate | Mã hội viên, số điện thoại, email, ngày sinh | String và ngày; email, ngày sinh có thể null; điện thoại chuẩn hóa +84, bất biến | /members/me chủ hồ sơ. Tra cứu theo quyền không hiển thị email/ngày sinh mặc định |
| recipientName/recipientPhone/ward/detail/isDefault | Địa chỉ nhận, mặc định | String và bool; ward theo 3 phường, snapshot trên đơn | Chủ địa chỉ; vận chuyển chỉ thấy người nhận khi được giao |
| category code/name/active | Danh mục | String/bool, mã duy nhất | Công khai thấy danh mục đang bán. Kho thấy cấu hình |
| sku/barcode/name/unit/price/threshold | Mã hàng, mã vạch, quy cách, giá, ngưỡng | String; giá VND và ngưỡng số nguyên không âm | Catalog công khai; kho quản lý |
| onHand/held/available | Tồn ghi sổ, đang giữ, khả dụng | Số nguyên đơn vị hàng; khả dụng = ghi sổ − giữ | Inventory thấy 3 số; catalog chỉ khả dụng. Giữ từ checkout/thu POS |
| movement delta/kind/reason/createdAt | Loại, biến động, lý do, thời điểm | Số nguyên có dấu; REPLENISH, ADJUST, SALE | Lịch sử kho. SALE do quyết toán, không thao tác thủ công |
| quantity/subtotal/discount/merchandiseTotal/shippingFee/total | Số lượng, tạm tính, giảm, tiền hàng, phí, tổng | VND nguyên, quantity dương. S − D − R = phần hàng; tổng cộng phí online 15.000, POS 0 | Snapshot theo đơn. Tiền server, tổng báo cáo M06/M27 chuỗi |
| kind/value/cap/minimum/channel/start/end/active | Chương trình, giảm và điều kiện | FIXED/PERCENT, mức giảm và trần, khoảng hiệu lực và kênh | Quản lý cấu hình; khách/thu ngân chỉ ưu đãi đủ điều kiện |
| balance/held/available | Điểm tổng, giữ, khả dụng | Điểm nguyên; khả dụng = balance − held; 1 điểm dùng = 100 VND | /sales/loyalty của khách; thu ngân xem khả dụng |
| EARN/SPEND | Sổ cộng/dùng | Lượng điểm dương; tích 1/10.000 VND phần hàng thực trả | Worker quyết toán, không sửa thủ công |
| orderId/method/channel/deadline/status | Mã đơn, phương thức, kênh, hạn, trạng thái | UUID, ONLINE/POS; COD/PREPAID/CASH/TRANSFER; deadline nullable; enum ở state model | Chủ đơn/thu ngân sở hữu giao dịch; giao hàng xem giới hạn |
| paymentStatus/outcome/refund | Thanh toán, lần thử, hoàn | UNPAID/PENDING/PAID/FAILED/REFUND_PENDING/REFUND_FAILED/REFUNDED; POS có RECONCILIATION | Xem riêng trạng thái thanh toán, khoản dư không ghi đè khoản hợp lệ |
| ward/codDue/assignee/attempt/startedAt/closedAt | Hàng chờ, tiền COD, người phụ trách, lần giao | Số lần tối đa 2; tiền COD nullable với đơn trả trước; thời điểm nullable | Hàng chờ tối thiểu; đối tượng phụ trách mới có chi tiết |
| subject/category/message/resolution/assignee | Chủ đề, nhóm, hội thoại, kết quả, phụ trách | Văn bản, assignee/đơn liên kết có thể null; OPEN/IN_PROGRESS/WAITING_CUSTOMER/RESOLVED/CLOSED | Chủ ticket, CSKH hiện tại; quản lý đọc và chuyển giao theo quyền |
| stars/comment/deadline/eligible | Sao, nhận xét, hạn, đủ điều kiện | 1–5 nguyên; nhận xét, hạn có thể null; boolean | Chủ đối tượng gửi một lần, nội bộ theo quyền |
| registered_at/first_observed_at | Ngày đăng ký và mốc biết tồn tại | Timestamp có múi giờ; ngày đăng ký cũ nullable | M01/M02 chỉ tổng hợp, không suy diễn ngày migration |
| M01–M28 và viewedAt | Chỉ số báo cáo | Số/chuỗi/object/null, VND/điểm/số đếm/tỷ lệ/giây | Management, xem [từ điển M01–M28](11-reporting-metrics.md) |

- [Domain Model](18-source-documents/docs/09-domain-model.md) · [Chuyển trạng thái](18-source-documents/docs/10-state-models.md) · [Migrations và kiểu TS](15-source-code-map.md).
- [Sales](18-source-documents/apps/web/src/Sales.tsx) · [POS](18-source-documents/apps/web/src/PointOfSale.tsx) · [Delivery](18-source-documents/apps/web/src/Delivery.tsx) · [Support](18-source-documents/apps/web/src/CustomerSupport.tsx) · [Membership](18-source-documents/apps/web/src/Membership.tsx) · [Inventory](18-source-documents/apps/web/src/Inventory.tsx) · [Reviews](18-source-documents/apps/web/src/Reviews.tsx).
