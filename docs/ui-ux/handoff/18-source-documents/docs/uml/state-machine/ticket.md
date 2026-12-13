# Trạng thái — ticket

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Nguồn docs/10 và docs/04. Không đồng nhất trạng thái các đối tượng; các hiệu ứng nguyên tử và điều kiện quyền áp dụng như baseline. PaymentAttempt thử lại bằng lần thử mới; Delivery lỗi lần đầu tạo lần giao chờ mới.

## Truy vết
- FR-SUP-01 / UC-SUP-01 — Tạo ticket: Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn
- FR-SUP-02 / UC-SUP-02 — Tự động phân công ticket: SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ
- FR-SUP-03 / UC-SUP-03 — Trao đổi hỗ trợ: Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát
- FR-SUP-04 / UC-SUP-04 — Giải quyết và đóng: Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng
- FR-SUP-05 / UC-SUP-05 — Tra cứu ticket: Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ
- FR-SUP-06 / UC-SUP-06 — Bàn giao ticket: Quản lý chuyển ticket chưa đóng sang nhân viên CSKH hoạt động phù hợp; lưu lịch sử
- FR-SUP-07 / UC-SUP-07 — Trạng thái nhận việc: Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý

## PlantUML

```plantuml
@startuml
title Trạng thái — ticket
skinparam shadowing false
skinparam defaultFontName SansSerif
[*] --> OPEN
OPEN --> IN_PROGRESS : tự phân công
IN_PROGRESS --> WAITING_CUSTOMER
WAITING_CUSTOMER --> IN_PROGRESS : khách phản hồi
IN_PROGRESS --> RESOLVED : ghi kết quả
RESOLVED --> IN_PROGRESS : khách yêu cầu xử lý lại
RESOLVED --> CLOSED : khách xác nhận
CLOSED --> [*]
@enduml
```
