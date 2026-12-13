# MASTER DIRECTIVE — REFERENCE-DRIVEN UI/UX REDESIGN (F01–F10)

Chủ dự án yêu cầu thiết kế lại toàn bộ frontend Supermarket CRM theo bộ đặc tả tại `docs/ui-ux/redesign/`. Đây là một đợt cải tiến giao diện và trải nghiệm, không phải triển khai lại F01–F10 hay bắt đầu F11.

## 1. Nguồn bắt buộc

Đọc AGENTS.md, Constitution đang có hiệu lực, docs/development-progress.md, Business Baseline và Spec Kit F01–F10. Đọc `docs/ui-ux/redesign/README.md`, 01–07, `screens/`, `traceability/` và mở `visual/design-reference.html` bằng trình duyệt nếu có. Đọc nguồn đối chiếu tại `docs/ui-ux/handoff/` (mốc 7cba5b5). Không lấy wireframe làm nguồn nghiệp vụ. Nếu HEAD khác mốc khảo sát, đối chiếu diff và điều chỉnh ledger theo nguồn thực, giữ các thay đổi của chủ dự án. Nếu hồ sơ thiếu, báo rõ trước khi dựa vào giả định.

## 2. Mục tiêu và quyền hạn

Thực hiện như Senior Product Designer + Frontend Engineer + QA: biến hệ thống thành sản phẩm bán lẻ hiện đại, dễ dùng, tiếng Việt, có shell phù hợp sáu role; bắt buộc Desktop-first cho cả sáu, kể cả DELIVERY_STAFF. Không mô phỏng giao diện điện thoại trên máy tính. Tablet/mobile chỉ là fallback responsive. Áp dụng quy chuẩn tokens, layout, typography, menu và đặc tả từng màn hình; không chỉ đổi màu/CSS. Giữ nghiệp vụ, chức năng, 81 API endpoints và contract, schema, session/CSRF, phân quyền, transaction, worker, payment, stock/points/promo và định nghĩa báo cáo. Không sửa backend/DB trong đợt này, không thêm chức năng ngoài baseline, không dùng dữ liệu mock trong app. Chỉ sử dụng API thực tế và đúng DTO/role/state. Không thêm dependency phức tạp hoặc thay stack.

Chủ dự án phê duyệt phạm vi và định hướng qua việc gửi prompt này; không suy diễn rằng mọi màn hình sau triển khai đã được nghiệm thu. Agent được tự thực hiện kiểm tra kỹ thuật trong phạm vi giao theo governance hiện hành, commit/push nhánh; mọi thay đổi ngoài phạm vi hoặc mâu thuẫn nghiệp vụ phải xin quyết định. Nghiệm thu trực quan cuối và tích hợp main vẫn chờ chủ dự án.

## 3. Thực hiện

1. Kiểm tra git status/branch/HEAD, source diff, khởi chạy demo/test cách ly. Chạy baseline tests theo lệnh repo; ghi bằng chứng. Tạo nhánh redesign riêng, không sửa trực tiếp main. Dùng các skill Spec Kit theo thứ tự Constitution yêu cầu để tạo change spec, clarify, plan, checklist, tasks, analyze. Không khởi tạo lại Spec Kit hoặc sửa spec đã nghiệm thu để che sai khác.
2. Áp dụng `02-design-system.md` vào Ant Design theme và layout chung. Giữ route/deep link, auth/activity/error semantics; giải quyết vấn đề shell trái role bằng UX guard dựa trên server, không coi client guard là bảo mật. Duy trì public catalog.
3. Triển khai từng nhóm theo `07-implementation-roadmap.md`: storefront/customer, POS, kho, giao, CSKH/shared, quản lý/báo cáo. Đọc file `screens/` tương ứng trước mỗi task. Tái sử dụng handler/state/API đã có, tách UI dần. Với màn hình shared, dùng đúng variant, không sao chép role ngoài quyền. Không bỏ control hiếm. Giữ tab state/draft hợp lệ, không lưu bí mật vào localStorage. Không tự tạo chart trend khi API không có chuỗi thời gian.
4. Sau mỗi nhóm: chạy app và test, chụp ảnh desktop 1440×900, 1366×768, 1280×800 phù hợp; kiểm tra 1920×1080 và fallback 768/390, so sánh với reference và source screenshot; quan sát ảnh thực nếu công cụ hỗ trợ, chỉnh layout đến tiêu chí. Đánh giá trạng thái populated/empty/loading/error/pending/permission. Nếu không có khả năng quan sát ảnh, ghi chưa xác minh và cung cấp screenshot. Không coi build pass là visual pass.
5. Điền `traceability/FR-screen-API-redesign.csv` (160 liên hệ nguồn), `API-preservation.csv` (81 endpoint), `interaction-preservation.csv` (226 khai báo nguồn), `screen-acceptance.csv`, `baseline-E2E.csv`. Phân biệt FR-level mapping và lời gọi trực tiếp; kiểm tra handler/DTO/guard/source. Mọi điều khiển nguồn phải giữ hoặc thay tương đương có giải thích, không đánh dấu 100% bằng số liệu giả. API nội bộ/không call trực tiếp không cần nút UI. Lưu test references, request/response đã khử dữ liệu nhạy cảm, screenshot, SHA, kết quả thực.
6. Ưu tiên khả năng sử dụng desktop: sidebar, bảng, toolbar, drawer, POS hai pane, Helpdesk nhiều pane, không ép bố cục mobile. Đặc biệt kiểm thử các ca trong `05-integration-and-states.md` và `06-verification-plan.md`: D07, D11, late/excess receipt, stock/point/offer concurrency, cancel/timeout, 2 lần giao fail, COD, support owner/transfer/close, review scope/30 ngày, M01–M28. Không sửa logic nghiệp vụ để test pass. Nếu selector thay đổi giữ assertion; không skip hoặc giảm coverage. Chạy build/lint, Jest/Supertest PG thật, Vitest, Playwright Chrome/Edge theo config, CI. Kiểm tra 34 E2E theo assertion, không coi 20 Playwright là 34 nghiệp vụ.
7. Commit/push sau giai đoạn hoặc nhóm task nhất quán theo AGENTS và Constitution. Cập nhật progress, ledger, checkpoint thường xuyên, kiểm tra CI theo SHA. Không force push/reset hard/xóa lịch sử/ghi đè thay đổi chủ dự án. Không commit screenshot nhạy cảm. Khi mở phiên mới, đọc tài liệu này và progress, xác minh Git, tiếp tục task chưa hoàn thành.
8. Converge toàn bộ, kiểm tra backend/API diff không có thay đổi ngoài quyền. Báo cáo màn hình trước/sau, trạng thái ledger và test, link CI, SHA, lỗi/gap còn chờ. Cung cấp hướng dẫn chạy bản mới trên branch redesign để chủ dự án dùng thử sáu role. Không tuyên bố đạt NFR-01 nếu chưa đo, không bắt đầu F11.

## 4. Cổng nghiệm thu

Đạt Quality Gate kỹ thuật theo `06-verification-plan.md` mới bàn giao. Tất cả dữ liệu hiển thị phải có nguồn thật, không thiếu hành động hoặc API cần thiết, không thay quyền, không còn lỗi nghiêm trọng đã biết. Kiểm tra trực quan là bắt buộc, không chỉ lint/test. Nếu gặp blocker báo rõ và tiếp tục phần độc lập được phép. Dừng để chủ dự án trực tiếp phê duyệt giao diện. Không tự merge vào main trước phê duyệt, không merge trực tiếp GitHub nếu chưa có quyền.

Bắt đầu bằng kiểm tra repo và lập change spec, sau đó thực hiện thực tế theo roadmap đã giao. Không chỉ báo cáo kế hoạch.
