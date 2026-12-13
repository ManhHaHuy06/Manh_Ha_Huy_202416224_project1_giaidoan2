# Quyền theo use case và hành động

| UC | Quyền | Vai trò baseline | Màn hình | API liên quan |
| --- | --- | --- | --- | --- |
| UC-AUTH-01 | Đăng nhập | ALL | /dang-nhap, /noi-bo/dang-nhap | GET /api/auth/csrf, POST /api/auth/login, GET /api/auth/me, GET /api/auth/landing/{role} |
| UC-AUTH-02 | Đăng xuất | ALL | /khu-vuc/CUSTOMER, /khu-vuc/CASHIER, /khu-vuc/INVENTORY_STAFF, /khu-vuc/DELIVERY_STAFF, /khu-vuc/SUPPORT_STAFF, /khu-vuc/SUPPORT_MANAGER | POST /api/auth/logout |
| UC-AUTH-03 | Đổi mật khẩu | ALL | /khu-vuc/CUSTOMER, /khu-vuc/CASHIER, /khu-vuc/INVENTORY_STAFF, /khu-vuc/DELIVERY_STAFF, /khu-vuc/SUPPORT_STAFF, /khu-vuc/SUPPORT_MANAGER | POST /api/auth/password |
| UC-MEM-01 | Đăng ký hội viên | PUBLIC | /dang-ky | POST /api/members/register |
| UC-MEM-02 | Quản lý hồ sơ | CUSTOMER | /hoi-vien | GET /api/members/me, PATCH /api/members/me |
| UC-MEM-03 | Quản lý địa chỉ | CUSTOMER | /hoi-vien | GET /api/members/me/addresses, POST /api/members/me/addresses, PATCH /api/members/me/addresses/{id}, DELETE /api/members/me/addresses/{id} |
| UC-MEM-04 | Tra cứu hội viên | SUPPORT_STAFF,SUPPORT_MANAGER,CASHIER | /tra-cuu-hoi-vien | GET /api/members/search |
| UC-MEM-05 | Khóa/mở khóa hội viên | SUPPORT_MANAGER | /tra-cuu-hoi-vien | PATCH /api/members/{id}/status |
| UC-INV-01 | Quản lý danh mục | INVENTORY_STAFF | /ton-kho | GET /api/inventory/categories, POST /api/inventory/categories, PATCH /api/inventory/categories/{id} |
| UC-INV-02 | Quản lý sản phẩm | INVENTORY_STAFF | /ton-kho | GET /api/inventory/products, POST /api/inventory/products, PATCH /api/inventory/products/{id} |
| UC-INV-03 | Cập nhật giá | INVENTORY_STAFF | /ton-kho | PATCH /api/inventory/products/{id}, PATCH /api/inventory/products/{id}/price |
| UC-INV-04 | Biến động tồn | INVENTORY_STAFF | /ton-kho | POST /api/inventory/products/{id}/movements |
| UC-INV-05 | Tra cứu tồn và lịch sử | INVENTORY_STAFF | /ton-kho | GET /api/inventory/products, GET /api/inventory/products/{id}/movements |
| UC-PRD-01 | Tra cứu sản phẩm | PUBLIC,CASHIER | /danh-muc, /danh-muc/:id | GET /api/catalog/categories, GET /api/catalog/products, GET /api/catalog/products/{id} |
| UC-PRO-01 | Quản lý chương trình | SUPPORT_MANAGER | /khuyen-mai | GET /api/promotions, POST /api/promotions, PATCH /api/promotions/{id} |
| UC-PRO-02 | Tra cứu và chọn ưu đãi | CUSTOMER,CASHIER | /gio-hang, /ban-tai-quay, /uu-dai | POST /api/promotions/preview, GET /api/sales/cart/offers |
| UC-CART-01 | Quản lý giỏ | CUSTOMER | /danh-muc, /danh-muc/:id, /gio-hang | GET /api/sales/cart, GET /api/sales/cart/offers, POST /api/sales/cart/items/{productId}, PUT /api/sales/cart/items/{productId}, DELETE /api/sales/cart/items/{productId} |
| UC-ORD-01 | Đặt hàng | CUSTOMER | /gio-hang, /don-hang/:id | GET /api/members/me/addresses, GET /api/sales/cart/offers, POST /api/sales/orders |
| UC-ORD-02 | Theo dõi đơn | CUSTOMER | /don-hang, /don-hang/:id | GET /api/sales/orders, GET /api/sales/orders/{id} |
| UC-ORD-03 | Hủy đơn | CUSTOMER | /don-hang/:id | POST /api/sales/orders/{id}/cancel |
| UC-ORD-04 | Hết hạn thanh toán | SYSTEM | /don-hang/:id | GET /api/sales/orders/{id} |
| UC-PAY-01 | Thanh toán online | CUSTOMER,SYSTEM | /don-hang/:id | GET /api/sales/orders/{id}, POST /api/sales/orders/{id}/payment-attempts |
| UC-PAY-02 | Ghi nhận COD | DELIVERY_STAFF | /giao-hang | POST /api/delivery/assignments/{id}/complete |
| UC-PAY-03 | Hoàn tiền | SYSTEM | /don-hang/:id | GET /api/sales/orders/{id}, GET /api/pos/attempts/{id} |
| UC-POS-01 | Lập đơn tại quầy | CASHIER | /ban-tai-quay, /tra-cuu-hoi-vien | GET /api/catalog/categories, GET /api/catalog/products, GET /api/catalog/products/{id}, GET /api/members/search, POST /api/pos/attempts |
| UC-POS-02 | Thanh toán tại quầy | CASHIER. Chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt của giao dịch đó. | /ban-tai-quay | GET /api/pos/attempts, POST /api/pos/attempts, GET /api/pos/attempts/{id}, POST /api/pos/attempts/{id}/cash, POST /api/pos/attempts/{id}/simulate |
| UC-POS-03 | Tra cứu hóa đơn | CASHIER | /ban-tai-quay | GET /api/pos/invoices, GET /api/pos/invoices/{id} |
| UC-DLV-01 | Nhận đơn giao | DELIVERY_STAFF | /giao-hang | GET /api/delivery/queue, GET /api/delivery/assigned, POST /api/delivery/orders/{id}/claim |
| UC-DLV-02 | Bắt đầu giao | DELIVERY_STAFF | /giao-hang | POST /api/delivery/assignments/{id}/start |
| UC-DLV-03 | Xác nhận giao thành công | DELIVERY_STAFF | /giao-hang | POST /api/delivery/assignments/{id}/complete |
| UC-DLV-04 | Xác nhận giao thất bại | DELIVERY_STAFF | /giao-hang | POST /api/delivery/assignments/{id}/fail |
| UC-DLV-05 | Tra cứu lịch sử giao | DELIVERY_STAFF | /giao-hang | GET /api/delivery/history |
| UC-DLV-06 | Trả đơn chưa giao | DELIVERY_STAFF | /giao-hang | POST /api/delivery/assignments/{id}/return |
| UC-LOY-01 | Tính và sử dụng điểm | CUSTOMER,CASHIER,SYSTEM | /gio-hang, /ban-tai-quay | POST /api/sales/orders, GET /api/sales/loyalty, POST /api/pos/attempts |
| UC-LOY-02 | Quyết toán điểm | SYSTEM | /don-hang/:id | GET /api/sales/loyalty, POST /api/delivery/assignments/{id}/complete, POST /api/pos/attempts/{id}/cash |
| UC-LOY-03 | Giải phóng điểm | SYSTEM | /don-hang/:id | POST /api/sales/orders/{id}/cancel, GET /api/sales/loyalty, POST /api/delivery/assignments/{id}/fail |
| UC-LOY-04 | Xem điểm và lịch sử mua | CUSTOMER | /diem | GET /api/sales/loyalty |
| UC-SUP-01 | Tạo ticket | CUSTOMER | /ho-tro | POST /api/support/tickets |
| UC-SUP-02 | Tự động phân công ticket | SYSTEM | /ho-tro | GET /api/support/tickets |
| UC-SUP-03 | Trao đổi hỗ trợ | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER (đọc) | /ho-tro | GET /api/support/tickets/{id}, POST /api/support/tickets/{id}/messages, POST /api/support/tickets/{id}/wait |
| UC-SUP-04 | Giải quyết và đóng | CUSTOMER,SUPPORT_STAFF | /ho-tro | POST /api/support/tickets/{id}/resolve, POST /api/support/tickets/{id}/reopen, POST /api/support/tickets/{id}/close |
| UC-SUP-05 | Tra cứu ticket | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER | /ho-tro | GET /api/support/tickets, GET /api/support/tickets/{id} |
| UC-SUP-06 | Bàn giao ticket | SUPPORT_MANAGER | /ho-tro | GET /api/support/recipients, POST /api/support/tickets/{id}/transfer |
| UC-SUP-07 | Trạng thái nhận việc | SUPPORT_STAFF | /ho-tro | GET /api/support/availability, PATCH /api/support/availability |
| UC-REV-01 | Đánh giá đơn | CUSTOMER | /diem, /don-hang/:id, /danh-gia/tai-quay/:id | GET /api/reviews/own/{kind}/{id}, POST /api/reviews/own/{kind}/{id} |
| UC-REV-02 | Tra cứu phản hồi | SUPPORT_MANAGER; SUPPORT_STAFF chỉ xem đánh giá hỗ trợ của ticket phụ trách lúc đóng và đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng | /phan-hoi | GET /api/reviews/internal/{kind}, GET /api/reviews/internal/{kind}/{id} |
| UC-REV-03 | Đánh giá hỗ trợ | CUSTOMER | /ho-tro | GET /api/reviews/own/{kind}/{id}, POST /api/reviews/own/{kind}/{id} |
| UC-STF-01 | Tạo và sửa nhân viên | SUPPORT_MANAGER | /nhan-vien | POST /api/staff, PATCH /api/staff/{id} |
| UC-STF-02 | Khóa và mở khóa | SUPPORT_MANAGER | /nhan-vien | PATCH /api/staff/{id}/status |
| UC-STF-03 | Tra cứu nhân viên | SUPPORT_MANAGER | /nhan-vien | GET /api/staff |
| UC-RPT-01 | Thống kê hội viên | SUPPORT_MANAGER | /bao-cao | GET /api/reports/operations |
| UC-RPT-02 | Thống kê mua và đơn | SUPPORT_MANAGER | /bao-cao | GET /api/reports/operations |
| UC-RPT-03 | Thống kê đánh giá và hỗ trợ | SUPPORT_MANAGER | /bao-cao | GET /api/reports/operations |
| UC-RPT-04 | Thống kê điểm | SUPPORT_MANAGER | /bao-cao | GET /api/reports/operations |

Khách chỉ dữ liệu mình. Thu ngân thấy định danh/điểm khả dụng và lần thu của mình. Nhân viên kho không đọc dữ liệu khách. Giao hàng chỉ thấy mã/phường/COD tối thiểu lúc chờ, nhận rồi mới thấy dữ liệu người nhận. CSKH chỉ gửi trên ticket được phân công; xem đánh giá trong phạm vi liên kết đã duyệt. SUPPORT_MANAGER có quyền quản lý nhân sự, đọc hỗ trợ, chuyển giao, ưu đãi và báo cáo, không nhận/giao đơn, bán, sửa tồn hoặc gửi thay CSKH. 401 khi thiếu phiên, 403 sai quyền, 404 khi một số resource ngoài phạm vi, 409 sai trạng thái; khóa thu hồi phiên, mở khóa không phục hồi. [docs/11-permission-matrix.md](18-source-documents/docs/11-permission-matrix.md)
