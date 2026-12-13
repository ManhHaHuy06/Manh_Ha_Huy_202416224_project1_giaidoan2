# Quy trình nghiệp vụ xuyên miền — V1.1

## BP-01 Hội viên
Đăng ký bằng số điện thoại duy nhất, tên, mật khẩu → tài khoản và ví 0 điểm → đăng nhập. Không OTP/quên mật khẩu/đổi số; đổi mật khẩu cần mật khẩu cũ. Quản lý khóa/mở khóa có lý do; không xóa lịch sử.

## BP-02 Online
Tra cứu → giỏ không giữ hàng → checkout kiểm tra sản phẩm, giá, địa chỉ Hoàng Mai/Hai Bà Trưng/Đống Đa, một ưu đãi hội viên và điểm → phí 15.000 → xác nhận snapshot và giữ hàng/điểm/lượt. Trả trước chờ tối đa 15 phút, thanh toán mô phỏng không QR; COD chờ giao ngay. Hủy trước khi có người phụ trách hoặc hết hạn trả trước: giải phóng và hoàn khoản thu nếu có. Nhân viên tự nhận → bắt đầu giao → giao thành công và trả đủ → hoàn thành, quyết toán. Trả đơn trước bắt đầu: về hàng chờ, không tính lần. Chỉ xác nhận lỗi sau khi hàng đã về kho. Lỗi lần một: về hàng chờ, giữ tài nguyên; lỗi lần hai: kết thúc, giải phóng, hoàn toàn bộ khoản thu. Giao lại không thêm phí. Bàn giao COD và đóng gói ngoài hệ thống.

## BP-03 POS
Thu ngân chọn hàng (tìm mã vạch), xác định hội viên tùy chọn → chỉ hội viên chọn ưu đãi/điểm → nếu dùng điểm khách đồng ý bằng lời, lưu xác nhận → phí 0 → kiểm tra/giữ tài nguyên khi bắt đầu thanh toán → tiền mặt hoặc chuyển khoản mô phỏng → thành công quyết toán nguyên tử, hóa đơn và lịch sử hội viên. Khách vãng lai không có điểm/ưu đãi. Lỗi: không hoàn thành; giải phóng sau xác định kết quả, không thu lại mù quáng. Không đổi/trả sau hoàn thành.

## BP-04 Hàng hóa
Danh mục → sản phẩm có SKU, mã vạch, đơn vị nguyên, giá, ngưỡng cảnh báo → bổ sung hoặc điều chỉnh tăng/giảm có lý do → xem tồn ghi sổ, giữ, khả dụng, biến động và cảnh báo tại trang. Không giảm dưới tồn giữ; xuất bán tự động khi hoàn thành. Không quản lý lô/nhà cung cấp.

## BP-05 CSKH
Khách tạo ticket → tự phân công Least Workload cho nhân viên hoạt động và sẵn sàng; nếu không có thì hàng chờ → hội thoại văn bản → ghi kết quả RESOLVED → khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng. Quản lý đọc, chuyển giao, xem tồn đọng. Nhân viên không sửa tiền/điểm/đơn. Không trung tâm thông báo.

## BP-06 Đánh giá và báo cáo
Chủ đơn COMPLETED hoặc chủ ticket CLOSED → trong 30 ngày gửi 1–5 sao, nhận xét tùy chọn → một lần, không chỉnh sửa. Hai loại đánh giá độc lập. Quản lý thống kê cơ bản theo từ điển chỉ số, không RFM/cá nhân hóa.

## BP-07 Khuyến mãi
Quản lý tạo/sửa/kích hoạt/ngừng → chỉ hội viên, điều kiện giá trị đơn/kênh/thời gian/lượt → chọn một ưu đãi → giữ lượt cùng đơn → hoàn thành tiêu thụ lượt, hủy/thất bại cuối giải phóng. Không thay đổi snapshot đơn cũ.
