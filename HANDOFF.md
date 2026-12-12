# Bàn giao cho AI Coding Agent

## Trạng thái
Baseline V1.1 giữ nguyên. UML phân tích đã bổ sung; chưa chọn stack, chưa tạo code, chưa khởi tạo Spec Kit. D07/D11 chưa duyệt.

## Trình tự
1. Đọc AGENTS.md, docs/12, docs/18-analysis-review.md, roadmap và UML index. Lập báo cáo rà soát có dẫn mã.
2. Kiểm tra phiên bản Spec Kit đã cài và cách tích hợp agent theo README chính thức https://github.com/github/spec-kit. Không giả định lệnh/skill. Nếu chưa có repository, khởi tạo riêng rồi merge tài liệu, không ghi đè AGENTS.md.
3. Đề xuất stack/kiến trúc và môi trường test; người dùng duyệt. Không coi đề xuất là quyết định.
4. Dùng constitution-input.md xây Constitution bằng skill thực tế.
5. Theo docs/15, mỗi feature chạy Specify, Clarify, Plan, Checklist, Tasks, Analyze, Implement theo phiên bản hiện có. Mỗi cổng phải được rà soát, đặc biệt các vấn đề chặn.
6. Dùng feature-prompt.md; truy vết yêu cầu đến test. Không đánh dấu test đã chạy nếu chỉ đọc tài liệu.
7. Tích hợp, nghiệm thu docs/16, triển khai demo và hoàn thiện báo cáo.

## Prompt mở đầu (copy vào Agent)
Đọc AGENTS.md, HANDOFF.md và toàn bộ docs; dùng Business Baseline V1.1 là nguồn nghiệp vụ. Kiểm tra UML theo traceability, báo cáo mâu thuẫn và các quyết định cần duyệt, đề xuất stack và kế hoạch feature theo roadmap. Kiểm tra Spec Kit hiện có, chưa viết mã nguồn hoặc tự thay đổi phạm vi. Trả về báo cáo rà soát và các câu hỏi thực sự chặn triển khai.
