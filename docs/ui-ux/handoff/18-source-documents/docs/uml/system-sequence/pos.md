# System Sequence — pos

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Tương tác hộp đen; không phải API hay trình tự Controller/Service. Nhánh ngoại lệ xem activity và state. Các bước có điều kiện không bắt buộc chạy mọi lần.

## Truy vết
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
title System Sequence — pos
skinparam shadowing false
skinparam defaultFontName SansSerif
actor "Thu ngân" as A
participant "Hệ thống" as S
A -> S : Chọn hàng, hội viên tùy chọn
S --> A : Giỏ và quyền lợi hợp lệ
A -> S : Xác nhận đồng ý dùng điểm và thanh toán
S --> A : Kiểm tra giữ; kết quả và hóa đơn nếu thành công
@enduml
```
