# Kế hoạch Desktop V3 — Phase 0–2

Thi hành [07-execution-plan](../../docs/ui-ux/redesign-v3/07-execution-plan.md). React, Vite, Ant Design, Playwright và Compose hiện tại. Backend, migration, API, session/CSRF và quyền giữ nguyên theo Constitution 3.0.0.

1. Đồng bộ nguồn thiết kế và handoff. Chạy baseline; kiểm tra phản hồi tiền mặt và trạng thái lần thu, giữ assertion UI gốc.
2. Phase 0 lập ma trận chênh lệch từ route/component tới API và quyền. Đối chiếu Spec Kit theo từng giai đoạn và giữ checkpoint.
3. Phase 1 tập trung vào `App.tsx`, `WorkspaceShell.tsx`, CSS shell và các ca F01: registry vai trò, xác minh landing, shared navigation, storefront và account. Giữ trực tiếp URL và kiểm tra lỗi quyền.
4. Phase 2 dùng `CustomerSupport.tsx`, trang tra cứu và phản hồi. Đối chiếu từng hành động với API-065–078 theo ma trận, giữ server làm nguồn quyền/trạng thái, kiểm tra polling và quyền sở hữu.
5. Converge, lint/build, hồi quy, Playwright và ảnh thực theo kích thước yêu cầu. Sau khi đủ bằng chứng, trình chủ dự án xác nhận Phase 2.
