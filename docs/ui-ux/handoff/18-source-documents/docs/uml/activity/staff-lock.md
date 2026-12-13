# Khóa tài khoản nhân viên

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

D07-A: MVP chỉ khóa sau khi bàn giao hoặc hoàn tất việc. Xử lý khẩn cấp ngoài ứng dụng, yêu cầu bị từ chối giữ nguyên công việc và hàng đang giao.

## Truy vết
- FR-DLV-01 / UC-DLV-01 — Nhận đơn giao: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền
- FR-DLV-02 / UC-DLV-02 — Bắt đầu giao: Người phụ trách xác nhận bắt đầu
- FR-DLV-03 / UC-DLV-03 — Xác nhận giao thành công: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần
- FR-DLV-04 / UC-DLV-04 — Xác nhận giao thất bại: Ghi lý do; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí
- FR-DLV-05 / UC-DLV-05 — Tra cứu lịch sử giao: Xem các lần giao do mình phụ trách
- FR-DLV-06 / UC-DLV-06 — Trả đơn chưa giao: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ
- FR-SUP-01 / UC-SUP-01 — Tạo ticket: Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn
- FR-SUP-02 / UC-SUP-02 — Tự động phân công ticket: SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ
- FR-SUP-03 / UC-SUP-03 — Trao đổi hỗ trợ: Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát
- FR-SUP-04 / UC-SUP-04 — Giải quyết và đóng: Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng
- FR-SUP-05 / UC-SUP-05 — Tra cứu ticket: Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ
- FR-SUP-06 / UC-SUP-06 — Bàn giao ticket: Quản lý chuyển ticket chưa đóng sang nhân viên CSKH hoạt động phù hợp; lưu lịch sử
- FR-SUP-07 / UC-SUP-07 — Trạng thái nhận việc: Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý
- FR-STF-01 / UC-STF-01 — Tạo và sửa nhân viên: Quản lý tạo/sửa tài khoản bốn nhóm nhân viên; không tạo quản lý khác
- FR-STF-02 / UC-STF-02 — Khóa và mở khóa: Kiểm tra công việc còn phụ trách, cập nhật trạng thái và phiên
- FR-STF-03 / UC-STF-03 — Tra cứu nhân viên: Xem danh sách bốn nhóm và trạng thái

## PlantUML

```plantuml
@startuml
title Khóa tài khoản nhân viên
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Quản lý yêu cầu khóa tài khoản;
if (Còn công việc?) then (Có)
:Bàn giao hoặc hoàn tất trước khóa thông thường;
else (Không)
:Kiểm tra quyền và vai trò;
endif
if (Đủ điều kiện khóa thông thường?) then (Có)
:Khóa và thu hồi phiên;
else (Không)
:Từ chối;
endif
stop
@enduml
```
