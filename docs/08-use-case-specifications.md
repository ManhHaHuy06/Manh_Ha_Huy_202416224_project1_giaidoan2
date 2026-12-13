# Đặc tả Use Case — V1.1

Đặc tả cấp nghiệp vụ; tiêu chí nghiệm thu chưa chạy. Đọc quy tắc liên miền và Dxx trước Plan.

## UC-AUTH-01 — Đăng nhập
- Tác nhân: ALL.
- Yêu cầu: FR-AUTH-01; quy tắc BR-AUTH-01.
- Kích hoạt: tác nhân yêu cầu thực hiện đăng nhập hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Nhập định danh và mật khẩu; kiểm tra tài khoản; tạo phiên theo vai trò.
- Luồng thay thế/ngoại lệ: Sai mật khẩu hoặc bị khóa: từ chối, không tiết lộ thông tin.
- Hậu điều kiện / nghiệm thu AT-AUTH-01: Tài khoản đúng vào đúng giao diện; tài khoản khóa không vào được.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-AUTH-02 — Đăng xuất
- Tác nhân: ALL.
- Yêu cầu: FR-AUTH-02; quy tắc BR-AUTH-01.
- Kích hoạt: tác nhân yêu cầu thực hiện đăng xuất hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Kết thúc phiên hiện tại.
- Luồng thay thế/ngoại lệ: Phiên hết hạn: trở về đăng nhập.
- Hậu điều kiện / nghiệm thu AT-AUTH-02: Phiên cũ không dùng được theo cơ chế đã chọn.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-AUTH-03 — Đổi mật khẩu
- Tác nhân: ALL.
- Yêu cầu: FR-AUTH-03; quy tắc BR-AUTH-01.
- Kích hoạt: tác nhân yêu cầu thực hiện đổi mật khẩu hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xác minh mật khẩu cũ, kiểm tra mật khẩu mới, cập nhật.
- Luồng thay thế/ngoại lệ: Sai mật khẩu cũ: không thay đổi.
- Hậu điều kiện / nghiệm thu AT-AUTH-03: Mật khẩu mới đăng nhập được; mật khẩu cũ không còn hợp lệ.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-MEM-01 — Đăng ký hội viên
- Tác nhân: PUBLIC.
- Yêu cầu: FR-MEM-01; quy tắc BR-MEM-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tên, điện thoại duy nhất, mật khẩu; không OTP; tạo ví 0 điểm.
- Luồng thay thế/ngoại lệ: Trùng số hoặc sai định dạng: từ chối; không có OTP.
- Hậu điều kiện / nghiệm thu AT-MEM-01: Tạo đúng một tài khoản, 0 điểm; không có bước OTP.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-MEM-02 — Quản lý hồ sơ
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-MEM-02; quy tắc BR-MEM-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Xem/sửa tên, email và ngày sinh tùy chọn; không đổi số điện thoại.
- Luồng thay thế/ngoại lệ: Đổi số hoặc truy cập hồ sơ khác: từ chối.
- Hậu điều kiện / nghiệm thu AT-MEM-02: Số điện thoại không đổi; tên hợp lệ cập nhật được.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-MEM-03 — Quản lý địa chỉ
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-MEM-03; quy tắc BR-MEM-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Thêm/sửa/xóa địa chỉ; chọn một trong ba phường phục vụ; lưu địa chỉ mặc định nếu có.
- Luồng thay thế/ngoại lệ: Thiếu trường hoặc phường ngoài danh mục: từ chối.
- Hậu điều kiện / nghiệm thu AT-MEM-03: Địa chỉ đơn cũ không đổi; chỉ ba phường được chọn.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-MEM-04 — Tra cứu hội viên
- Tác nhân: SUPPORT_STAFF,SUPPORT_MANAGER,CASHIER.
- Yêu cầu: FR-MEM-04; quy tắc BR-MEM-01.
- Kích hoạt: tác nhân yêu cầu thực hiện tra cứu hội viên hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Nhân viên tìm theo mã, tên hoặc số điện thoại theo quyền; thu ngân chỉ xác định hội viên.
- Luồng thay thế/ngoại lệ: Không có kết quả: trả danh sách rỗng.
- Hậu điều kiện / nghiệm thu AT-MEM-04: Thu ngân không thấy toàn bộ lịch sử; CSKH xem dữ liệu phục vụ hỗ trợ.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-MEM-05 — Khóa/mở khóa hội viên
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-MEM-05; quy tắc BR-MEM-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Quản lý ghi lý do, thu hồi phiên khi khóa; giữ lịch sử và xử lý nghĩa vụ đơn cũ.
- Luồng thay thế/ngoại lệ: Thiếu lý do hoặc sai quyền: từ chối.
- Hậu điều kiện / nghiệm thu AT-MEM-05: Khóa thu hồi phiên, không xóa lịch sử; mở khóa cho đăng nhập lại.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-INV-01 — Quản lý danh mục
- Tác nhân: INVENTORY_STAFF.
- Yêu cầu: FR-INV-01; quy tắc BR-INV-01.
- Kích hoạt: tác nhân yêu cầu thực hiện quản lý danh mục hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Tạo, sửa tên và trạng thái danh mục.
- Luồng thay thế/ngoại lệ: Trùng mã hoặc ngừng danh mục có sản phẩm đang bán: từ chối hoặc yêu cầu ngừng sản phẩm trước.
- Hậu điều kiện / nghiệm thu AT-INV-01: Danh mục nhất quán với sản phẩm.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-INV-02 — Quản lý sản phẩm
- Tác nhân: INVENTORY_STAFF.
- Yêu cầu: FR-INV-02; quy tắc BR-INV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng.
- Luồng thay thế/ngoại lệ: Trùng SKU/mã vạch, ngưỡng âm hoặc đơn vị không hợp lệ: từ chối.
- Hậu điều kiện / nghiệm thu AT-INV-02: Sản phẩm lưu đúng mã vạch và ngưỡng; không trùng.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-INV-03 — Cập nhật giá
- Tác nhân: INVENTORY_STAFF.
- Yêu cầu: FR-INV-03; quy tắc BR-INV-01.
- Kích hoạt: tác nhân yêu cầu thực hiện cập nhật giá hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Nhập giá mới và ghi thời điểm.
- Luồng thay thế/ngoại lệ: Giá âm hoặc quyền sai: từ chối.
- Hậu điều kiện / nghiệm thu AT-INV-03: Đơn cũ giữ nguyên giá.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-INV-04 — Biến động tồn
- Tác nhân: INVENTORY_STAFF.
- Yêu cầu: FR-INV-04; quy tắc BR-INV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động.
- Luồng thay thế/ngoại lệ: Thiếu lý do hoặc tồn sau giảm thấp hơn lượng giữ: từ chối.
- Hậu điều kiện / nghiệm thu AT-INV-04: Biến động đúng lượng và người thực hiện; xuất bán chỉ do hệ thống.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-INV-05 — Tra cứu tồn và lịch sử
- Tác nhân: INVENTORY_STAFF.
- Yêu cầu: FR-INV-05; quy tắc BR-INV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng.
- Luồng thay thế/ngoại lệ: Không có lịch sử: danh sách rỗng.
- Hậu điều kiện / nghiệm thu AT-INV-05: Tồn khả dụng bằng hiệu; cảnh báo hiện khi đạt hoặc dưới ngưỡng.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-PRD-01 — Tra cứu sản phẩm
- Tác nhân: PUBLIC,CASHIER.
- Yêu cầu: FR-PRD-01; quy tắc BR-PRD-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tìm tên, SKU, mã vạch; lọc danh mục; xem chi tiết và khả dụng.
- Luồng thay thế/ngoại lệ: Không có kết quả: hiển thị rỗng.
- Hậu điều kiện / nghiệm thu AT-PRD-01: Sản phẩm ngừng bán không xuất hiện công khai.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-PRO-01 — Quản lý chương trình
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-PRO-01; quy tắc BR-PRO-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tạo/sửa/kích hoạt/ngừng; giảm cố định hoặc %, giới hạn giảm, đơn tối thiểu, kênh, thời gian, lượt mỗi hội viên.
- Luồng thay thế/ngoại lệ: Điều kiện/giá trị/thời gian/lượt sai hoặc mức mới dưới lượt đã dùng + đang giữ của một hội viên: từ chối và giữ nguyên cấu hình.
- Hậu điều kiện / nghiệm thu AT-PRO-01: Chương trình hợp lệ; đơn cũ giữ snapshot; không ưu đãi khách vãng lai.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-PRO-02 — Tra cứu và chọn ưu đãi
- Tác nhân: CUSTOMER,CASHIER.
- Yêu cầu: FR-PRO-02; quy tắc BR-PRO-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ.
- Luồng thay thế/ngoại lệ: Khách vãng lai, hết lượt hoặc hết hiệu lực: không đủ điều kiện.
- Hậu điều kiện / nghiệm thu AT-PRO-02: Chỉ một ưu đãi; lượt đã dùng + giữ không vượt giới hạn.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-CART-01 — Quản lý giỏ
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-CART-01; quy tắc BR-CART-01.
- Kích hoạt: tác nhân yêu cầu thực hiện quản lý giỏ hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Thêm, sửa số lượng, xóa, xem tạm tính.
- Luồng thay thế/ngoại lệ: Sản phẩm ngừng bán hoặc số lượng sai: báo lỗi.
- Hậu điều kiện / nghiệm thu AT-CART-01: Giỏ phản ánh đúng lựa chọn, chưa phát sinh giao dịch. Xóa dòng cuối giữ cùng giỏ hoạt động với 0 dòng. Thêm sản phẩm dùng lại giỏ đó. Giỏ rỗng không được xác nhận thành đơn.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-ORD-01 — Đặt hàng
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-ORD-01; quy tắc BR-ORD-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận.
- Luồng thay thế/ngoại lệ: Ngoài ba phường, thiếu hàng/điểm/lượt, giá đổi: từ chối hoặc yêu cầu xác nhận lại.
- Hậu điều kiện / nghiệm thu AT-ORD-01: Phí server 15.000; tạo đúng trạng thái và giữ ba tài nguyên nguyên tử.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-ORD-02 — Theo dõi đơn
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-ORD-02; quy tắc BR-ORD-01.
- Kích hoạt: tác nhân yêu cầu thực hiện theo dõi đơn hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xem danh sách, chi tiết, lịch sử trạng thái của mình.
- Luồng thay thế/ngoại lệ: Đơn không thuộc khách: từ chối.
- Hậu điều kiện / nghiệm thu AT-ORD-02: Hiển thị độc lập đơn, thanh toán, vận chuyển.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-ORD-03 — Hủy đơn
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-ORD-03; quy tắc BR-ORD-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả.
- Luồng thay thế/ngoại lệ: ASSIGNED/SHIPPING hoặc trạng thái cuối: từ chối; tranh chấp nhận giao/hủy chỉ một thắng.
- Hậu điều kiện / nghiệm thu AT-ORD-03: Chờ giao không người phụ trách được hủy kể cả trả đơn/lỗi lần một; giải phóng đúng một lần, hoàn khoản thu.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-ORD-04 — Hết hạn thanh toán
- Tác nhân: SYSTEM.
- Yêu cầu: FR-ORD-04; quy tắc BR-ORD-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD.
- Luồng thay thế/ngoại lệ: Đã trả đúng hạn hoặc COD: không hủy; callback thu muộn: hoàn khoản thu.
- Hậu điều kiện / nghiệm thu AT-ORD-04: Tại 15 phút đơn trả trước chưa trả bị hủy, ba loại giữ được giải phóng.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-PAY-01 — Thanh toán online
- Tác nhân: CUSTOMER,SYSTEM.
- Yêu cầu: FR-PAY-01; quy tắc BR-PAY-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền.
- Luồng thay thế/ngoại lệ: Thất bại: thử lại trước hạn; kết quả muộn/đúp: xử lý theo BR-PAY-01. Với khoản thu dư riêng sau khoản hợp lệ, đơn vẫn hiển thị PAID và hiển thị tiến độ hoàn ở giao dịch dư.
- Hậu điều kiện / nghiệm thu AT-PAY-01: Không QR, đúng số tiền, không tạo hiệu ứng trùng; thành công đúng hạn chuyển chờ giao.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-PAY-02 — Ghi nhận COD
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-PAY-02; quy tắc BR-PAY-01.
- Kích hoạt: tác nhân yêu cầu thực hiện ghi nhận cod hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác.
- Luồng thay thế/ngoại lệ: Chưa thu đủ: không hoàn thành.
- Hậu điều kiện / nghiệm thu AT-PAY-02: Chỉ đơn COD được giao mới ghi nhận thu.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-PAY-03 — Hoàn tiền
- Tác nhân: SYSTEM.
- Yêu cầu: FR-PAY-03; quy tắc BR-PAY-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu.
- Luồng thay thế/ngoại lệ: Chưa thu: không hoàn; lỗi hoàn: lưu FAILED và thử lại cùng nghĩa vụ.
- Hậu điều kiện / nghiệm thu AT-PAY-03: Hoàn toàn bộ số đã thu gồm 15.000 phí nếu có, không hoàn hai lần. Khi có khoản hợp lệ còn hiệu lực, hoàn đủ khoản dư riêng và giữ PAID cùng tiến trình giao hiện tại.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-POS-01 — Lập đơn tại quầy
- Tác nhân: CASHIER.
- Yêu cầu: FR-POS-01; quy tắc BR-POS-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm.
- Luồng thay thế/ngoại lệ: Không hội viên: không cho ưu đãi/điểm; thiếu xác nhận dùng điểm: từ chối.
- Hậu điều kiện / nghiệm thu AT-POS-01: Giỏ POS đúng giá, ghi sự đồng ý và mã thu ngân nếu dùng điểm.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-POS-02 — Thanh toán tại quầy
- Tác nhân: CASHIER.
- Yêu cầu: FR-POS-02; quy tắc BR-POS-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0.
- Luồng thay thế/ngoại lệ: Thiếu tài nguyên hoặc thanh toán lỗi: không hoàn thành; giải phóng sau đối soát.
- Hậu điều kiện / nghiệm thu AT-POS-02: Tiền mặt/chuyển khoản mô phỏng, phí 0; đúng một quyết toán và hóa đơn. Tại mốc 15 phút từ khi bắt đầu thanh toán và giữ thành công, kết quả chưa rõ chuyển Chờ đối soát, giữ tài nguyên và chặn thu lại. Chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt theo số tiền thực nhận của đúng giao dịch. Sai người hoặc tài khoản khóa không thay đổi trạng thái và tài nguyên. Đối soát chuyển khoản mô phỏng theo kết quả cuối của đúng lần thu. Thiếu căn cứ tiếp tục Chờ đối soát. Xác nhận chưa thu kết thúc lần thu và giải phóng ngay tồn, điểm, lượt đúng một lần. Thử lại kiểm tra lại điều kiện hiện hành và tạo lần thu mới sau khi giữ thành công. Khoản chuyển khoản mô phỏng thành công đến muộn sau khi đóng được hoàn riêng đủ một lần, giữ nguyên lần thu mới và không tạo hóa đơn.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-POS-03 — Tra cứu hóa đơn
- Tác nhân: CASHIER.
- Yêu cầu: FR-POS-03; quy tắc BR-POS-01.
- Kích hoạt: tác nhân yêu cầu thực hiện tra cứu hóa đơn hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Thu ngân xem giao dịch mình lập và chi tiết.
- Luồng thay thế/ngoại lệ: Không thuộc phạm vi: từ chối.
- Hậu điều kiện / nghiệm thu AT-POS-03: Hóa đơn khớp đơn đã hoàn thành.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-DLV-01 — Nhận đơn giao
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-DLV-01; quy tắc BR-DLV-01.
- Kích hoạt: tác nhân yêu cầu thực hiện nhận đơn giao hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền.
- Luồng thay thế/ngoại lệ: Hai người nhận đồng thời: một người thành công.
- Hậu điều kiện / nghiệm thu AT-DLV-01: Đơn có đúng một người phụ trách.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-DLV-02 — Bắt đầu giao
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-DLV-02; quy tắc BR-DLV-01.
- Kích hoạt: tác nhân yêu cầu thực hiện bắt đầu giao hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Người phụ trách xác nhận bắt đầu.
- Luồng thay thế/ngoại lệ: Đơn không được giao cho mình: từ chối.
- Hậu điều kiện / nghiệm thu AT-DLV-02: Ghi thời điểm bắt đầu.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-DLV-03 — Xác nhận giao thành công
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-DLV-03; quy tắc BR-DLV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần.
- Luồng thay thế/ngoại lệ: Sai người hoặc COD chưa đủ tiền: từ chối.
- Hậu điều kiện / nghiệm thu AT-DLV-03: Hoàn thành một lần; tồn/điểm/lượt đúng; lưu thời gian giao.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-DLV-04 — Xác nhận giao thất bại
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-DLV-04; quy tắc BR-DLV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Ghi lý do và xác nhận hàng đã về kho; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí.
- Luồng thay thế/ngoại lệ: Sai người, thiếu lý do, lần giao không hoạt động: từ chối.
- Hậu điều kiện / nghiệm thu AT-DLV-04: Hàng chưa về kho thì từ chối, giữ nguyên trạng thái và tài nguyên. Lần một về hàng chờ giữ tài nguyên; lần hai kết thúc và hoàn toàn bộ khoản thu.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-DLV-05 — Tra cứu lịch sử giao
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-DLV-05; quy tắc BR-DLV-01.
- Kích hoạt: tác nhân yêu cầu thực hiện tra cứu lịch sử giao hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xem các lần giao do mình phụ trách.
- Luồng thay thế/ngoại lệ: Không thuộc mình: từ chối.
- Hậu điều kiện / nghiệm thu AT-DLV-05: Lịch sử giữ nguyên kết quả từng lần.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-DLV-06 — Trả đơn chưa giao
- Tác nhân: DELIVERY_STAFF.
- Yêu cầu: FR-DLV-06; quy tắc BR-DLV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ.
- Luồng thay thế/ngoại lệ: Đã bắt đầu giao hoặc sai người: từ chối.
- Hậu điều kiện / nghiệm thu AT-DLV-06: Trả về READY_FOR_DELIVERY, không tăng số lần; khách có thể hủy.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-LOY-01 — Tính và sử dụng điểm
- Tác nhân: CUSTOMER,CASHIER,SYSTEM.
- Yêu cầu: FR-LOY-01; quy tắc BR-LOY-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn.
- Luồng thay thế/ngoại lệ: Thiếu điểm, dưới 100 hoặc vượt 20% sau khuyến mãi: từ chối.
- Hậu điều kiện / nghiệm thu AT-LOY-01: Giảm đúng 100 VNĐ/điểm; không vượt điểm khả dụng, không giảm phí giao.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-LOY-02 — Quyết toán điểm
- Tác nhân: SYSTEM.
- Yêu cầu: FR-LOY-02; quy tắc BR-LOY-01.
- Kích hoạt: tác nhân yêu cầu thực hiện quyết toán điểm hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch.
- Luồng thay thế/ngoại lệ: Sự kiện lặp: không đổi số dư lần hai.
- Hậu điều kiện / nghiệm thu AT-LOY-02: Số dư khớp sổ và không âm.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-LOY-03 — Giải phóng điểm
- Tác nhân: SYSTEM.
- Yêu cầu: FR-LOY-03; quy tắc BR-LOY-01.
- Kích hoạt: tác nhân yêu cầu thực hiện giải phóng điểm hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Khi đơn hủy hoặc không giao được, bỏ giữ.
- Luồng thay thế/ngoại lệ: Sự kiện lặp: không giải phóng thêm.
- Hậu điều kiện / nghiệm thu AT-LOY-03: Điểm khả dụng trở về đúng giá trị.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-LOY-04 — Xem điểm và lịch sử mua
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-LOY-04; quy tắc BR-LOY-01.
- Kích hoạt: tác nhân yêu cầu thực hiện xem điểm và lịch sử mua hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh.
- Luồng thay thế/ngoại lệ: Không có dữ liệu: hiển thị 0/rỗng.
- Hậu điều kiện / nghiệm thu AT-LOY-04: Khách chỉ thấy dữ liệu của mình.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-SUP-01 — Tạo ticket
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-SUP-01; quy tắc BR-SUP-01.
- Kích hoạt: tác nhân yêu cầu thực hiện tạo ticket hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn.
- Luồng thay thế/ngoại lệ: Đơn của người khác hoặc nội dung trống: từ chối.
- Hậu điều kiện / nghiệm thu AT-SUP-01: Ticket OPEN có tin nhắn đầu.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-SUP-02 — Tự động phân công ticket
- Tác nhân: SYSTEM.
- Yêu cầu: FR-SUP-02; quy tắc BR-SUP-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ.
- Luồng thay thế/ngoại lệ: Không có nhân viên đủ điều kiện: OPEN chờ; cạnh tranh phân công xử lý nguyên tử.
- Hậu điều kiện / nghiệm thu AT-SUP-02: Chọn tải thấp nhất gồm RESOLVED; bằng tải D06; không giới hạn.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-SUP-03 — Trao đổi hỗ trợ
- Tác nhân: CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER (đọc).
- Yêu cầu: FR-SUP-03; quy tắc BR-SUP-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát.
- Luồng thay thế/ngoại lệ: Sai chủ thể, ticket đã đóng hoặc tệp đính kèm: từ chối.
- Hậu điều kiện / nghiệm thu AT-SUP-03: Chỉ văn bản, đúng thứ tự, quản lý chỉ đọc.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-SUP-04 — Giải quyết và đóng
- Tác nhân: CUSTOMER,SUPPORT_STAFF.
- Yêu cầu: FR-SUP-04; quy tắc BR-SUP-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng.
- Luồng thay thế/ngoại lệ: Thiếu kết quả, khách chưa xác nhận hoặc sai trạng thái: không đóng.
- Hậu điều kiện / nghiệm thu AT-SUP-04: RESOLVED giữ nguyên vô thời hạn khi chưa xác nhận; khách đóng hoặc yêu cầu xử lý lại.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-SUP-05 — Tra cứu ticket
- Tác nhân: CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER.
- Yêu cầu: FR-SUP-05; quy tắc BR-SUP-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ.
- Luồng thay thế/ngoại lệ: Sai phạm vi: từ chối.
- Hậu điều kiện / nghiệm thu AT-SUP-05: Nhân viên chỉ xem ticket phụ trách; quản lý xem cả hàng chờ và RESOLVED.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-SUP-06 — Bàn giao ticket
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-SUP-06; quy tắc BR-SUP-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Quản lý chuyển ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED sang nhân viên CSKH đang hoạt động và bật nhận việc; giữ trạng thái và lưu lịch sử.
- Luồng thay thế/ngoại lệ: Ticket OPEN, CLOSED, chưa có người phụ trách hoặc nhân viên đích không đủ điều kiện: từ chối. Phân công đầu tiên của ticket OPEN do hệ thống thực hiện.
- Hậu điều kiện / nghiệm thu AT-SUP-06: Một người phụ trách, lịch sử chuyển giao còn, không đổi trạng thái tùy tiện.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-SUP-07 — Trạng thái nhận việc
- Tác nhân: SUPPORT_STAFF.
- Yêu cầu: FR-SUP-07; quy tắc BR-SUP-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý.
- Luồng thay thế/ngoại lệ: Tài khoản bị khóa: từ chối.
- Hậu điều kiện / nghiệm thu AT-SUP-07: UNAVAILABLE không nhận mới nhưng xử lý ticket cũ; AVAILABLE kích hoạt thử phân công hàng chờ. Sau mở khóa giữ UNAVAILABLE tới khi nhân viên tự bật lại.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-REV-01 — Đánh giá đơn
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-REV-01; quy tắc BR-REV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa.
- Luồng thay thế/ngoại lệ: Sai chủ, chưa hoàn thành, quá hạn, đã đánh giá hoặc sao ngoài 1–5: từ chối.
- Hậu điều kiện / nghiệm thu AT-REV-01: Một đánh giá không sửa trong 30 ngày từ hoàn thành.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-REV-02 — Tra cứu phản hồi
- Tác nhân: SUPPORT_STAFF,SUPPORT_MANAGER.
- Yêu cầu: FR-REV-02; quy tắc BR-REV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Quản lý lọc đánh giá đơn và hỗ trợ riêng. CSKH chỉ đọc đánh giá hỗ trợ nếu phụ trách ticket tại thời điểm đóng. CSKH chỉ đọc đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách tại thời điểm đóng.
- Luồng thay thế/ngoại lệ: Sai quyền hoặc bộ lọc không hợp lệ: từ chối.
- Hậu điều kiện / nghiệm thu AT-REV-02: Tách hai loại đánh giá, không công khai cho khách khác.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-REV-03 — Đánh giá hỗ trợ
- Tác nhân: CUSTOMER.
- Yêu cầu: FR-REV-03; quy tắc BR-REV-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Chủ ticket CLOSED gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn; một lần không sửa.
- Luồng thay thế/ngoại lệ: Sai chủ, chưa đóng, quá hạn hoặc đã đánh giá: từ chối.
- Hậu điều kiện / nghiệm thu AT-REV-03: Một đánh giá hỗ trợ 1–5 sao trong 30 ngày từ đóng; không sửa.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-STF-01 — Tạo và sửa nhân viên
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-STF-01; quy tắc BR-STF-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Quản lý tạo/sửa tài khoản bốn nhóm nhân viên; không tạo quản lý khác.
- Luồng thay thế/ngoại lệ: Vai trò quản lý hoặc trùng định danh: từ chối.
- Hậu điều kiện / nghiệm thu AT-STF-01: Tạo được cả bốn nhóm nhân viên, không tạo quản lý.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-STF-02 — Khóa và mở khóa
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-STF-02; quy tắc BR-STF-01.
- Kích hoạt: tác nhân yêu cầu thực hiện khóa và mở khóa hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Kiểm tra công việc còn phụ trách, cập nhật trạng thái và phiên.
- Luồng thay thế/ngoại lệ: Còn đơn/ticket: từ chối khóa cho đến khi bàn giao hoặc hoàn tất. D07-A đưa tình huống khẩn cấp ra ngoài ứng dụng.
- Hậu điều kiện / nghiệm thu AT-STF-02: Không mất lịch sử, phiên khóa không còn truy cập.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-STF-03 — Tra cứu nhân viên
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-STF-03; quy tắc BR-STF-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Xem danh sách bốn nhóm và trạng thái.
- Luồng thay thế/ngoại lệ: Sai quyền: từ chối.
- Hậu điều kiện / nghiệm thu AT-STF-03: Danh sách đủ bốn nhóm.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-RPT-01 — Thống kê hội viên
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-RPT-01; quy tắc BR-RPT-01.
- Kích hoạt: tác nhân yêu cầu thực hiện thống kê hội viên hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Chọn kỳ, xem đăng ký mới, hoạt động, mua lại.
- Luồng thay thế/ngoại lệ: Không dữ liệu: 0 hoặc N/A theo từ điển.
- Hậu điều kiện / nghiệm thu AT-RPT-01: Đếm hội viên duy nhất.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-RPT-02 — Thống kê mua và đơn
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-RPT-02; quy tắc BR-RPT-01.
- Kích hoạt: tác nhân yêu cầu thực hiện thống kê mua và đơn hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xem giá trị, số đơn, kênh, trạng thái, giao hàng.
- Luồng thay thế/ngoại lệ: Mẫu số 0: N/A.
- Hậu điều kiện / nghiệm thu AT-RPT-02: Đối chiếu được dữ liệu nguồn.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.

## UC-RPT-03 — Thống kê đánh giá và hỗ trợ
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-RPT-03; quy tắc BR-RPT-01.
- Tiền điều kiện: đúng quyền, đối tượng và trạng thái; PUBLIC/SYSTEM theo ma trận.
- Luồng chính: Tách đánh giá đơn và ticket; số sao, tỷ lệ, trạng thái, thời gian phản hồi/xử lý.
- Luồng thay thế/ngoại lệ: Không dữ liệu: 0 hoặc N/A.
- Hậu điều kiện / nghiệm thu AT-RPT-03: Tách số sao đơn/hỗ trợ, số ticket và thời gian theo từ điển.
- Khi thất bại: không ghi hiệu ứng thành công; đối soát khoản thu nếu phát sinh.

## UC-RPT-04 — Thống kê điểm
- Tác nhân: SUPPORT_MANAGER.
- Yêu cầu: FR-RPT-04; quy tắc BR-RPT-01.
- Kích hoạt: tác nhân yêu cầu thực hiện thống kê điểm hoặc sự kiện nghiệp vụ tương ứng.
- Luồng chính: Xem điểm cộng, dùng và lượng giữ tại thời điểm báo cáo.
- Luồng thay thế/ngoại lệ: Không dữ liệu: 0.
- Hậu điều kiện / nghiệm thu AT-RPT-04: Đối chiếu sổ điểm.
- Khi thất bại: không ghi nhận hiệu ứng nghiệp vụ thành công; lưu lỗi có thể truy vết nếu cần.
