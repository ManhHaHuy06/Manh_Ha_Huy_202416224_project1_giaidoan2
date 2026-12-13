# Đánh giá đơn hoặc hỗ trợ

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Không chỉnh sửa, không công khai.

## Truy vết
- FR-REV-01 / UC-REV-01 — Đánh giá đơn: Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa
- FR-REV-02 / UC-REV-02 — Tra cứu phản hồi: Quản lý lọc đánh giá đơn và hỗ trợ riêng; CSKH xem trong phạm vi hỗ trợ
- FR-REV-03 / UC-REV-03 — Đánh giá hỗ trợ: Chủ ticket CLOSED gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn; một lần không sửa

## PlantUML

```plantuml
@startuml
title Đánh giá đơn hoặc hỗ trợ
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Khách chọn đơn hoặc ticket;
if (Chủ sở hữu, trạng thái cuối hợp lệ, trong 30 ngày, chưa đánh giá?) then (Có)
:Nhập 1–5 sao và nhận xét tùy chọn;
:Ghi một đánh giá duy nhất;
note right
Quản lý tra cứu hai loại đánh giá.
CSKH xem đánh giá hỗ trợ của ticket phụ trách khi đóng.
Đánh giá đơn cần ticket liên kết đúng đơn và thuộc phạm vi phụ trách.
end note
else (Không)
:Từ chối;
endif
stop
@enduml
```
