# Rà soát và nghiệm thu liên miền
## Mâu thuẫn đã xử lý
BD-02 5→6 theo BD-04; BD-15 được Q97 thay thế: quản lý bốn nhóm. C09 thay Q47 khi đơn không có người phụ trách; C03 thu hẹp chỉ hội viên; C14 bỏ tự đóng; C18 bỏ trung tâm thông báo. Xác nhận tự động không đồng nghĩa đóng gói. Điểm và tồn dùng cơ chế giữ. Đơn và thanh toán độc lập. Hoàn tiền trước hoàn thành khác trả hàng sau hoàn thành.

## Kịch bản tích hợp bắt buộc
| ID | Given | When | Then |
|---|---|---|---|
| E2E-01 | Hội viên, hàng đủ, ưu đãi hợp lệ | Đặt online trả trước, thanh toán, giao thành công | Một đơn hoàn thành, một khoản thu, tồn và điểm chính xác |
| E2E-02 | Đơn COD | Giao và thu đủ | Hoàn thành; không hoàn thành khi chưa thu |
| E2E-03 | Hội viên có điểm, mua POS | Thu ngân thanh toán | Cùng lịch sử hội viên; giảm và cộng điểm đúng |
| E2E-04 | Khách vãng lai | Mua POS | Có hóa đơn, không tích/dùng điểm, không khuyến mãi |
| E2E-05 | Tồn khả dụng 1 | Hai checkout đồng thời mỗi đơn 1 | Chỉ một giữ thành công |
| E2E-06 | Điểm khả dụng 100 | Hai đơn cùng dùng 100 | Không vượt 100 |
| E2E-07 | Đơn trả trước đã trả, chưa nhận giao | Hủy hai lần | Một nghĩa vụ hoàn, giải phóng một lần |
| E2E-08 | Đơn online đã trả | Hai lần giao thất bại | Kết thúc, không cộng điểm, hoàn tiền, không giao lần ba |
| E2E-09 | Đơn chờ giao | Hai nhân viên nhận cùng lúc | Một người phụ trách |
| E2E-10 | Đơn hoàn thành | Lặp callback/giao thành công | Không nhân đôi tồn/điểm/thu tiền |
| E2E-11 | Giá/ưu đãi/địa chỉ thay đổi | Xem đơn cũ | Snapshot giữ nguyên |
| E2E-12 | Khách A và B | B truy cập đơn/ticket của A | Từ chối |
| E2E-13 | Ticket OPEN | Hệ thống phân công, trao đổi, khách đóng | Một người phụ trách, có lịch sử và kết quả |
| E2E-14 | Đơn hoàn thành của hội viên | Gửi hai đánh giá | Chỉ một đánh giá |
| E2E-15 | Tồn thực 10, giữ 8 | Điều chỉnh tồn xuống 7 | Từ chối |
| E2E-16 | Kỳ không có dữ liệu | Xem dashboard | Đếm 0, tỷ lệ/trung bình N/A |
| E2E-17 | Đơn hết hạn | Callback thành công đến muộn | Không khôi phục đơn, hoàn khoản thu ngoại lệ |
| E2E-18 | Quản lý CSKH | Tạo tài khoản hàng hóa rồi tạo quản lý | Cho phép hàng hóa, từ chối quản lý |

## Cổng phê duyệt
Tài liệu chưa được kiểm thử bằng code. D07 và D11 cần Clarify trước implement feature liên quan, không phải blocker cho phân tích. Phải bổ sung test dữ liệu biên, lỗi, phân quyền và cạnh tranh trong từng spec. Không tuyên bố nghiệm thu khi chỉ có tài liệu.

## Kịch bản bổ sung V1.1
| ID | Given | When | Then |
| --- | --- | --- | --- |
| E2E-19 | Địa chỉ ngoài ba phường | Checkout | Từ chối; ba phường hợp lệ luôn phí 15.000 |
| E2E-20 | Đơn trả trước chưa trả | Đạt hạn 15 phút | Hủy và giải phóng cả ba loại giữ |
| E2E-21 | Hội viên còn một lượt ưu đãi | Hai checkout đồng thời | Chỉ một giữ lượt thành công |
| E2E-22 | Khách vãng lai POS | Chọn ưu đãi/điểm | Từ chối ưu đãi/điểm, vẫn mua giá thường |
| E2E-23 | Đơn ASSIGNED chưa giao | Nhân viên trả đơn rồi khách hủy | Hủy hợp lệ, không tăng lần giao |
| E2E-24 | Ticket RESOLVED | Qua 72 giờ không xác nhận | Không tự đóng, vẫn tính tải |
| E2E-25 | Nhân viên tải 2 và 4, đều sẵn sàng | Tạo ticket | Chọn tải 2; nếu không ai sẵn sàng thì OPEN |
| E2E-26 | Ticket CLOSED | Chủ gửi đánh giá rồi sửa/gửi lần hai | Chỉ lần đầu hợp lệ trong 30 ngày |
| E2E-27 | Tồn khả dụng bằng ngưỡng | Xem trang hàng hóa | Cảnh báo hiện tại trang, không tạo thông báo |
| E2E-28 | Hội viên đang đăng nhập | Quản lý khóa có lý do | Phiên bị thu hồi, lịch sử và hoàn tiền cũ giữ nguyên |
| E2E-29 | Đơn đã giao lỗi lần một, chưa có người nhận lại | Khách hủy | Hủy và giải phóng, hoàn khoản thu |
| E2E-30 | Ticket có hai lần chuyển giao | Khách gửi ảnh hoặc quản lý gửi tin | Từ chối; chỉ khách và nhân viên hiện tại gửi văn bản |
| E2E-31 | Đơn POS hội viên muốn dùng điểm | Không có ghi nhận đồng ý | Từ chối dùng điểm; khi có đồng ý lưu thu ngân và số điểm |
| E2E-32 | Đơn online sau khuyến mãi 49.999 VNĐ | Dùng 100 điểm | Từ chối vì vượt 20%; tại 50.000 và đủ điểm thì hợp lệ |
| E2E-33 | Đơn đã hoàn thành đúng 30 ngày | Gửi đánh giá | Từ chối theo mốc hết hạn D08 |
| E2E-34 | Tài khoản chưa xác minh số | Yêu cầu quên mật khẩu/OTP | Không có chức năng; đổi mật khẩu cần mật khẩu cũ |
