# Yêu cầu chức năng — V1.1

Must: bắt buộc; Should: nên có. Mã V1.0 được giữ nguyên; thêm bốn yêu cầu. Các quyết định triển khai Dxx xem tài liệu 12.

| ID | Tên | Hệ thống phải hỗ trợ | Ưu tiên |
| --- | --- | --- | --- |
| FR-AUTH-01 | Đăng nhập | Nhập định danh và mật khẩu; kiểm tra tài khoản; tạo phiên theo vai trò | Must |
| FR-AUTH-02 | Đăng xuất | Kết thúc phiên hiện tại | Must |
| FR-AUTH-03 | Đổi mật khẩu | Xác minh mật khẩu cũ, kiểm tra mật khẩu mới, cập nhật | Must |
| FR-MEM-01 | Đăng ký hội viên | Tên, điện thoại duy nhất, mật khẩu; không OTP; tạo ví 0 điểm | Must |
| FR-MEM-02 | Quản lý hồ sơ | Xem/sửa tên, email và ngày sinh tùy chọn; không đổi số điện thoại | Must |
| FR-MEM-03 | Quản lý địa chỉ | Thêm/sửa/xóa địa chỉ; chọn một trong ba phường phục vụ; lưu địa chỉ mặc định nếu có | Must |
| FR-MEM-04 | Tra cứu hội viên | Nhân viên tìm theo mã, tên hoặc số điện thoại theo quyền; thu ngân chỉ xác định hội viên | Must |
| FR-MEM-05 | Khóa/mở khóa hội viên | Quản lý ghi lý do, thu hồi phiên khi khóa; giữ lịch sử và xử lý nghĩa vụ đơn cũ | Must |
| FR-INV-01 | Quản lý danh mục | Tạo, sửa tên và trạng thái danh mục | Must |
| FR-INV-02 | Quản lý sản phẩm | SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng | Must |
| FR-INV-03 | Cập nhật giá | Nhập giá mới và ghi thời điểm | Must |
| FR-INV-04 | Biến động tồn | Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động | Must |
| FR-INV-05 | Tra cứu tồn và lịch sử | Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng | Must |
| FR-PRD-01 | Tra cứu sản phẩm | Tìm tên, SKU, mã vạch; lọc danh mục; xem chi tiết và khả dụng | Must |
| FR-PRO-01 | Quản lý chương trình | Tạo/sửa/kích hoạt/ngừng; giảm cố định hoặc %, giới hạn giảm, đơn tối thiểu, kênh, thời gian, lượt mỗi hội viên | Must |
| FR-PRO-02 | Tra cứu và chọn ưu đãi | Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ | Must |
| FR-CART-01 | Quản lý giỏ | Thêm, sửa số lượng, xóa, xem tạm tính | Must |
| FR-ORD-01 | Đặt hàng | Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận | Must |
| FR-ORD-02 | Theo dõi đơn | Xem danh sách, chi tiết, lịch sử trạng thái của mình | Must |
| FR-ORD-03 | Hủy đơn | Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả | Must |
| FR-ORD-04 | Hết hạn thanh toán | Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD | Must |
| FR-PAY-01 | Thanh toán online | Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền | Must |
| FR-PAY-02 | Ghi nhận COD | Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác | Must |
| FR-PAY-03 | Hoàn tiền | Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu | Must |
| FR-POS-01 | Lập đơn tại quầy | Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm | Must |
| FR-POS-02 | Thanh toán tại quầy | Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0 | Must |
| FR-POS-03 | Tra cứu hóa đơn | Thu ngân xem giao dịch mình lập và chi tiết | Must |
| FR-DLV-01 | Nhận đơn giao | Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền | Must |
| FR-DLV-02 | Bắt đầu giao | Người phụ trách xác nhận bắt đầu | Must |
| FR-DLV-03 | Xác nhận giao thành công | Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần | Must |
| FR-DLV-04 | Xác nhận giao thất bại | Ghi lý do và xác nhận hàng đã về kho; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí | Must |
| FR-DLV-05 | Tra cứu lịch sử giao | Xem các lần giao do mình phụ trách | Must |
| FR-DLV-06 | Trả đơn chưa giao | Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ | Must |
| FR-LOY-01 | Tính và sử dụng điểm | 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn | Must |
| FR-LOY-02 | Quyết toán điểm | Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch | Must |
| FR-LOY-03 | Giải phóng điểm | Khi đơn hủy hoặc không giao được, bỏ giữ | Must |
| FR-LOY-04 | Xem điểm và lịch sử mua | Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh | Must |
| FR-SUP-01 | Tạo ticket | Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn | Must |
| FR-SUP-02 | Tự động phân công ticket | SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ | Must |
| FR-SUP-03 | Trao đổi hỗ trợ | Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát | Must |
| FR-SUP-04 | Giải quyết và đóng | Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng | Must |
| FR-SUP-05 | Tra cứu ticket | Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ | Must |
| FR-SUP-06 | Bàn giao ticket | Quản lý chuyển ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED sang nhân viên CSKH đang hoạt động và bật nhận việc; giữ trạng thái và lưu lịch sử | Must |
| FR-SUP-07 | Trạng thái nhận việc | Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý; sau mở khóa mặc định tắt nhận việc | Must |
| FR-REV-01 | Đánh giá đơn | Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa | Must |
| FR-REV-02 | Tra cứu phản hồi | Quản lý lọc hai loại riêng; CSKH xem đánh giá hỗ trợ của ticket mình phụ trách tại thời điểm đóng và đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng | Must |
| FR-REV-03 | Đánh giá hỗ trợ | Chủ ticket CLOSED gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn; một lần không sửa | Must |
| FR-STF-01 | Tạo và sửa nhân viên | Quản lý tạo/sửa tài khoản bốn nhóm nhân viên; không tạo quản lý khác | Must |
| FR-STF-02 | Khóa và mở khóa | Kiểm tra công việc còn phụ trách, cập nhật trạng thái và phiên | Must |
| FR-STF-03 | Tra cứu nhân viên | Xem danh sách bốn nhóm và trạng thái | Must |
| FR-RPT-01 | Thống kê hội viên | Chọn kỳ, xem đăng ký mới, hoạt động, mua lại | Must |
| FR-RPT-02 | Thống kê mua và đơn | Xem giá trị, số đơn, kênh, trạng thái, giao hàng | Must |
| FR-RPT-03 | Thống kê đánh giá và hỗ trợ | Tách đánh giá đơn và ticket; số sao, tỷ lệ, trạng thái, thời gian phản hồi/xử lý | Must |
| FR-RPT-04 | Thống kê điểm | Xem điểm cộng, dùng và lượng giữ tại thời điểm báo cáo | Should; bắt buộc cho Quality Gate F10 theo phê duyệt |
