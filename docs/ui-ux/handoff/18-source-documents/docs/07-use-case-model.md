# Mô hình Use Case — V1.1

PUBLIC là khách chưa xác thực; SYSTEM là xử lý nội bộ, không phải vai trò đăng nhập thứ bảy.

| UC | Tên | Tác nhân | FR |
| --- | --- | --- | --- |
| UC-AUTH-01 | Đăng nhập | ALL | FR-AUTH-01 |
| UC-AUTH-02 | Đăng xuất | ALL | FR-AUTH-02 |
| UC-AUTH-03 | Đổi mật khẩu | ALL | FR-AUTH-03 |
| UC-MEM-01 | Đăng ký hội viên | PUBLIC | FR-MEM-01 |
| UC-MEM-02 | Quản lý hồ sơ | CUSTOMER | FR-MEM-02 |
| UC-MEM-03 | Quản lý địa chỉ | CUSTOMER | FR-MEM-03 |
| UC-MEM-04 | Tra cứu hội viên | SUPPORT_STAFF,SUPPORT_MANAGER,CASHIER | FR-MEM-04 |
| UC-MEM-05 | Khóa/mở khóa hội viên | SUPPORT_MANAGER | FR-MEM-05 |
| UC-INV-01 | Quản lý danh mục | INVENTORY_STAFF | FR-INV-01 |
| UC-INV-02 | Quản lý sản phẩm | INVENTORY_STAFF | FR-INV-02 |
| UC-INV-03 | Cập nhật giá | INVENTORY_STAFF | FR-INV-03 |
| UC-INV-04 | Biến động tồn | INVENTORY_STAFF | FR-INV-04 |
| UC-INV-05 | Tra cứu tồn và lịch sử | INVENTORY_STAFF | FR-INV-05 |
| UC-PRD-01 | Tra cứu sản phẩm | PUBLIC,CASHIER | FR-PRD-01 |
| UC-PRO-01 | Quản lý chương trình | SUPPORT_MANAGER | FR-PRO-01 |
| UC-PRO-02 | Tra cứu và chọn ưu đãi | CUSTOMER,CASHIER | FR-PRO-02 |
| UC-CART-01 | Quản lý giỏ | CUSTOMER | FR-CART-01 |
| UC-ORD-01 | Đặt hàng | CUSTOMER | FR-ORD-01 |
| UC-ORD-02 | Theo dõi đơn | CUSTOMER | FR-ORD-02 |
| UC-ORD-03 | Hủy đơn | CUSTOMER | FR-ORD-03 |
| UC-ORD-04 | Hết hạn thanh toán | SYSTEM | FR-ORD-04 |
| UC-PAY-01 | Thanh toán online | CUSTOMER,SYSTEM | FR-PAY-01 |
| UC-PAY-02 | Ghi nhận COD | DELIVERY_STAFF | FR-PAY-02 |
| UC-PAY-03 | Hoàn tiền | SYSTEM | FR-PAY-03 |
| UC-POS-01 | Lập đơn tại quầy | CASHIER | FR-POS-01 |
| UC-POS-02 | Thanh toán tại quầy | CASHIER | FR-POS-02 |
| UC-POS-03 | Tra cứu hóa đơn | CASHIER | FR-POS-03 |
| UC-DLV-01 | Nhận đơn giao | DELIVERY_STAFF | FR-DLV-01 |
| UC-DLV-02 | Bắt đầu giao | DELIVERY_STAFF | FR-DLV-02 |
| UC-DLV-03 | Xác nhận giao thành công | DELIVERY_STAFF | FR-DLV-03 |
| UC-DLV-04 | Xác nhận giao thất bại | DELIVERY_STAFF | FR-DLV-04 |
| UC-DLV-05 | Tra cứu lịch sử giao | DELIVERY_STAFF | FR-DLV-05 |
| UC-DLV-06 | Trả đơn chưa giao | DELIVERY_STAFF | FR-DLV-06 |
| UC-LOY-01 | Tính và sử dụng điểm | CUSTOMER,CASHIER,SYSTEM | FR-LOY-01 |
| UC-LOY-02 | Quyết toán điểm | SYSTEM | FR-LOY-02 |
| UC-LOY-03 | Giải phóng điểm | SYSTEM | FR-LOY-03 |
| UC-LOY-04 | Xem điểm và lịch sử mua | CUSTOMER | FR-LOY-04 |
| UC-SUP-01 | Tạo ticket | CUSTOMER | FR-SUP-01 |
| UC-SUP-02 | Tự động phân công ticket | SYSTEM | FR-SUP-02 |
| UC-SUP-03 | Trao đổi hỗ trợ | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER (đọc) | FR-SUP-03 |
| UC-SUP-04 | Giải quyết và đóng | CUSTOMER,SUPPORT_STAFF | FR-SUP-04 |
| UC-SUP-05 | Tra cứu ticket | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER | FR-SUP-05 |
| UC-SUP-06 | Bàn giao ticket | SUPPORT_MANAGER | FR-SUP-06 |
| UC-SUP-07 | Trạng thái nhận việc | SUPPORT_STAFF | FR-SUP-07 |
| UC-REV-01 | Đánh giá đơn | CUSTOMER | FR-REV-01 |
| UC-REV-02 | Tra cứu phản hồi | SUPPORT_STAFF,SUPPORT_MANAGER | FR-REV-02 |
| UC-REV-03 | Đánh giá hỗ trợ | CUSTOMER | FR-REV-03 |
| UC-STF-01 | Tạo và sửa nhân viên | SUPPORT_MANAGER | FR-STF-01 |
| UC-STF-02 | Khóa và mở khóa | SUPPORT_MANAGER | FR-STF-02 |
| UC-STF-03 | Tra cứu nhân viên | SUPPORT_MANAGER | FR-STF-03 |
| UC-RPT-01 | Thống kê hội viên | SUPPORT_MANAGER | FR-RPT-01 |
| UC-RPT-02 | Thống kê mua và đơn | SUPPORT_MANAGER | FR-RPT-02 |
| UC-RPT-03 | Thống kê đánh giá và hỗ trợ | SUPPORT_MANAGER | FR-RPT-03 |
| UC-RPT-04 | Thống kê điểm | SUPPORT_MANAGER | FR-RPT-04 |

## Quan hệ nghiệp vụ
Đặt hàng sử dụng kiểm tra tồn, ưu đãi, điểm, phí; thanh toán và giao thành công dẫn tới quyết toán; hủy/hết hạn/lỗi cuối dẫn tới giải phóng và hoàn nếu có. Tạo ticket kích hoạt tự phân công; đánh giá đơn/ticket là hành động tùy chọn sau hoàn thành/đóng. Không mặc định mọi quan hệ là UML include/extend; sơ đồ chi tiết tạo trong Plan.
