# Mô hình miền — sales

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Mô hình khái niệm, không phải bảng SQL. Account liên kết đúng một Customer hoặc Employee (XOR); online bắt buộc Customer, POS tùy chọn. Giỏ rỗng được phép trước checkout (làm rõ mô tả 1..N dòng trong docs/09). Snapshot đơn, POS draft, AuditLog và lịch sử nhận/trả được mô tả tại docs/09; thiết kế chi tiết ở Plan.

## Truy vết
- FR-INV-01 / UC-INV-01 — Quản lý danh mục: Tạo, sửa tên và trạng thái danh mục
- FR-INV-02 / UC-INV-02 — Quản lý sản phẩm: SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng
- FR-INV-03 / UC-INV-03 — Cập nhật giá: Nhập giá mới và ghi thời điểm
- FR-INV-04 / UC-INV-04 — Biến động tồn: Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động
- FR-INV-05 / UC-INV-05 — Tra cứu tồn và lịch sử: Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng
- FR-PRD-01 / UC-PRD-01 — Tra cứu sản phẩm: Tìm tên, SKU, mã vạch; lọc danh mục; xem chi tiết và khả dụng
- FR-PRO-01 / UC-PRO-01 — Quản lý chương trình: Tạo/sửa/kích hoạt/ngừng; giảm cố định hoặc %, giới hạn giảm, đơn tối thiểu, kênh, thời gian, lượt mỗi hội viên
- FR-PRO-02 / UC-PRO-02 — Tra cứu và chọn ưu đãi: Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ
- FR-CART-01 / UC-CART-01 — Quản lý giỏ: Thêm, sửa số lượng, xóa, xem tạm tính
- FR-ORD-01 / UC-ORD-01 — Đặt hàng: Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận
- FR-ORD-02 / UC-ORD-02 — Theo dõi đơn: Xem danh sách, chi tiết, lịch sử trạng thái của mình
- FR-ORD-03 / UC-ORD-03 — Hủy đơn: Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả
- FR-ORD-04 / UC-ORD-04 — Hết hạn thanh toán: Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-POS-01 / UC-POS-01 — Lập đơn tại quầy: Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm
- FR-POS-02 / UC-POS-02 — Thanh toán tại quầy: Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0
- FR-POS-03 / UC-POS-03 — Tra cứu hóa đơn: Thu ngân xem giao dịch mình lập và chi tiết
- FR-DLV-01 / UC-DLV-01 — Nhận đơn giao: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền
- FR-DLV-02 / UC-DLV-02 — Bắt đầu giao: Người phụ trách xác nhận bắt đầu
- FR-DLV-03 / UC-DLV-03 — Xác nhận giao thành công: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần
- FR-DLV-04 / UC-DLV-04 — Xác nhận giao thất bại: Ghi lý do; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí
- FR-DLV-05 / UC-DLV-05 — Tra cứu lịch sử giao: Xem các lần giao do mình phụ trách
- FR-DLV-06 / UC-DLV-06 — Trả đơn chưa giao: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ
- FR-LOY-01 / UC-LOY-01 — Tính và sử dụng điểm: 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn
- FR-LOY-02 / UC-LOY-02 — Quyết toán điểm: Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch
- FR-LOY-03 / UC-LOY-03 — Giải phóng điểm: Khi đơn hủy hoặc không giao được, bỏ giữ
- FR-LOY-04 / UC-LOY-04 — Xem điểm và lịch sử mua: Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh

## PlantUML

```plantuml
@startuml
title Mô hình miền — sales
skinparam shadowing false
skinparam defaultFontName SansSerif
class Cart
class CartItem
class Category
class Customer
class Delivery
class Employee
class Inventory
class InventoryMovement
class LoyaltyAccount
class Order
class OrderItem
class OrderPromotion
class PaymentAttempt
class PointReservation
class PointTransaction
class Product
class Promotion
class PromotionUsage
class Refund
class StatusHistory
class StockReservation
Category "1" -- "0..*" Product
Product "1" -- "1" Inventory
Inventory "1" -- "0..*" InventoryMovement
Customer "1" -- "0..1" Cart
Cart "1" -- "0..*" CartItem
CartItem "*" -- "1" Product
Customer "0..1" -- "0..*" Order
Order "1" -- "1..*" OrderItem
OrderItem "*" -- "1" Product
OrderItem "1" -- "0..1" StockReservation
Inventory "1" -- "0..*" StockReservation
Order "1" -- "0..*" PaymentAttempt
PaymentAttempt "1" -- "0..1" Refund
Order "1" -- "0..2" Delivery
Delivery "*" -- "0..1" Employee
Order "1" -- "0..1" OrderPromotion
Promotion "1" -- "0..*" OrderPromotion
OrderPromotion "1" -- "1" PromotionUsage
Customer "1" -- "0..*" PromotionUsage
Customer "1" -- "1" LoyaltyAccount
LoyaltyAccount "1" -- "0..*" PointTransaction
LoyaltyAccount "1" -- "0..*" PointReservation
Order "1" -- "0..1" PointReservation
Order "1" -- "0..*" PointTransaction
Order "1" -- "0..*" StatusHistory
@enduml
```
