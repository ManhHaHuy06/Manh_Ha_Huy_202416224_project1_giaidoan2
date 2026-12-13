# Từ điển chỉ số
Kỳ [start,end), múi giờ D08. Bộ lọc kênh áp dụng khi có dữ liệu kênh. Mẫu số 0 trả N/A, số đếm rỗng trả 0. Báo cáo hoạt động theo thời điểm sự kiện; báo cáo cohort đơn theo ngày tạo và trạng thái tại thời điểm xem.

| ID | Chỉ số | Định nghĩa |
|---|---|---|
| M01 | Tổng hội viên | Số hồ sơ đã tạo đến cuối kỳ |
| M02 | Hội viên mới | Số hồ sơ tạo trong kỳ |
| M03 | Hội viên hoạt động | Distinct customer_id của đơn hoàn thành trong kỳ |
| M04 | Tỷ lệ mua lại | Hội viên có ≥2 đơn hoàn thành trong kỳ / M03 |
| M05 | Hội viên lâu không mua | Tại mốc cuối kỳ, đếm hội viên có đơn hoàn thành trước cửa sổ 90 ngày và không có đơn hoàn thành trong [cuối kỳ − 90 ngày, cuối kỳ). Chủ dự án đã duyệt cho F10. |
| M06 | Giá trị mua | Tổng S−D−R của đơn hoàn thành trong kỳ, không phí giao |
| M07 | Số giao dịch mua | Đếm đơn hoàn thành trong kỳ, gồm khách vãng lai |
| M08 | Giá trị đơn TB | M06/M07 |
| M09 | Tỷ trọng kênh | M06 theo kênh / M06 toàn kênh |
| M10 | Tần suất mua hội viên | Số đơn hoàn thành có hội viên / M03 |
| M11 | Đơn phát sinh | Số đơn tạo trong kỳ |
| M12 | Tỷ lệ hủy | Đơn tạo trong kỳ hiện CANCELLED / M11 |
| M13 | Tỷ lệ hoàn thành | Đơn tạo trong kỳ hiện COMPLETED / M11 |
| M14 | Giao thất bại cuối | Đơn tạo trong kỳ hiện DELIVERY_FAILED |
| M15 | Thời gian giao | TB thời điểm giao thành công − thời điểm bắt đầu lần giao thành công; không gồm POS |
| M16 | Sao trung bình | TB sao của đánh giá tạo trong kỳ, tách loại đơn/hỗ trợ |
| M17 | Tỷ lệ tích cực | Đánh giá 4–5 sao / tổng đánh giá cùng loại tạo trong kỳ |
| M18 | Tỷ lệ tiêu cực | Đánh giá 1–2 sao / tổng đánh giá cùng loại tạo trong kỳ |
| M19 | Tỷ lệ đơn được đánh giá | Đơn hội viên hoàn thành trong kỳ có đánh giá tại thời điểm xem / số đơn hội viên hoàn thành trong kỳ |
| M20 | Ticket phát sinh | Ticket tạo trong kỳ |
| M21 | Tỷ lệ giải quyết | Ticket tạo trong kỳ hiện RESOLVED/CLOSED / M20 |
| M22 | Phản hồi đầu | TB thời gian tin nhắn nhân viên đầu − tạo ticket; chỉ ticket tạo trong kỳ đã phản hồi |
| M23 | Thời gian giải quyết | TB thời gian RESOLVED cuối − tạo ticket, chỉ ticket tạo trong kỳ hiện RESOLVED/CLOSED |
| M24 | Điểm cộng/dùng | Tổng giao dịch EARN/SPEND trong kỳ, báo riêng |
| M25 | Điểm giữ | Tổng giữ còn hoạt động tại thời điểm xem, không phải dòng tiền trong kỳ |
| M26 | Tỷ lệ ticket được đánh giá | Ticket đóng trong kỳ có đánh giá tại thời điểm xem / ticket đóng trong kỳ |
| M27 | Phí giao hàng | Tổng phí snapshot của đơn online hoàn thành trong kỳ, báo riêng M06 |
| M28 | Ticket tồn đọng | Đếm theo OPEN/IN_PROGRESS/WAITING_CUSTOMER/RESOLVED tại thời điểm xem; RESOLVED chưa đóng vẫn tồn đọng |

Ví dụ: 200 đánh giá với 110×5,45×4,20×3,15×2,10×1 cho trung bình 4,15; tích cực 77,5%, tiêu cực 12,5%.

Không RFM, phân hạng hay cá nhân hóa.
