# Tiếp nhận và giải quyết ticket

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Nếu khách không phản hồi, vẫn RESOLVED; không tự đóng. Quản lý có thể chuyển giao, không gửi tin thay.

## Truy vết
- FR-SUP-01 / UC-SUP-01 — Tạo ticket: Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn
- FR-SUP-02 / UC-SUP-02 — Tự động phân công ticket: SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ
- FR-SUP-03 / UC-SUP-03 — Trao đổi hỗ trợ: Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát
- FR-SUP-04 / UC-SUP-04 — Giải quyết và đóng: Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng
- FR-SUP-05 / UC-SUP-05 — Tra cứu ticket: Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ
- FR-SUP-06 / UC-SUP-06 — Bàn giao ticket: Quản lý chuyển ticket chưa đóng sang nhân viên CSKH hoạt động phù hợp; lưu lịch sử
- FR-SUP-07 / UC-SUP-07 — Trạng thái nhận việc: Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý
- FR-REV-01 / UC-REV-01 — Đánh giá đơn: Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa
- FR-REV-02 / UC-REV-02 — Tra cứu phản hồi: Quản lý lọc đánh giá đơn và hỗ trợ riêng; CSKH xem trong phạm vi hỗ trợ
- FR-REV-03 / UC-REV-03 — Đánh giá hỗ trợ: Chủ ticket CLOSED gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn; một lần không sửa

## PlantUML

```plantuml
@startuml
title Tiếp nhận và giải quyết ticket
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Khách tạo ticket văn bản;
:OPEN;
while (Chưa có nhân viên đủ điều kiện?) is (Có)
:Chờ FIFO và thử lại khi có nhân viên sẵn sàng;
note right
Sau mở khóa cần tự bật nhận việc.
end note
endwhile (Không)
:Phân công nguyên tử Least Workload;
:IN_PROGRESS;
note right
Quản lý chỉ chuyển giao ticket đã có người phụ trách
ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED.
Người nhận phải đang hoạt động và bật nhận việc.
Chuyển giao giữ nguyên trạng thái.
end note
repeat
:Trao đổi văn bản, có thể chờ thông tin khách;
:Nhân viên ghi kết quả RESOLVED;
:Chờ khách xác nhận hoặc yêu cầu xử lý lại;
repeat while (Khách yêu cầu xử lý lại?) is (Có) not (Xác nhận đóng)
:CLOSED;
:Khách có thể đánh giá một lần trong 30 ngày;
stop
@enduml
```
