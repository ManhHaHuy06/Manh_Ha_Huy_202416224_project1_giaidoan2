---
name: supermarket-visual-qa
description: "Kiểm chứng giao diện Supermarket CRM Desktop V3 trên trình duyệt, bao gồm luồng nghiệp vụ, phân quyền, tích hợp API và bằng chứng screenshot."
---

# Kiểm chứng giao diện Supermarket CRM

## Chuẩn bị

- Bắt buộc đọc `DESIGN.md` tại gốc repository trước khi kiểm thử giao diện. Đọc `AGENTS.md`, Constitution, `docs/ui-ux/redesign-v3/06-verification.md` và đặc tả V3 của từng màn hình và vai trò trong phạm vi. Đối chiếu handoff cho hành vi nghiệp vụ gốc. Nếu thiếu chuẩn bắt buộc, báo theo §6 của `AGENTS.md`.
- Khi có `frontend-testing-debugging`, dùng các bước kiểm chứng luồng trên trình duyệt phù hợp. Ưu tiên `DESIGN.md` và tiêu chí V3 khi chỉ dẫn QA chung mâu thuẫn. Duy trì kiểm thử Playwright hiện có và tuân thủ Constitution, nghiệp vụ và các cổng Spec Kit.
- Xác định route, vai trò, trạng thái, quyền sở hữu, tiền điều kiện, thao tác, kết quả kỳ vọng và dòng truy vết. Dùng tài khoản và dữ liệu kiểm thử theo hướng dẫn repo. Loại thông tin xác thực và dữ liệu nhạy cảm khỏi log, screenshot và báo cáo.
- Chạy ứng dụng theo hướng dẫn repo và tái sử dụng script, fixture và cấu hình Playwright hiện có. Dùng trình duyệt để quan sát trực tiếp. Ghi rõ môi trường, công cụ, commit và giới hạn thực tế nếu một phép kiểm tra bị chặn.

## Chạy và quan sát

- Chụp và mở ảnh từ ứng dụng đang chạy ở 1440×900 và 1366×768 theo phạm vi yêu cầu trong V3. Kiểm tra workspace dày dữ liệu ở 1280×800, shell và tỷ lệ cột ở 1920×1080, cùng các viewport fallback theo kế hoạch. So sánh bố cục, điều hướng, phân cấp thông tin, chất lượng hiển thị, nội dung trong vùng nhìn đầu tiên, cắt chữ, cuộn và chồng lớp với bản thiết kế.
- Đi từ điểm vào đến kết quả và đếm các bước của tác vụ chính. Kiểm tra điều hướng theo vai trò, phím Tab và Enter, chỉ báo focus, tên truy cập, độ tương phản, thông báo lỗi, đóng modal bằng bàn phím và trả focus sau khi đóng modal hoặc drawer.
- Thao tác thật trên bảng, bộ lọc, form, modal và drawer. Kiểm tra trạng thái đang tải, có dữ liệu, rỗng, không có kết quả, lỗi và các trạng thái hiếm theo đặc tả. Kiểm tra trạng thái nút, xác nhận, lỗi gửi và dữ liệu sau thao tác ghi.
- Đối chiếu request và phản hồi API phục vụ từng thao tác. Kiểm tra console và network, kể cả lỗi hồi quy, request thất bại và phản hồi từ chối theo đặc tả. Dùng test API hiện có để kiểm tra vai trò, quyền sở hữu hoặc trạng thái bị từ chối. Kiểm chứng cả điều hướng trực tiếp đến route khi sai quyền và trạng thái UI sau lỗi. Dùng fixture riêng cho luồng ghi hoặc kiểm tra cạnh tranh.

## Đối chiếu và lưu bằng chứng

- Đối chiếu `screen-review-v3.csv`, `action-layout-api.csv`, `api-disposition.csv` và các ma trận bảo toàn nghiệp vụ, API và E2E có liên quan trong `docs/ui-ux/redesign-v3/traceability/`. Cập nhật đúng dòng theo kết quả đã quan sát và giữ trạng thái chờ cho phần chưa kiểm chứng.
- Ghi route, role, viewport, trạng thái, vị trí screenshot, đường dẫn kiểm thử và kết quả. Ghi sai lệch so với đặc tả, bước tái hiện và bản sửa. Chạy lại luồng và xem ảnh sau sửa. Dùng ledger và vị trí bằng chứng hiện có theo yêu cầu V3.
- Báo cáo riêng kết quả kiểm thử chức năng, quyền, API và đánh giá trực quan. Build hoặc test pass chỉ chứng minh các phép kiểm tương ứng. Ghi cổng xác nhận của chủ dự án theo kế hoạch V3 và bằng chứng nghiệm thu thực tế.
