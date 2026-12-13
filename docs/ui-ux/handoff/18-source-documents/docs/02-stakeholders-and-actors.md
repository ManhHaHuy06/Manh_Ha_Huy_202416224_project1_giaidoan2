# Tác nhân
| ID | Vai trò | Tên |
| --- | --- | --- |
| ACT-01 | CUSTOMER | Khách hàng |
| ACT-02 | SUPPORT_STAFF | Nhân viên CSKH |
| ACT-03 | SUPPORT_MANAGER | Quản lý CSKH |
| ACT-04 | DELIVERY_STAFF | Nhân viên vận chuyển |
| ACT-05 | CASHIER | Nhân viên thu ngân |
| ACT-06 | INVENTORY_STAFF | Nhân viên quản lý hàng hóa |

Khách vãng lai là trạng thái chưa xác thực của khách hàng, không phải vai trò tài khoản thứ bảy. Chỉ xem danh mục công khai và mua tại quầy theo D04, không khuyến mãi/điểm.

- CUSTOMER: hồ sơ, địa chỉ, đơn, điểm, đánh giá, ticket của chính mình.
- SUPPORT_STAFF: tra cứu hội viên để hỗ trợ, được tự phân công ticket, bật/tắt sẵn sàng và trao đổi văn bản; không sửa tiền, điểm, đơn.
- SUPPORT_MANAGER: báo cáo, xem phản hồi, quản lý khuyến mãi và bốn nhóm nhân viên, khóa/mở khóa hội viên có lý do; giám sát và chuyển giao ticket, không sửa giao dịch.
- DELIVERY_STAFF: xem thông tin tối thiểu đơn chờ; nhận và cập nhật đơn được giao; xác nhận thu COD.
- CASHIER: tra hội viên tối thiểu, lập POS, thanh toán, xem hóa đơn mình lập; điểm do hệ thống tính.
- INVENTORY_STAFF: danh mục, sản phẩm, giá, tồn và lịch sử điều chỉnh; không truy cập hồ sơ hội viên.

Cổng thanh toán mô phỏng là thành phần hệ thống; không thêm vai trò người dùng. Chỉ tài khoản quản lý đầu tiên khởi tạo theo D01; quản lý tạo tài khoản bốn nhóm.
