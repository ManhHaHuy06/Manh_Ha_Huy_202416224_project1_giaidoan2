# M01–M28 · Báo cáo

GET /api/reports/operations. Chỉ quản lý. start/end dạng YYYY-MM-DD, [start,end) theo ngày Việt Nam; UI nhận ngày cuối bao gồm rồi cộng một. channel ALL/ONLINE/POS có tác dụng khi dữ liệu có kênh; M09 giữ hai tỷ trọng toàn kênh, M01/M02 và ticket không lọc kênh. M25 và M28 tại thời điểm xem. Mẫu số 0 trả null và UI N/A. Tổng rỗng là 0, riêng tổng tiền kiểu chuỗi. API thời lượng giây, UI đổi phút. M01 lịch sử chỉ tính hồ sơ có bằng chứng trước cuối kỳ, M02 dùng ngày thực; undatedProfiles và uncertainTotalProfiles cho biết phần thiếu. M05 90 ngày, M24 điểm cộng/dùng kỳ, M25 điểm đang giữ. API không có chuỗi thời gian.

| Field | Tên | Công thức | Kiểu |
| --- | --- | --- | --- |
| M01 | Tổng hội viên | Số hồ sơ đã tạo đến cuối kỳ | Số |
| M02 | Hội viên mới | Số hồ sơ tạo trong kỳ | Số |
| M03 | Hội viên hoạt động | Distinct customer_id của đơn hoàn thành trong kỳ | Số |
| M04 | Tỷ lệ mua lại | Hội viên có ≥2 đơn hoàn thành trong kỳ / M03 | Số hoặc null |
| M05 | Hội viên lâu không mua | Tại mốc cuối kỳ, đếm hội viên có đơn hoàn thành trước cửa sổ 90 ngày và không có đơn hoàn thành trong [cuối kỳ − 90 ngày, cuối kỳ). Chủ dự án đã duyệt cho F10. | Số |
| M06 | Giá trị mua | Tổng S−D−R của đơn hoàn thành trong kỳ, không phí giao | Chuỗi VND |
| M07 | Số giao dịch mua | Đếm đơn hoàn thành trong kỳ, gồm khách vãng lai | Số |
| M08 | Giá trị đơn TB | M06/M07 | Số hoặc null |
| M09 | Tỷ trọng kênh | M06 theo kênh / M06 toàn kênh | Object ONLINE/POS; số hoặc null |
| M10 | Tần suất mua hội viên | Số đơn hoàn thành có hội viên / M03 | Số hoặc null |
| M11 | Đơn phát sinh | Số đơn tạo trong kỳ | Số |
| M12 | Tỷ lệ hủy | Đơn tạo trong kỳ hiện CANCELLED / M11 | Số hoặc null |
| M13 | Tỷ lệ hoàn thành | Đơn tạo trong kỳ hiện COMPLETED / M11 | Số hoặc null |
| M14 | Giao thất bại cuối | Đơn tạo trong kỳ hiện DELIVERY_FAILED | Số |
| M15 | Thời gian giao | TB thời điểm giao thành công − thời điểm bắt đầu lần giao thành công; không gồm POS | Số hoặc null |
| M16 | Sao trung bình | TB sao của đánh giá tạo trong kỳ, tách loại đơn/hỗ trợ | Object orders/tickets; số hoặc null |
| M17 | Tỷ lệ tích cực | Đánh giá 4–5 sao / tổng đánh giá cùng loại tạo trong kỳ | Object orders/tickets; số hoặc null |
| M18 | Tỷ lệ tiêu cực | Đánh giá 1–2 sao / tổng đánh giá cùng loại tạo trong kỳ | Object orders/tickets; số hoặc null |
| M19 | Tỷ lệ đơn được đánh giá | Đơn hội viên hoàn thành trong kỳ có đánh giá tại thời điểm xem / số đơn hội viên hoàn thành trong kỳ | Số hoặc null |
| M20 | Ticket phát sinh | Ticket tạo trong kỳ | Số |
| M21 | Tỷ lệ giải quyết | Ticket tạo trong kỳ hiện RESOLVED/CLOSED / M20 | Số hoặc null |
| M22 | Phản hồi đầu | TB thời gian tin nhắn nhân viên đầu − tạo ticket; chỉ ticket tạo trong kỳ đã phản hồi | Số hoặc null |
| M23 | Thời gian giải quyết | TB thời gian RESOLVED cuối − tạo ticket, chỉ ticket tạo trong kỳ hiện RESOLVED/CLOSED | Số hoặc null |
| M24 | Điểm cộng/dùng | Tổng giao dịch EARN/SPEND trong kỳ, báo riêng | Object earned/spent |
| M25 | Điểm giữ | Tổng giữ còn hoạt động tại thời điểm xem, không phải dòng tiền trong kỳ | Số |
| M26 | Tỷ lệ ticket được đánh giá | Ticket đóng trong kỳ có đánh giá tại thời điểm xem / ticket đóng trong kỳ | Số hoặc null |
| M27 | Phí giao hàng | Tổng phí snapshot của đơn online hoàn thành trong kỳ, báo riêng M06 | Chuỗi VND |
| M28 | Ticket tồn đọng | Đếm theo OPEN/IN_PROGRESS/WAITING_CUSTOMER/RESOLVED tại thời điểm xem; RESOLVED chưa đóng vẫn tồn đọng | Object theo trạng thái |

[docs/13-metric-dictionary.md](18-source-documents/docs/13-metric-dictionary.md) · [SQL](18-source-documents/apps/api/src/reports/operations.sql.ts) · [UI](18-source-documents/apps/web/src/OperationalReports.tsx) · [Jest/Supertest](18-source-documents/apps/api/test/reports.test.ts) · [Playwright](18-source-documents/tests/e2e/reports.spec.ts)
