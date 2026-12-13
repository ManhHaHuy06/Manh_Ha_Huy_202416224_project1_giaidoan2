# Đặt hàng trực tuyến

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Giỏ không giữ hàng. Sự kiện thanh toán/hủy/timeout phải phân xử nguyên tử; sơ đồ không mô tả luồng chạy song song.

## Truy vết
- FR-PRO-01 / UC-PRO-01 — Quản lý chương trình: Tạo/sửa/kích hoạt/ngừng; giảm cố định hoặc %, giới hạn giảm, đơn tối thiểu, kênh, thời gian, lượt mỗi hội viên
- FR-PRO-02 / UC-PRO-02 — Tra cứu và chọn ưu đãi: Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ
- FR-CART-01 / UC-CART-01 — Quản lý giỏ: Thêm, sửa số lượng, xóa, xem tạm tính
- FR-ORD-01 / UC-ORD-01 — Đặt hàng: Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận
- FR-ORD-02 / UC-ORD-02 — Theo dõi đơn: Xem danh sách, chi tiết, lịch sử trạng thái của mình
- FR-ORD-03 / UC-ORD-03 — Hủy đơn: Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả
- FR-ORD-04 / UC-ORD-04 — Hết hạn thanh toán: Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-LOY-01 / UC-LOY-01 — Tính và sử dụng điểm: 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn
- FR-LOY-02 / UC-LOY-02 — Quyết toán điểm: Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch
- FR-LOY-03 / UC-LOY-03 — Giải phóng điểm: Khi đơn hủy hoặc không giao được, bỏ giữ
- FR-LOY-04 / UC-LOY-04 — Xem điểm và lịch sử mua: Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh

## PlantUML

```plantuml
@startuml
title Đặt hàng trực tuyến
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Khách xác nhận giỏ, địa chỉ, ưu đãi, điểm và phương thức;
:Server kiểm tra ba phường, giá, tồn, điểm, lượt;
if (Hợp lệ và giữ nguyên tử thành công?) then (Có)
:Tạo đơn và snapshot, phí 15.000;
if (COD?) then (Có)
:READY_FOR_DELIVERY;
else (Trả trước)
:PENDING_PAYMENT, hạn 15 phút;
while (Còn hạn và chưa hủy/chưa trả thành công?) is (Có)
:Chờ hoặc thử thanh toán mô phỏng;
endwhile (Không)
if (Thanh toán thành công trước hạn?) then (Có)
:READY_FOR_DELIVERY;
else (Không)
:Hủy hoặc giữ trạng thái đã hủy;
:Giải phóng giữ một lần; hoàn khoản thu ngoại lệ nếu có;
endif
endif
else (Không)
:Từ chối, không giữ một phần;
endif
stop
@enduml
```
