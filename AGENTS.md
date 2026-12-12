# Hướng dẫn AI Coding — V1.1
- Đọc docs/01, 12, 17 và tài liệu miền trước mọi thay đổi. C mới nhất ưu tiên hơn Q/BD khi mâu thuẫn; Axx V1.0 không còn nguồn độc lập. Dxx là quy ước phân tích; D07/D11 phải Clarify trước implement liên quan.
- Không tự mở rộng sáu vai trò hay chức năng. Không OTP, quên mật khẩu, QR, trung tâm thông báo, RFM, cá nhân hóa, đổi trả sau hoàn thành, bàn giao COD, thanh toán thật.
- Truy vết FR/BR/UC/AT, kiểm tra server, giữ hàng/điểm/lượt nguyên tử, snapshot, chống xử lý lặp, kiểm thử cạnh tranh. Không tin tổng tiền từ client.
- Chỉ dữ liệu demo; không log bí mật. Xác nhận dùng điểm bằng lời là giới hạn đã chấp nhận, không phải xác minh danh tính.
- Chạy test trước đánh dấu task hoàn thành; báo test chưa chạy và lỗi. Không sửa ngoài phạm vi feature.

## UML và cổng bàn giao
- Đọc docs/uml/README.md và traceability.md, các .md/.puml liên quan trước Specify/Plan. Không coi sơ đồ tổng quan là cấp quyền.
- Tham chiếu FR/BR/UC/AT và đường dẫn UML trong spec.md; thiết kế kỹ thuật chỉ sau duyệt stack và spec.
- Đọc HANDOFF.md và docs/18-analysis-review.md. Không tự chốt D07/D11 hoặc các điểm chặn mới.
- Nếu sửa UML, đồng bộ mã PlantUML trong Markdown và .puml; chạy kiểm tra cấu trúc và render khi có công cụ.
