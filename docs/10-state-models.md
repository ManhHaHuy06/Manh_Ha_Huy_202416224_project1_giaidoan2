# Mô hình trạng thái — V1.1

Không đồng nhất trạng thái Order, PaymentAttempt, Refund, Delivery và Ticket. Chuyển đổi ngoài bảng bị từ chối.

| Đối tượng | Từ | Sang | Điều kiện / hiệu ứng |
|---|---|---|---|
| Order online | mới | PENDING_PAYMENT | trả trước; giữ hàng/điểm/lượt; hạn 15 phút từ tạo |
| Order online | mới | READY_FOR_DELIVERY | COD hợp lệ; giữ tài nguyên |
| Order | PENDING_PAYMENT | READY_FOR_DELIVERY | thanh toán thành công trước hạn |
| Order | PENDING_PAYMENT | CANCELLED | chủ đơn hủy hoặc hết hạn; giải phóng; hoàn nếu thu ngoại lệ |
| Order | READY_FOR_DELIVERY | CANCELLED | chủ đơn hủy khi không người phụ trách, kể cả sau trả đơn/giao lỗi lần một; hoàn nếu đã thu |
| Order | READY_FOR_DELIVERY | ASSIGNED | nhân viên nhận độc quyền |
| Order | ASSIGNED | READY_FOR_DELIVERY | người nhận trả đơn trước bắt đầu, ghi lý do |
| Order | ASSIGNED | SHIPPING | người nhận bắt đầu giao; tăng số lần giao |
| Order | SHIPPING | READY_FOR_DELIVERY | lỗi lần một; ghi lý do, xác nhận hàng đã về kho, giữ tài nguyên |
| Order | SHIPPING | DELIVERY_FAILED | lỗi lần hai; xác nhận hàng đã về kho, giải phóng, hoàn toàn bộ khoản đã thu |
| Order | SHIPPING | COMPLETED | giao thành công và trả đủ; quyết toán nguyên tử |
| Order POS | mới | COMPLETED | thanh toán thành công và quyết toán; bản nháp POS/lần thanh toán riêng không phải đơn online |
| Delivery | WAITING | ASSIGNED | nhận độc quyền |
| Delivery | ASSIGNED | WAITING | trả trước bắt đầu; xóa người phụ trách hiện tại, lưu lịch sử |
| Delivery | ASSIGNED | IN_TRANSIT | đúng người; tính một lần giao |
| Delivery | IN_TRANSIT | DELIVERED / FAILED | kết quả; lỗi có lý do; nếu lỗi lần một tạo lần giao chờ thứ hai |
| Delivery | WAITING | CANCELLED | hủy đơn chưa có người phụ trách |
| PaymentAttempt | PENDING | SUCCEEDED / FAILED | kết quả mô phỏng, không QR |
| Refund | PENDING | SUCCEEDED / FAILED | hoàn toàn bộ khoản thu |
| Refund | FAILED | PENDING | thử lại cùng nghĩa vụ hoàn |
| Ticket | OPEN | IN_PROGRESS | hệ thống tự phân công Least Workload |
| Ticket | IN_PROGRESS | WAITING_CUSTOMER / RESOLVED | chờ thông tin hoặc ghi kết quả |
| Ticket | WAITING_CUSTOMER | IN_PROGRESS | khách phản hồi |
| Ticket | RESOLVED | IN_PROGRESS / CLOSED | chỉ khách yêu cầu xử lý lại hoặc xác nhận đóng |

Order COMPLETED/CANCELLED/DELIVERY_FAILED là cuối. Thanh toán tổng hợp UNPAID, PENDING, PAID, FAILED, REFUND_PENDING, REFUND_FAILED, REFUNDED; không ghi đè lần thử cũ. Thời điểm server xác nhận thanh toán phải < deadline; tại deadline hết hạn; xử lý cạnh tranh hủy/thanh toán/nhận đơn nguyên tử. Thu đến muộn ghi khoản ngoại lệ và hoàn, không phục hồi đơn. Khi khoản hợp lệ còn hiệu lực, việc hoàn khoản dư được theo dõi theo từng khoản thu và trạng thái tổng hợp vẫn PAID (F05-PAY-A). Khi trả đơn hoặc giao lỗi đầu, không có người phụ trách hiện tại; khách được hủy. Khi đang ASSIGNED/SHIPPING thì không.

Ticket CLOSED cuối, không tự đóng. RESOLVED vẫn tính tải. Quản lý chỉ chuyển giao ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED. Giữ nguyên trạng thái và lưu lịch sử. OPEN không có người phụ trách; hàng chờ FIFO được thử lại khi nhân viên đủ điều kiện. AVAILABLE là điều kiện nhận lần đầu hoặc nhận bàn giao. Tắt nhận việc không ảnh hưởng quyền xử lý ticket đang phụ trách. Sau mở khóa CSKH ở UNAVAILABLE cho tới khi tự bật nhận việc. Không giới hạn tải. Khách khóa không đóng được ticket cho đến mở khóa; không thay đổi C14.

Giữ tài nguyên: HELD → CONSUMED khi hoàn thành hoặc RELEASED khi hủy/thất bại cuối. Không chuyển lần hai. POS xác nhận chưa thu thì đóng lần thu và giải phóng tài nguyên ngay. Lần thu mới kiểm tra lại giá và giữ nguồn lực theo điều kiện hiện hành; tại mốc 15 phút từ khi bắt đầu thanh toán và giữ thành công, POS còn chưa rõ kết quả chuyển Chờ đối soát, tiếp tục giữ và chặn thu lại (D11). Khoản chuyển khoản mô phỏng tới sau khi đóng lần thu do xác nhận chưa thu được hoàn riêng toàn bộ một lần, không mở lại lần thu hoặc tạo hóa đơn.
