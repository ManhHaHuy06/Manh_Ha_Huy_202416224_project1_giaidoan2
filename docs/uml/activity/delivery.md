# Vận chuyển và COD

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Trả đơn không tính lần giao. Giao lại không thêm phí. Không quản lý bàn giao tiền COD.

## Truy vết
- FR-PAY-01 / UC-PAY-01 — Thanh toán online: Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền
- FR-PAY-02 / UC-PAY-02 — Ghi nhận COD: Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác
- FR-PAY-03 / UC-PAY-03 — Hoàn tiền: Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu
- FR-DLV-01 / UC-DLV-01 — Nhận đơn giao: Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền
- FR-DLV-02 / UC-DLV-02 — Bắt đầu giao: Người phụ trách xác nhận bắt đầu
- FR-DLV-03 / UC-DLV-03 — Xác nhận giao thành công: Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần
- FR-DLV-04 / UC-DLV-04 — Xác nhận giao thất bại: Ghi lý do; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí
- FR-DLV-05 / UC-DLV-05 — Tra cứu lịch sử giao: Xem các lần giao do mình phụ trách
- FR-DLV-06 / UC-DLV-06 — Trả đơn chưa giao: Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ
- FR-LOY-01 / UC-LOY-01 — Tính và sử dụng điểm: 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn
- FR-LOY-02 / UC-LOY-02 — Quyết toán điểm: Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch
- FR-LOY-03 / UC-LOY-03 — Giải phóng điểm: Khi đơn hủy hoặc không giao được, bỏ giữ
- FR-LOY-04 / UC-LOY-04 — Xem điểm và lịch sử mua: Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh

## PlantUML

```plantuml
@startuml
title Vận chuyển và COD
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Nhân viên chọn đơn chờ giao;
if (Nhận độc quyền thành công?) then (Có)
:ASSIGNED;
if (Trả đơn trước bắt đầu?) then (Có)
:Ghi lý do, bỏ phụ trách, về hàng chờ;
else (Không)
:Bắt đầu giao, tăng số lần;
if (Nhân viên yêu cầu xác nhận giao thành công?) then (Có)
if (Điều kiện thanh toán hợp lệ?) then (Có)
:COD xác nhận thu đủ nếu áp dụng;
:COMPLETED và quyết toán một lần;
else (Không)
:Từ chối; giữ trạng thái và số lần;
endif
else (Báo giao lỗi)
if (Hàng đã về kho?) then (Có)
:Ghi lý do và xác nhận hàng đã về kho;
if (Lần thứ nhất?) then (Có)
:Về hàng chờ, giữ tài nguyên;
else (Lần hai)
:DELIVERY_FAILED, giải phóng, hoàn khoản đã thu;
endif
else (Chưa)
:Từ chối; giữ người phụ trách và tài nguyên;
endif
endif
endif
else (Không)
:Từ chối nhận;
endif
stop
@enduml
```
