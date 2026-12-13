# Mô hình miền khái niệm
Không phải schema SQL. Kiểu dữ liệu và triển khai quyết định ở Plan.

| Đối tượng | Trách nhiệm và quan hệ |
|---|---|
| Account, Role | Một tài khoản thuộc một vai trò chính; liên kết đúng một hồ sơ Customer hoặc Employee |
| Customer, Address | Một hội viên có 0..N địa chỉ; đơn lưu snapshot riêng |
| Employee | Hồ sơ nội bộ, vai trò, trạng thái; không xóa lịch sử |
| Category, Product | Category 1–N Product; SKU, mã vạch, đơn vị nguyên, tên, giá, ngưỡng cảnh báo, trạng thái |
| Inventory, InventoryMovement, StockReservation | Product 1–1 Inventory; nhiều biến động và giữ hàng gắn OrderItem; tồn ghi sổ và lượng giữ |
| Cart, CartItem | Customer 1–0..1 giỏ hoạt động; giỏ 0–N dòng; giữ lại khi xóa dòng cuối và dùng lại khi thêm sản phẩm (F05-CART-A); không giữ hàng |
| Order, OrderItem | Order thuộc 0..1 Customer (online bắt buộc); 1..N dòng; kênh, snapshot giá/địa chỉ/tiền |
| PaymentAttempt, Refund | Order 1–0..N lần thử; khoản thu thành công có nghĩa vụ hoàn tối đa một lần toàn bộ; ngoại lệ thu đến muộn vẫn truy vết |
| Delivery | Order online 1–0..2 lần giao; mỗi lần 0..1 Employee phụ trách |
| Promotion, OrderPromotion | Order 0..1 ưu đãi snapshot; Promotion dùng nhiều đơn; PromotionUsage giữ/tiêu thụ/giải phóng lượt theo hội viên và đơn |
| LoyaltyAccount, PointTransaction, PointReservation | Customer 1–1 ví; sổ điểm và giữ điểm; liên kết đơn |
| SupportTicket, Message | Customer 1–N ticket; ticket 0..1 đơn, 0..1 nhân viên hiện tại, 1..N tin nhắn văn bản; AssignmentHistory lưu phân công/chuyển giao; Employee có trạng thái sẵn sàng |
| Review | Order 1–0..1 OrderReview; SupportTicket 1–0..1 SupportReview; chỉ chủ sở hữu; không chỉnh sửa, hạn 30 ngày |
| StatusHistory, AuditLog | Lịch sử trạng thái và thao tác quan trọng; người hoặc hệ thống thực hiện |

Không lưu mật khẩu trong Customer/Employee. Không dùng giá hiện tại để tính lại đơn cũ. Không duy trì bảng lịch sử mua nhập tay; lịch sử là truy vấn đơn hoàn thành.

DeliveryZone: danh mục cố định ba phường Hà Nội; địa chỉ đơn lưu snapshot. Delivery có lịch sử nhận/trả; tối đa hai lần bắt đầu giao, trả trước bắt đầu không tăng số lần. POS có bản nháp/lần thanh toán để giữ tài nguyên trước khi quyết toán.
