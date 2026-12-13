# 07 — Roadmap triển khai UI/UX redesign

Không tạo F12 giả hoặc thay roadmap gốc. Đây là change scope trên F01–F10 sau phê duyệt định hướng thiết kế. Dùng branch riêng theo AGENTS, ví dụ `codex/ui-ux-redesign` nếu phù hợp convention, không khởi tạo lại Spec Kit. Nếu quy trình feature naming/pointer bắt buộc khác, tuân thủ repository hiện tại; không ghi đè specs đã nghiệm thu. Dùng đầy đủ các skill đã cài để xây change spec, clarify mâu thuẫn, plan, checklist, tasks, analyze, implement, converge, testing. Không coi tài liệu này là phê duyệt của chủ dự án cho thay đổi ngoài scope.

| Mốc | Deliverable cụ thể | Gate trước mốc tiếp |
|---|---|---|
| R0 — Xác minh và đặc tả | HEAD/source snapshot diff, đọc handoff + redesign, baseline tests, audit UI/permission/API gap, Spec/Clarify/Plan/Checklist/Tasks/Analyze | Scope frontend được phê duyệt; không blocker nghiệp vụ; baseline kết quả thật |
| R1 — Foundation | Theme tokens, app shell và route role gate, account menu, page/table/form/status components nhẹ, auth/public entry | Không phá login/session, direct URL, CSRF; visual mẫu auth + shell; test F01 |
| R2 — Storefront/customer | Catalog/detail, landing, profile/addresses, cart/checkout, order list/detail, loyalty, POS review, customer support variant | API+FR ledger; payment, stock/points, review, profile, desktop và responsive fallback; screenshot trước/sau |
| R3 — POS | Split view, 3 tabs, member/offer tools, attempt and invoice details, D11 | UX-POS-01/02, tiền mặt/mô phỏng, idempotency, refund, tests POS |
| R4 — Kho | Tabs product/category, table, forms, movement/history | Cập nhật giá/tồn/threshold và history, tests inventory |
| R5 — Delivery | Desktop StaffShell, 3 tab bảng, queue privacy, drawer chi tiết, actions & history | Claim race, return, COD, 2 fail, screenshots desktop 1440/1366/1280 và fallback |
| R6 — Support & Reviews | Inbox 3 pane staff, customer, manager variant; availability, transfer, review scope; shared directory | Ticket lifecycle, polling, role scope, review eligibility; F08/F09 tests |
| R7 — Manager & reports | Staff/member directory manager actions, promotions, dashboard M01–M28, direct Feedback nav | D07, campaign validation, metrics nested and null, snapshot; F02/F04/F10 |
| R8 — Converge & acceptance | Full ledger review, all tests, 34 E2E cross-check, screenshot matrix, CI, review backend diff, docs/handoff | All gates in 06-verification-plan; chủ dự án nghiệm thu UI trước main |

R2 customer support variant có thể đợi R6 để triển khai trọn vẹn shared component, ghi trạng thái pending rõ; không nhân bản component và không pass R2 support khi chưa làm. R3 shared directory/preview có thể hoàn thiện cùng shared variant, tránh sửa đi sửa lại; không thay API. Làm tuần tự nhóm ổn định; refactor cục bộ, không rewrite một lần toàn frontend.

## Checkpoint

Sau từng giai đoạn Spec Kit, mỗi nhóm màn hình, sửa lỗi/kiểm thử quan trọng: cập nhật `docs/development-progress.md` hoặc mục liên kết đến nhật ký redesign; ghi branch, SHA, working tree, screen IDs, task, FR/API/interaction ledger đã xác minh, ảnh, test, blocker, next task. Commit thực tế theo Conventional Commits; push feature branch theo Constitution 3.0.0/quyền còn hiệu lực; kiểm tra CI theo SHA. Không tạo commit giả, không đổi lịch sử. Khi hết context/hạn mức, đọc AGENTS/Constitution/Progress và folder này, đối chiếu Git, tiếp tục từ checkpoint, không làm lại. Không đưa .env, token, dữ liệu thật, ZIP lớn lên remote.

## Điều kiện dừng

Dừng trước F11. Không merge main hoặc GitHub PR cho redesign khi chưa được chủ dự án phê duyệt UI sau khi trải nghiệm; quyền push thường lệ không đồng nghĩa quyền merge. Không ghi rằng chủ dự án đã phê duyệt từng gate nếu thực tế chỉ delegated. Nếu cần đổi nghiệp vụ/backend/DTO/schema/stack, xin quyết định riêng. Nếu lỗi Critical hoặc thiếu test không xử lý an toàn, ghi blocker. Không dùng một bản thiết kế tĩnh thay ứng dụng thực. Bàn giao link nhánh, SHA, README chạy, ảnh trước/sau, ledger hoàn chỉnh, kết quả CI, danh sách lỗi/hạn chế, NFR-01/F11 còn chờ, yêu cầu nghiệm thu cuối.
