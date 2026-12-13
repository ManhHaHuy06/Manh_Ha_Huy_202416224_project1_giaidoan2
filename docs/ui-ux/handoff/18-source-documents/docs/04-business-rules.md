# Quy tắc nghiệp vụ — V1.1

| ID | Quy tắc |
|---|---|
| BR-AUTH-01 | Tài khoản hoạt động mới được xác thực; server kiểm tra quyền và sở hữu; hash mật khẩu, thu hồi phiên khi khóa; không OTP, không quên mật khẩu; đổi mật khẩu cần mật khẩu cũ. |
| BR-MEM-01 | Điện thoại chuẩn hóa duy nhất, không đổi; mã hội viên duy nhất, một hạng, điểm ban đầu 0; chỉ chủ sửa hồ sơ; quản lý khóa/mở khóa có lý do, giữ lịch sử và nghĩa vụ cũ. |
| BR-INV-01 | SKU/mã vạch duy nhất; đơn vị nguyên; giá VNĐ không âm; tồn ghi sổ ≥ tồn giữ ≥ 0; bổ sung, điều chỉnh có lý do, xuất bán tự động; cảnh báo khả dụng ≤ ngưỡng riêng; không xóa sản phẩm đã tham chiếu. |
| BR-PRD-01 | Chỉ sản phẩm đang bán được mua mới; kiểm tra lại giá/tồn khi xác nhận; đơn cũ không đổi. |
| BR-PRO-01 | Chỉ hội viên; tối đa một chương trình; điều kiện tiền hàng trước giảm, kênh, thời gian, đối tượng hội viên, lượt; giảm cố định hoặc % có trần; giữ lượt tại xác nhận/checkout POS; đã dùng + đang giữ không vượt giới hạn; từ chối hạ giới hạn dưới tổng này của bất kỳ hội viên nào (F04-A); hoàn lượt khi hủy/thất bại cuối; quyết toán khi hoàn thành; snapshot không hồi tố. |
| BR-CART-01 | Giỏ không giữ hàng; số lượng nguyên dương; giá và tồn kiểm tra lại lúc checkout. |
| BR-ORD-01 | Đơn ít nhất một dòng; online bắt buộc hội viên và địa chỉ ba phường; xác nhận tự động; giữ hàng/điểm/lượt nguyên tử; trả trước hết hạn 15 phút, COD không; hủy khi PENDING_PAYMENT hoặc READY_FOR_DELIVERY không có người phụ trách; không sửa đơn đã xác nhận. |
| BR-SHP-01 | Chỉ phường Hoàng Mai, Hai Bà Trưng, Đống Đa, Hà Nội; kiểm tra server; snapshot người nhận, điện thoại, phường, địa chỉ chi tiết; phí 15.000 online, 0 POS; không miễn phí, không đơn tối thiểu, không giảm phí bằng điểm/khuyến mãi. |
| BR-PAY-01 | Mô phỏng không QR; không tiền thật; tối đa một thanh toán thành công được chấp nhận; đúng số tiền; thử lại trong hạn; thu đến muộn không phục hồi đơn, hoàn khoản thu ngoại lệ; khi khoản hợp lệ còn hiệu lực, giữ PAID và hiển thị hoàn khoản dư ở giao dịch riêng (F05-PAY-A); hoàn toàn bộ khoản đã thu gồm phí giao, không hoàn khoản chưa thu; chống lặp. |
| BR-POS-01 | Khách vãng lai được mua nhưng không ưu đãi/điểm; hội viên xác nhận dùng điểm bằng lời, thu ngân ghi nhận; tiền mặt/chuyển khoản mô phỏng; giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0. |
| BR-DLV-01 | Nhân viên tự nhận độc quyền; chỉ người phụ trách cập nhật; trả đơn trước bắt đầu có lý do, không tính lần giao; tối đa hai lần bắt đầu giao; chỉ xác nhận lỗi sau khi hàng về kho; lỗi lần một về hàng chờ không thêm phí, lỗi lần hai kết thúc; COD phải thu đủ khi giao thành công; bàn giao COD ngoài hệ thống. |
| BR-LOY-01 | 10.000 VNĐ tiền hàng thực trả = 1 điểm, làm tròn xuống; không tính phí; 1 điểm = 100 VNĐ, tối thiểu 100 nếu dùng, tối đa 20% sau khuyến mãi; không hết hạn; giữ khi xác nhận, trừ/cộng khi hoàn thành, giải phóng khi hủy/thất bại cuối; không sửa điểm thủ công. |
| BR-SUP-01 | Ticket của hội viên, đơn liên quan của mình; chỉ văn bản; một nhân viên phụ trách; tự phân công Least Workload không giới hạn; ACTIVE/AVAILABLE; bằng tải theo D06; hàng chờ nếu không có; quản lý chuyển giao; chỉ khách đóng sau RESOLVED; khách có thể yêu cầu xử lý lại trước đóng. |
| BR-REV-01 | Chủ đơn COMPLETED hoặc chủ ticket CLOSED được đánh giá riêng từng đối tượng một lần, 1–5 sao, nhận xét tùy chọn, trong 30 ngày; không chỉnh sửa; nội bộ. |
| BR-STF-01 | Quản lý tạo/sửa/khóa/mở khóa bốn nhóm nhân viên; không tạo quản lý khác; giữ lịch sử; bàn giao/hoàn tất công việc trước khóa thông thường; khóa khẩn cấp xử lý ngoài ứng dụng theo D07-A. |
| BR-RPT-01 | Chỉ quản lý; thống kê cơ bản theo từ điển; không chia 0; lọc kỳ và kênh khi phù hợp; tách đánh giá đơn/hỗ trợ. |

## Công thức và bất biến
S = tổng số lượng × giá snapshot. D = giảm chương trình hợp lệ, 0 ≤ D ≤ S, giảm % làm tròn xuống VNĐ (D03). B = điểm khả dụng. Pmax = min(B, floor((S−D)/500)). Pused = 0 hoặc số nguyên từ 100 đến Pmax. R = 100 × Pused. F = 15.000 online hoặc 0 POS. T = S − D − R + F. Pearned = floor((S−D−R)/10000) nếu có hội viên, ngược lại 0.

Tồn khả dụng = tồn ghi sổ − tồn giữ; điểm khả dụng = số dư − điểm giữ. Cả hai không âm. Khi hoàn thành: trừ tồn ghi sổ và bỏ giữ; trừ điểm dùng, bỏ giữ và cộng điểm mới; chuyển lượt giữ sang đã dùng. Khi hủy/thất bại cuối: giải phóng ba loại giữ, không cộng điểm; hoàn khoản đã thu. Lần giao lỗi đầu giữ nguyên tài nguyên. POS quyết toán nguyên tử tương đương. Mọi hiệu ứng theo đơn/sự kiện duy nhất, không ghi trùng.

Lịch sử mua chỉ gồm COMPLETED; đơn hủy vẫn trong lịch sử đơn. Không trả hàng sau hoàn thành. Không sửa lịch sử vì giá, địa chỉ hoặc ưu đãi hiện tại thay đổi. Các thao tác cạnh tranh kiểm tra/cập nhật nguyên tử; sự kiện tiền có định danh và đối soát an toàn. Nhật ký chứa chủ thể, thời điểm, đối tượng, lý do khi cần; không lưu bí mật. Không trung tâm thông báo; hiển thị trạng thái và cảnh báo tồn ngay trên trang tương ứng.
