# Use Case tổng thể (nhóm mục tiêu)

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Sơ đồ tổng quan gom nhóm mục tiêu, không cấp quyền toàn nhóm; xem sơ đồ phân rã và ma trận quyền cho từng UC.

## Truy vết
- FR-AUTH-01 / UC-AUTH-01 — Đăng nhập: Nhập định danh và mật khẩu; kiểm tra tài khoản; tạo phiên theo vai trò
- FR-AUTH-02 / UC-AUTH-02 — Đăng xuất: Kết thúc phiên hiện tại
- FR-AUTH-03 / UC-AUTH-03 — Đổi mật khẩu: Xác minh mật khẩu cũ, kiểm tra mật khẩu mới, cập nhật
- FR-MEM-01 / UC-MEM-01 — Đăng ký hội viên: Tên, điện thoại duy nhất, mật khẩu; không OTP; tạo ví 0 điểm
- FR-MEM-02 / UC-MEM-02 — Quản lý hồ sơ: Xem/sửa tên, email và ngày sinh tùy chọn; không đổi số điện thoại
- FR-MEM-03 / UC-MEM-03 — Quản lý địa chỉ: Thêm/sửa/xóa địa chỉ; chọn một trong ba phường phục vụ; lưu địa chỉ mặc định nếu có
- FR-MEM-04 / UC-MEM-04 — Tra cứu hội viên: Nhân viên tìm theo mã, tên hoặc số điện thoại theo quyền; thu ngân chỉ xác định hội viên
- FR-MEM-05 / UC-MEM-05 — Khóa/mở khóa hội viên: Quản lý ghi lý do, thu hồi phiên khi khóa; giữ lịch sử và xử lý nghĩa vụ đơn cũ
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
- FR-SUP-01 / UC-SUP-01 — Tạo ticket: Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn
- FR-SUP-02 / UC-SUP-02 — Tự động phân công ticket: SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ
- FR-SUP-03 / UC-SUP-03 — Trao đổi hỗ trợ: Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát
- FR-SUP-04 / UC-SUP-04 — Giải quyết và đóng: Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng
- FR-SUP-05 / UC-SUP-05 — Tra cứu ticket: Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ
- FR-SUP-06 / UC-SUP-06 — Bàn giao ticket: Quản lý chuyển ticket chưa đóng sang nhân viên CSKH hoạt động phù hợp; lưu lịch sử
- FR-SUP-07 / UC-SUP-07 — Trạng thái nhận việc: Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý
- FR-REV-01 / UC-REV-01 — Đánh giá đơn: Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa
- FR-REV-02 / UC-REV-02 — Tra cứu phản hồi: Quản lý lọc đánh giá đơn và hỗ trợ riêng; CSKH xem trong phạm vi hỗ trợ
- FR-REV-03 / UC-REV-03 — Đánh giá hỗ trợ: Chủ ticket CLOSED gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn; một lần không sửa
- FR-STF-01 / UC-STF-01 — Tạo và sửa nhân viên: Quản lý tạo/sửa tài khoản bốn nhóm nhân viên; không tạo quản lý khác
- FR-STF-02 / UC-STF-02 — Khóa và mở khóa: Kiểm tra công việc còn phụ trách, cập nhật trạng thái và phiên
- FR-STF-03 / UC-STF-03 — Tra cứu nhân viên: Xem danh sách bốn nhóm và trạng thái
- FR-RPT-01 / UC-RPT-01 — Thống kê hội viên: Chọn kỳ, xem đăng ký mới, hoạt động, mua lại
- FR-RPT-02 / UC-RPT-02 — Thống kê mua và đơn: Xem giá trị, số đơn, kênh, trạng thái, giao hàng
- FR-RPT-03 / UC-RPT-03 — Thống kê đánh giá và hỗ trợ: Tách đánh giá đơn và ticket; số sao, tỷ lệ, trạng thái, thời gian phản hồi/xử lý
- FR-RPT-04 / UC-RPT-04 — Thống kê điểm: Xem điểm cộng, dùng và lượng giữ tại thời điểm báo cáo

## PlantUML

```plantuml
@startuml
title Use Case tổng thể (nhóm mục tiêu)
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Khách hàng" as CUSTOMER
actor "Nhân viên CSKH" as SUPPORT_STAFF
actor "Quản lý CSKH" as SUPPORT_MANAGER
actor "Nhân viên vận chuyển" as DELIVERY_STAFF
actor "Thu ngân" as CASHIER
actor "Nhân viên hàng hóa" as INVENTORY_STAFF
actor "Khách chưa xác thực" as PUBLIC
rectangle "Supermarket CRM" {
usecase "Xác thực" as G_AUTH
usecase "Hội viên" as G_MEM
usecase "Nhân viên" as G_STF
usecase "Hàng hóa" as G_INV
usecase "Tra cứu sản phẩm" as G_PRD
usecase "Khuyến mãi" as G_PRO
usecase "Giỏ hàng" as G_CART
usecase "Đơn online" as G_ORD
usecase "Thanh toán" as G_PAY
usecase "Bán tại quầy" as G_POS
usecase "Vận chuyển" as G_DLV
usecase "Điểm" as G_LOY
usecase "CSKH" as G_SUP
usecase "Đánh giá" as G_REV
usecase "Thống kê" as G_RPT
}
CASHIER -- G_AUTH
CASHIER -- G_LOY
CASHIER -- G_MEM
CASHIER -- G_POS
CASHIER -- G_PRD
CASHIER -- G_PRO
CUSTOMER -- G_AUTH
CUSTOMER -- G_CART
CUSTOMER -- G_LOY
CUSTOMER -- G_MEM
CUSTOMER -- G_ORD
CUSTOMER -- G_PAY
CUSTOMER -- G_PRO
CUSTOMER -- G_REV
CUSTOMER -- G_SUP
DELIVERY_STAFF -- G_AUTH
DELIVERY_STAFF -- G_DLV
DELIVERY_STAFF -- G_PAY
INVENTORY_STAFF -- G_AUTH
INVENTORY_STAFF -- G_INV
PUBLIC -- G_MEM
PUBLIC -- G_PRD
SUPPORT_MANAGER -- G_AUTH
SUPPORT_MANAGER -- G_MEM
SUPPORT_MANAGER -- G_PRO
SUPPORT_MANAGER -- G_REV
SUPPORT_MANAGER -- G_RPT
SUPPORT_MANAGER -- G_STF
SUPPORT_MANAGER -- G_SUP
SUPPORT_STAFF -- G_AUTH
SUPPORT_STAFF -- G_MEM
SUPPORT_STAFF -- G_REV
SUPPORT_STAFF -- G_SUP
@enduml
```
