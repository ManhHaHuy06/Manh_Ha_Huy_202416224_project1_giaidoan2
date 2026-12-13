# Lộ trình feature — V1.1

| Thứ tự | Feature | Phụ thuộc | Trọng tâm |
|---|---|---|---|
| 01 | Foundation + AUTH | Không | Sáu vai trò; không OTP/quên mật khẩu |
| 02 | MEM + STF | 01 | Khóa hội viên; bốn nhóm nhân viên; Clarify D07 |
| 03 | INV + PRD | 01 | Mã vạch, cảnh báo, tồn và biến động |
| 04 | PRO | 02,03 | Chỉ hội viên, giới hạn lượt |
| 05 | CART + ORD + PAY + LOY | 02,03,04 | Ba phường, 15.000, 15 phút, giữ ba tài nguyên |
| 06 | DLV | 05 | Nhận/trả đơn, COD, giao lại và quyết toán |
| 07 | POS | 05 | Thanh toán tại quầy, xác nhận điểm; Clarify D11 |
| 08 | SUP | 02,05 | Least Workload, hội thoại văn bản, đóng bởi khách |
| 09 | REV | 06,07,08 | Hai loại đánh giá, 30 ngày |
| 10 | RPT | 06,07,08,09 | Thống kê cơ bản |
| 11 | Integration + Deployment | 01–10 | Nghiệm thu liên miền |

Mỗi feature: specify → clarify → plan → checklist/tasks → analyze → implement → nghiệm thu. Dùng skill/lệnh theo phiên bản Spec Kit đang cài. Chưa chọn stack. Không mở rộng phạm vi.
