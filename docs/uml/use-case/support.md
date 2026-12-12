# Use Case — support

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Các liên kết tác nhân lấy từ ma trận quyền. PUBLIC là khách chưa xác thực, không phải vai trò tài khoản thứ bảy. SYSTEM là nội bộ, không vẽ như tác nhân bên ngoài. Quan hệ giữa các UC được mô tả trong activity; không gán include/extend máy móc.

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
title Use Case — support
skinparam shadowing false
skinparam defaultFontName SansSerif
left to right direction
actor "Khách hàng" as CUSTOMER
actor "Nhân viên CSKH" as SUPPORT_STAFF
actor "Quản lý CSKH" as SUPPORT_MANAGER
rectangle "Supermarket CRM" {
usecase "UC-SUP-01\nTạo ticket" as UC_SUP_01
usecase "UC-SUP-02\nTự động phân công ticket" as UC_SUP_02
note right of UC_SUP_02 : Tác vụ nội bộ hệ thống
usecase "UC-SUP-03\nTrao đổi hỗ trợ" as UC_SUP_03
usecase "UC-SUP-04\nGiải quyết và đóng" as UC_SUP_04
usecase "UC-SUP-05\nTra cứu ticket" as UC_SUP_05
usecase "UC-SUP-06\nBàn giao ticket" as UC_SUP_06
usecase "UC-SUP-07\nTrạng thái nhận việc" as UC_SUP_07
usecase "UC-REV-01\nĐánh giá đơn" as UC_REV_01
usecase "UC-REV-02\nTra cứu phản hồi" as UC_REV_02
usecase "UC-REV-03\nĐánh giá hỗ trợ" as UC_REV_03
}
CUSTOMER -- UC_SUP_01
CUSTOMER -- UC_SUP_03
SUPPORT_STAFF -- UC_SUP_03
SUPPORT_MANAGER -- UC_SUP_03 : chỉ đọc
CUSTOMER -- UC_SUP_04
SUPPORT_STAFF -- UC_SUP_04
CUSTOMER -- UC_SUP_05
SUPPORT_STAFF -- UC_SUP_05
SUPPORT_MANAGER -- UC_SUP_05
SUPPORT_MANAGER -- UC_SUP_06
SUPPORT_STAFF -- UC_SUP_07
CUSTOMER -- UC_REV_01
SUPPORT_STAFF -- UC_REV_02
SUPPORT_MANAGER -- UC_REV_02
CUSTOMER -- UC_REV_03
@enduml
```
