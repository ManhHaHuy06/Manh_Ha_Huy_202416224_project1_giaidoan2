# Báo cáo hoạt động — đặc tả trình bày M01–M28

Chỉ dùng GET `/api/reports/operations`. Không gọi API mới; không tạo chuỗi thời gian, trend, so sánh kỳ trước, doanh số theo ngày, top sản phẩm, dự báo hoặc funnel từ các tổng. Tabs dùng cùng response, không phát sinh request mỗi lần đổi tab. Header cho biết kỳ đã áp dụng (không lấy trực tiếp draft filter), channel, viewedAt. Nguồn: handoff/11-reporting-metrics.md, OperationalReports.tsx, reports/operations.sql.ts.

- Desktop: 5 tab duy nhất theo nhóm. Mặc định Bán hàng & giao hàng, không KPI tổng quan lặp. Mỗi tab có tối đa 3–4 KPI chính trên hàng đầu, phần còn lại là bảng/charts có nhãn. Không lặp tất cả KPI trong một cuộn dài.
- M09: thanh ngang hai màu có label Online/POS; nếu null, hiển thị N/A, không biến thành 0; cả hai tỷ trọng toàn kênh ngay cả khi chọn một kênh. Không dùng M12+M13 để vẽ pie 100% vì còn trạng thái khác.
- M28: bốn thanh ngang có số đếm và nhãn chính xác; “đã giải quyết chờ đóng” vẫn tồn đọng. M16/17/18: bảng 2 cột Đơn hàng/Hỗ trợ; M24 hai số cộng/dùng riêng, không tự cộng thành balance; M25 snapshot. M27 tách khỏi M06.
- M01/M02: cảnh báo dữ liệu hồ sơ thiếu ngày, uncertainTotalProfiles, không suy diễn ngày migration. M05 90 ngày đúng mốc cuối kỳ. M19/M26 có tử số tại thời điểm xem; chú thích. M01/M02 và ticket không lọc theo kênh; giữ chú thích ở nhóm thay vì làm người dùng hiểu nhầm.
- M06/M27 là chuỗi VND: giữ precision BigInt (không Number); số 0 là 0, null N/A. M08 format VND, tỷ lệ từ fraction format percent, M15/M22/M23 giây → phút. Kỳ UI bao gồm ngày cuối, API [start,end), Việt Nam. Khi filter chưa áp dụng ghi rõ; lỗi/refresh không gắn dữ liệu cũ nhãn kỳ mới.

| Mã | Nhóm | Tên và công thức nguồn | Kiểu nguồn | Trình bày |
|---|---|---|---|---|
| M01 | Hội viên | Tổng hội viên: Số hồ sơ đã tạo đến cuối kỳ | Số | Stat/bảng có đơn vị |
| M02 | Hội viên | Hội viên mới: Số hồ sơ tạo trong kỳ | Số | Stat/bảng có đơn vị |
| M03 | Hội viên | Hội viên hoạt động: Distinct customer_id của đơn hoàn thành trong kỳ | Số | Stat/bảng có đơn vị |
| M04 | Hội viên | Tỷ lệ mua lại: Hội viên có ≥2 đơn hoàn thành trong kỳ / M03 | Số hoặc null | Stat/bảng có đơn vị |
| M05 | Hội viên | Hội viên lâu không mua: Tại mốc cuối kỳ, đếm hội viên có đơn hoàn thành trước cửa sổ 90 ngày và không có đơn hoàn thành trong [cuối kỳ − 90 ngày, cuối kỳ). Chủ dự án đã duyệt cho F10. | Số | Stat/bảng có đơn vị |
| M06 | Bán hàng & giao hàng | Giá trị mua: Tổng S−D−R của đơn hoàn thành trong kỳ, không phí giao | Chuỗi VND | KPI tiền hàng, không phí |
| M07 | Bán hàng & giao hàng | Số giao dịch mua: Đếm đơn hoàn thành trong kỳ, gồm khách vãng lai | Số | Stat/bảng có đơn vị |
| M08 | Bán hàng & giao hàng | Giá trị đơn TB: M06/M07 | Số hoặc null | Stat/bảng có đơn vị |
| M09 | Bán hàng & giao hàng | Tỷ trọng kênh: M06 theo kênh / M06 toàn kênh | Object ONLINE/POS; số hoặc null | Thanh tỷ trọng + 2 số |
| M10 | Hội viên | Tần suất mua hội viên: Số đơn hoàn thành có hội viên / M03 | Số hoặc null | Stat/bảng có đơn vị |
| M11 | Bán hàng & giao hàng | Đơn phát sinh: Số đơn tạo trong kỳ | Số | Stat/bảng có đơn vị |
| M12 | Bán hàng & giao hàng | Tỷ lệ hủy: Đơn tạo trong kỳ hiện CANCELLED / M11 | Số hoặc null | Stat/bảng có đơn vị |
| M13 | Bán hàng & giao hàng | Tỷ lệ hoàn thành: Đơn tạo trong kỳ hiện COMPLETED / M11 | Số hoặc null | Stat/bảng có đơn vị |
| M14 | Bán hàng & giao hàng | Giao thất bại cuối: Đơn tạo trong kỳ hiện DELIVERY_FAILED | Số | Stat/bảng có đơn vị |
| M15 | Bán hàng & giao hàng | Thời gian giao: TB thời điểm giao thành công − thời điểm bắt đầu lần giao thành công; không gồm POS | Số hoặc null | Stat/bảng có đơn vị |
| M16 | Đánh giá | Sao trung bình: TB sao của đánh giá tạo trong kỳ, tách loại đơn/hỗ trợ | Object orders/tickets; số hoặc null | 2 cột đơn/ticket |
| M17 | Đánh giá | Tỷ lệ tích cực: Đánh giá 4–5 sao / tổng đánh giá cùng loại tạo trong kỳ | Object orders/tickets; số hoặc null | 2 cột đơn/ticket |
| M18 | Đánh giá | Tỷ lệ tiêu cực: Đánh giá 1–2 sao / tổng đánh giá cùng loại tạo trong kỳ | Object orders/tickets; số hoặc null | 2 cột đơn/ticket |
| M19 | Đánh giá | Tỷ lệ đơn được đánh giá: Đơn hội viên hoàn thành trong kỳ có đánh giá tại thời điểm xem / số đơn hội viên hoàn thành trong kỳ | Số hoặc null | Stat/bảng có đơn vị |
| M20 | Hỗ trợ | Ticket phát sinh: Ticket tạo trong kỳ | Số | Stat/bảng có đơn vị |
| M21 | Hỗ trợ | Tỷ lệ giải quyết: Ticket tạo trong kỳ hiện RESOLVED/CLOSED / M20 | Số hoặc null | Stat/bảng có đơn vị |
| M22 | Hỗ trợ | Phản hồi đầu: TB thời gian tin nhắn nhân viên đầu − tạo ticket; chỉ ticket tạo trong kỳ đã phản hồi | Số hoặc null | Stat/bảng có đơn vị |
| M23 | Hỗ trợ | Thời gian giải quyết: TB thời gian RESOLVED cuối − tạo ticket, chỉ ticket tạo trong kỳ hiện RESOLVED/CLOSED | Số hoặc null | Stat/bảng có đơn vị |
| M24 | Điểm | Điểm cộng/dùng: Tổng giao dịch EARN/SPEND trong kỳ, báo riêng | Object earned/spent | 2 số cộng/dùng |
| M25 | Điểm | Điểm giữ: Tổng giữ còn hoạt động tại thời điểm xem, không phải dòng tiền trong kỳ | Số | Snapshot có viewedAt |
| M26 | Đánh giá | Tỷ lệ ticket được đánh giá: Ticket đóng trong kỳ có đánh giá tại thời điểm xem / ticket đóng trong kỳ | Số hoặc null | Stat/bảng có đơn vị |
| M27 | Bán hàng & giao hàng | Phí giao hàng: Tổng phí snapshot của đơn online hoàn thành trong kỳ, báo riêng M06 | Chuỗi VND | KPI phí riêng |
| M28 | Hỗ trợ | Ticket tồn đọng: Đếm theo OPEN/IN_PROGRESS/WAITING_CUSTOMER/RESOLVED tại thời điểm xem; RESOLVED chưa đóng vẫn tồn đọng | Object theo trạng thái | 4 thanh đếm + bảng |

## Bố trí cố định trong mỗi tab
| Tab | Hàng KPI chính | Khối nội dung dưới |
|---|---|---|
| Hội viên | M01, M02, M03, M05 | Bảng M04, M10; cảnh báo thiếu ngày |
| Bán hàng & giao hàng | M06, M07, M08, M11 | Trái M09 hai thanh; phải bảng M12, M13, M14, M15, M27 |
| Đánh giá | Không tạo KPI lặp | Bảng 2 cột Đơn/Hỗ trợ cho M16–M18; M19 và M26 bên dưới |
| Hỗ trợ | M20, M21, M22, M23 | M28 bốn thanh trạng thái tại thời điểm xem, nhãn số đếm |
| Điểm | M24.earned, M24.spent, M25 | Chú thích dòng điểm trong kỳ và điểm giữ hiện tại |

Mỗi field giữ data-metric phù hợp với kiểm thử hiện tại (nhiều field cùng ID phải có nhãn riêng); khi test cần chuyển tab mới đọc đủ, không xóa assertion.
