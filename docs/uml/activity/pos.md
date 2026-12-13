# Bán hàng tại quầy

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

D11 timeout POS chưa duyệt; không tự giải phóng khi kết quả chưa rõ.

## Truy vết
- FR-INV-01 / UC-INV-01 — Quản lý danh mục: Tạo, sửa tên và trạng thái danh mục
- FR-INV-02 / UC-INV-02 — Quản lý sản phẩm: SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng
- FR-INV-03 / UC-INV-03 — Cập nhật giá: Nhập giá mới và ghi thời điểm
- FR-INV-04 / UC-INV-04 — Biến động tồn: Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động
- FR-INV-05 / UC-INV-05 — Tra cứu tồn và lịch sử: Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng
- FR-PRO-01 / UC-PRO-01 — Quản lý chương trình: Tạo/sửa/kích hoạt/ngừng; giảm cố định hoặc %, giới hạn giảm, đơn tối thiểu, kênh, thời gian, lượt mỗi hội viên
- FR-PRO-02 / UC-PRO-02 — Tra cứu và chọn ưu đãi: Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ
- FR-POS-01 / UC-POS-01 — Lập đơn tại quầy: Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm
- FR-POS-02 / UC-POS-02 — Thanh toán tại quầy: Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0
- FR-POS-03 / UC-POS-03 — Tra cứu hóa đơn: Thu ngân xem giao dịch mình lập và chi tiết
- FR-LOY-01 / UC-LOY-01 — Tính và sử dụng điểm: 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn
- FR-LOY-02 / UC-LOY-02 — Quyết toán điểm: Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch
- FR-LOY-03 / UC-LOY-03 — Giải phóng điểm: Khi đơn hủy hoặc không giao được, bỏ giữ
- FR-LOY-04 / UC-LOY-04 — Xem điểm và lịch sử mua: Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh

## PlantUML

```plantuml
@startuml
title Bán hàng tại quầy
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Thu ngân chọn hàng theo mã/mã vạch;
if (Có hội viên?) then (Có)
:Tra cứu định danh tối thiểu;
:Chọn ưu đãi và điểm nếu đủ điều kiện;
:Ghi nhận đồng ý bằng lời nếu dùng điểm;
else (Không)
:Không ưu đãi, không điểm;
endif
:Kiểm tra và giữ tài nguyên nguyên tử;
if (Giữ thành công?) then (Có)
:Bắt đầu tính 15 phút từ khi giữ thành công;
:Thanh toán tiền mặt/chuyển khoản mô phỏng;
if (Thành công?) then (Có)
:COMPLETED, quyết toán, lưu hóa đơn;
else (Không)
if (Chưa rõ kết quả tại mốc 15 phút?) then (Có)
:Chờ đối soát, giữ tài nguyên và chặn thu lại;
endif
:Chỉ thu ngân lập giao dịch đang hoạt động ghi số tiền mặt thực nhận;
:Đối soát chuyển khoản theo kết quả cuối của đúng lần thu;
if (Có đủ căn cứ?) then (Có)
if (Xác nhận chưa thu?) then (Có)
:Đóng lần thu và giải phóng cả ba tài nguyên;
:Nếu thử lại, kiểm tra dữ liệu hiện hành rồi giữ và tạo lần thu mới;
if (Lần thu đã đóng có khoản chuyển khoản đến muộn?) then (Có)
:Ghi khoản ngoại lệ và tự hoàn đủ đúng một lần;
:Giữ nguyên lần thu mới, không tạo hóa đơn;
endif
else (Đã thu đủ)
:Quyết toán và ghi một hóa đơn;
endif
else (Chưa)
:Tiếp tục Chờ đối soát và giữ tài nguyên;
endif
endif
else (Không)
:Từ chối, không giữ một phần;
endif
stop
@enduml
```
