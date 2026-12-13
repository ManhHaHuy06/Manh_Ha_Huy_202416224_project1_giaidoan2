# Ma trận quyền — V1.1

Mặc định từ chối; SYSTEM là tác vụ nội bộ, ALL là sáu vai trò; PUBLIC gồm khách chưa xác thực.

| Use Case | Quyền | Tác nhân |
| --- | --- | --- |
| UC-AUTH-01 | Đăng nhập | ALL |
| UC-AUTH-02 | Đăng xuất | ALL |
| UC-AUTH-03 | Đổi mật khẩu | ALL |
| UC-MEM-01 | Đăng ký hội viên | PUBLIC |
| UC-MEM-02 | Quản lý hồ sơ | CUSTOMER |
| UC-MEM-03 | Quản lý địa chỉ | CUSTOMER |
| UC-MEM-04 | Tra cứu hội viên | SUPPORT_STAFF,SUPPORT_MANAGER,CASHIER |
| UC-MEM-05 | Khóa/mở khóa hội viên | SUPPORT_MANAGER |
| UC-INV-01 | Quản lý danh mục | INVENTORY_STAFF |
| UC-INV-02 | Quản lý sản phẩm | INVENTORY_STAFF |
| UC-INV-03 | Cập nhật giá | INVENTORY_STAFF |
| UC-INV-04 | Biến động tồn | INVENTORY_STAFF |
| UC-INV-05 | Tra cứu tồn và lịch sử | INVENTORY_STAFF |
| UC-PRD-01 | Tra cứu sản phẩm | PUBLIC,CASHIER |
| UC-PRO-01 | Quản lý chương trình | SUPPORT_MANAGER |
| UC-PRO-02 | Tra cứu và chọn ưu đãi | CUSTOMER,CASHIER |
| UC-CART-01 | Quản lý giỏ | CUSTOMER |
| UC-ORD-01 | Đặt hàng | CUSTOMER |
| UC-ORD-02 | Theo dõi đơn | CUSTOMER |
| UC-ORD-03 | Hủy đơn | CUSTOMER |
| UC-ORD-04 | Hết hạn thanh toán | SYSTEM |
| UC-PAY-01 | Thanh toán online | CUSTOMER,SYSTEM |
| UC-PAY-02 | Ghi nhận COD | DELIVERY_STAFF |
| UC-PAY-03 | Hoàn tiền | SYSTEM |
| UC-POS-01 | Lập đơn tại quầy | CASHIER |
| UC-POS-02 | Thanh toán tại quầy | CASHIER. Chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt của giao dịch đó. |
| UC-POS-03 | Tra cứu hóa đơn | CASHIER |
| UC-DLV-01 | Nhận đơn giao | DELIVERY_STAFF |
| UC-DLV-02 | Bắt đầu giao | DELIVERY_STAFF |
| UC-DLV-03 | Xác nhận giao thành công | DELIVERY_STAFF |
| UC-DLV-04 | Xác nhận giao thất bại | DELIVERY_STAFF |
| UC-DLV-05 | Tra cứu lịch sử giao | DELIVERY_STAFF |
| UC-DLV-06 | Trả đơn chưa giao | DELIVERY_STAFF |
| UC-LOY-01 | Tính và sử dụng điểm | CUSTOMER,CASHIER,SYSTEM |
| UC-LOY-02 | Quyết toán điểm | SYSTEM |
| UC-LOY-03 | Giải phóng điểm | SYSTEM |
| UC-LOY-04 | Xem điểm và lịch sử mua | CUSTOMER |
| UC-SUP-01 | Tạo ticket | CUSTOMER |
| UC-SUP-02 | Tự động phân công ticket | SYSTEM |
| UC-SUP-03 | Trao đổi hỗ trợ | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER (đọc) |
| UC-SUP-04 | Giải quyết và đóng | CUSTOMER,SUPPORT_STAFF |
| UC-SUP-05 | Tra cứu ticket | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER |
| UC-SUP-06 | Bàn giao ticket | SUPPORT_MANAGER |
| UC-SUP-07 | Trạng thái nhận việc | SUPPORT_STAFF |
| UC-REV-01 | Đánh giá đơn | CUSTOMER |
| UC-REV-02 | Tra cứu phản hồi | SUPPORT_MANAGER; SUPPORT_STAFF chỉ xem đánh giá hỗ trợ của ticket phụ trách lúc đóng và đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng |
| UC-REV-03 | Đánh giá hỗ trợ | CUSTOMER |
| UC-STF-01 | Tạo và sửa nhân viên | SUPPORT_MANAGER |
| UC-STF-02 | Khóa và mở khóa | SUPPORT_MANAGER |
| UC-STF-03 | Tra cứu nhân viên | SUPPORT_MANAGER |
| UC-RPT-01 | Thống kê hội viên | SUPPORT_MANAGER |
| UC-RPT-02 | Thống kê mua và đơn | SUPPORT_MANAGER |
| UC-RPT-03 | Thống kê đánh giá và hỗ trợ | SUPPORT_MANAGER |
| UC-RPT-04 | Thống kê điểm | SUPPORT_MANAGER |

## Phạm vi bản ghi
Khách chỉ dữ liệu mình. Thu ngân chỉ định danh tối thiểu, điểm khả dụng và hóa đơn mình lập; ghi nhận đồng ý dùng điểm. CSKH tra cứu phục vụ hỗ trợ và ticket được giao; không tự nhận, không sửa tiền/điểm/đơn. Quản lý đọc dữ liệu CSKH, chuyển giao ticket, khóa/mở khóa khách và quản lý bốn nhóm nhân viên; không thực hiện nghiệp vụ chuyên môn, không tạo quản lý khác. Vận chuyển xem hàng chờ tối thiểu (mã đơn, phường, số tiền COD); thông tin người nhận chỉ sau nhận; chỉ thao tác lần giao mình phụ trách. Hàng hóa không đọc hồ sơ khách. Server kiểm tra quyền và phạm vi; không trả mật khẩu/hash.
