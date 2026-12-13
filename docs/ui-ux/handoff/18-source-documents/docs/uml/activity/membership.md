# Đăng ký hội viên

Mô hình phân tích, nguồn Business Baseline V1.1; không phải thiết kế kỹ thuật.

Không OTP, không quên mật khẩu.

## Truy vết
- FR-MEM-01 / UC-MEM-01 — Đăng ký hội viên: Tên, điện thoại duy nhất, mật khẩu; không OTP; tạo ví 0 điểm

## PlantUML

```plantuml
@startuml
title Đăng ký hội viên
skinparam shadowing false
skinparam defaultFontName SansSerif
start
:Nhập tên, điện thoại, mật khẩu;
:Chuẩn hóa và kiểm tra dữ liệu;
if (Hợp lệ và số duy nhất?) then (Có)
:Tạo tài khoản hội viên và ví 0 điểm;
else (Không)
:Từ chối, không tạo dữ liệu;
endif
stop
@enduml
```
