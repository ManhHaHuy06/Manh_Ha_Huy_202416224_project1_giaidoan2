# Yêu cầu phi chức năng
Mục tiêu đề xuất, cần xác nhận môi trường đo trước kiểm thử.

| ID | Yêu cầu | Nghiệm thu |
|---|---|---|
| NFR-01 | p95 tra cứu ≤2 giây, báo cáo ≤5 giây | 50 phiên đồng thời, 10.000 đơn, ghi cấu hình máy và kịch bản |
| NFR-02 | Xác thực an toàn | Mật khẩu hash thích hợp, không log bí mật, giới hạn thử đăng nhập |
| NFR-03 | Phân quyền | Kiểm thử âm truy cập sai vai trò và sai chủ sở hữu cho từng UC |
| NFR-04 | Toàn vẹn | Hai yêu cầu cạnh tranh tồn/điểm/lượt ưu đãi/nhận đơn/phân công chỉ được thành công trong giới hạn |
| NFR-05 | Xử lý lặp | Lặp sự kiện thanh toán, giao thành công, hoàn tiền không nhân đôi hiệu ứng |
| NFR-06 | UI tiếng Việt responsive | Kiểm tra chiều rộng 360, 768, 1280 px; không tràn chức năng chính; thao tác bàn phím được |
| NFR-07 | Truy vết | Có thời điểm, chủ thể, đối tượng, hành động của nghiệp vụ quan trọng |
| NFR-08 | Phục hồi | Thử sao lưu và phục hồi dữ liệu demo, đối chiếu số lượng và số dư |
| NFR-09 | Riêng tư | Không lộ địa chỉ/điện thoại ngoài phạm vi; dữ liệu demo giả lập |
| NFR-10 | Bảo trì | Tài liệu và test đồng bộ; logic tiền/điểm/tồn không lặp ở giao diện |
| NFR-11 | Tương thích | Kiểm thử Chrome, Edge và màn hình di động |
| NFR-12 | Thông báo lỗi | Tiếng Việt rõ ràng, không lộ stack trace; thao tác hủy/khóa có xác nhận |
