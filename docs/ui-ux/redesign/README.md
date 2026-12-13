# Supermarket CRM — Hồ sơ thiết kế lại UI/UX · Desktop-first v2

**Mốc nguồn:** main `7cba5b5`, hồ sơ `UI_UX_Design_Handoff.zip` ngày 13/12/2026.  **Trạng thái:** đặc tả thiết kế đề xuất để chủ dự án duyệt; chưa triển khai, chưa chạy lại ứng dụng sau redesign. Phạm vi F01–F10, không triển khai F11.

## Bắt đầu

1. Giải nén thư mục `Supermarket_UIUX_Redesign/` vào repository tại `docs/ui-ux/redesign/` (các file trong thư mục này nằm trực tiếp dưới `redesign/`). Giữ hồ sơ khảo sát đã có tại `docs/ui-ux/handoff/`; nếu chưa có, giải nén `UI_UX_Design_Handoff.zip` để giữ đúng cấu trúc `handoff/`.
2. Mở `visual/design-reference.html` trong trình duyệt để xem mẫu bố cục và phong cách. Đây là bản tham chiếu tĩnh, không phải UI chạy thực tế; dữ liệu minh họa không được sử dụng thay API.
3. Chủ dự án đọc/duyệt `01-product-design.md`, `02-design-system.md`, `03-navigation.md` và các mẫu trực quan. Khi đồng ý, gửi `MASTER_IMPLEMENTATION_PROMPT.md` cho Codex. Không cần dán lại toàn bộ tài liệu vào context; Agent đọc theo nhóm task.
4. Codex xác minh HEAD, so sánh với mốc nguồn, mở nhánh riêng, lập đặc tả thay đổi theo Spec Kit và triển khai từng nhóm. Không tự tích hợp main trước khi chủ dự án nghiệm thu UI mới; commit/push nhánh theo Constitution hiện hành.

## Tài liệu chính

| File | Vai trò |
|---|---|
| 01-product-design.md | Mục tiêu, quyết định thiết kế, thứ tự ưu tiên, cách bảo toàn nghiệp vụ |
| 02-design-system.md | Design tokens, bố cục, component, responsive, accessibility |
| 03-navigation.md | Điều hướng theo từng vai trò, danh sách route, cổng truy cập |
| 04-reporting-design.md | Thiết kế đúng cả 28 chỉ số và các trường thành phần |
| 05-integration-and-states.md | API integration, auth, state, tính nhất quán, các khoảng trống phải kiểm tra |
| 06-verification-plan.md | Kế hoạch kiểm thử, 34 kịch bản baseline, Visual Quality Gate |
| 07-implementation-roadmap.md | Thứ tự làm việc, checkpoint, nghiệm thu, bàn giao |
| screens/01–08 | Đặc tả 27 mã màn hình, các biến thể role, desktop-first và fallback responsive, hành vi, API/FR và ca nghiệm thu |
| traceability/FR-screen-API-redesign.csv | 160 dòng nguồn + vị trí mới, trạng thái cần xác minh |
| traceability/API-preservation.csv | 81 endpoint, phân loại, giữ hợp đồng, bằng chứng chờ |
| traceability/interaction-preservation.csv | 226 khai báo tương tác JSX nguồn; ledger kiểm soát không thất lạc điều khiển |
| traceability/screen-acceptance.csv | Danh sách nghiệm thu theo mã màn hình/role, gồm catalog đã xác thực |
| traceability/baseline-E2E.csv | 34 kịch bản nghiệp vụ với mục tiêu kết quả nguồn |
| visual/design-reference.html | Bản mẫu tĩnh định hướng cho từng nhóm người sử dụng |
| MASTER_IMPLEMENTATION_PROMPT.md | Chỉ thị triển khai Codex |

## Nguồn và giới hạn

Tài liệu dựa trên các file của hồ sơ handoff: `00-system-overview`, `01-role-permission-matrix`, `02-business-rules`, `03-functional-inventory`, `04-screen-inventory`, `05-user-flows`, `06-screen-specifications`, `07-api-catalog`, `08-api-contracts`, `09-screen-function-api-matrix`, `10-data-dictionary`, `11-reporting-metrics`, `12-testing-inventory`, `13-current-ui-audit`, `14-screenshots`, `15-source-code-map`, `16-redesign-constraints`, `17-coverage-gaps`, `18-source-documents`. Các liên kết nguồn trong hồ sơ gốc vẫn là căn cứ chi tiết. Đặc tả này không sao chép toàn bộ mã nguồn và không thay thế quyết định nghiệp vụ đã được duyệt.

Handoff ghi 54 FR, 16 BR, 54 UC, 23 khai báo route, 27 mã màn hình, 81 endpoint, 104 screenshot, 160 dòng ma trận, 226 khai báo tương tác AST, 34 E2E baseline; 41 endpoint quan sát runtime đã chuẩn hóa. Các con số là kiểm kê ở mốc khảo sát, không chứng minh 100% hành vi đã chạy. Đã đối chiếu danh mục, ảnh hiện trạng tiêu biểu và mã UI trong bản sao nguồn. OpenAPI còn thiếu response schema/lỗi; nhiều mapping là quan hệ theo FR, không phải call trực tiếp. Không suy diễn thêm API hoặc quyền. Tất cả trạng thái PENDING trong ledger phải được Codex kiểm chứng bằng source/actual runtime trước nghiệm thu. NFR-01 và nghiệm thu cuối còn chờ; không tuyên bố chúng đã đạt.

## Điều chỉnh v2

Cả sáu vai trò ưu tiên máy tính; giao hàng chuyển từ card/mobile-first sang workspace bảng + drawer. Các API, FR, 226 tương tác và 34 E2E được giữ nguyên; chỉ bổ sung cột bằng chứng desktop trong ledger screen-acceptance. Bản mẫu HTML là thiết kế tĩnh, không kết nối backend.
