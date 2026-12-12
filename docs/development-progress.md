# Tiến độ phát triển Supermarket CRM

Ngày cập nhật 2026-12-13. Nhật ký bám theo Git và bằng chứng thực tế.

| Hạng mục | Trạng thái |
| --- | --- |
| Phạm vi đợt phát triển | F01–F10, dừng trước F11. |
| Feature và giai đoạn hiện tại | F01 Foundation & Authentication đã hoàn tất Clarify, đã có phê duyệt cơ chế tự chủ. Plan, Checklist, Tasks và Analyze hoàn tất. Đang triển khai. |
| Nhánh và mốc feature | `codex/001-foundation-auth`, mốc Clarify `2f98b71`, mốc Specify `b36d3b6`. Constitution ban đầu 1.0.0 tại `5263352`. |
| Đã hoàn thành | Rà soát Baseline và UML, chốt kiến trúc, phê chuẩn Constitution 1.0.0, Specify và Clarify F01. Đã chuẩn bị dự thảo cơ chế quản trị và nhật ký này. |
| Còn lại | Tiếp tục Plan → Checklist → Tasks → Analyze → Implement → Converge → Testing/Acceptance cho F01. Sau đó đi theo dependency F02–F10. |
| Build, migration và kiểm thử | Ứng dụng F01 đang triển khai. Build frontend/backend và migration/seed PostgreSQL 17 local đã chạy. Lần kiểm thử gần nhất: Jest 10/10 (gồm HTTP trên PostgreSQL thật, đồng thời và mở lại backend), Vitest 2/2, Edge local 10/10 và Chrome Compose 10/10. Đang chạy lại Compose với corpus offline sau Converge. Hai checklist yêu cầu đã được rà. Bằng chứng chạy ứng dụng thuộc T012, hiện đang chờ. CI từ xa chưa chạy. |
| Quality Gate | F01 chưa đến cổng tích hợp kỹ thuật. F02–F10 chưa bắt đầu. |
| Quyền Git | Chuẩn bị trên nhánh F01. Quyền tích hợp kỹ thuật cục bộ đã được cấp sau Quality Gate. Push và merge GitHub cần quyền riêng. |

## Quyết định và vấn đề mở

- Baseline V1.1, sáu vai trò, kiến trúc TypeScript/NestJS/React/PostgreSQL 17 và Docker theo hồ sơ đã xác nhận. F01-C01–C10 chốt hai cổng đăng nhập, định danh, chính sách mật khẩu, giới hạn và vòng đời phiên, bootstrap/seed và phạm vi nghiệm thu hai môi trường. [Kiến trúc](architecture-decisions.md) · [Đặc tả F01](../specs/001-foundation-auth/spec.md)
- Chủ dự án đã duyệt phạm vi ủy quyền kỹ thuật và tích hợp cục bộ. D07 thuộc phần khóa khẩn cấp của F02. D11 thuộc timeout và đối soát POS của F07. Đối chiếu phần nghiệp vụ còn mở khi đến từng feature. [Dự thảo ủy quyền](autonomous-development-governance-draft.md) · [Rà soát baseline](agent-baseline-review.md)

## Dependency và nghiệm thu

| Feature | Phụ thuộc | Trạng thái |
| --- | --- | --- |
| F01 | — | Clarify xong. Nghiệm thu runtime AUTH và Foundation đang chờ triển khai. |
| F02 | F01 | Chờ F01. D07 cần Clarify trước phần liên quan. |
| F03 | F01 | Chờ F01. |
| F04 | F02, F03 | Chờ hồ sơ, hàng hóa và truy cập. |
| F05 | F02, F03, F04 | Chờ nền tảng bán hàng. |
| F06 | F05 | Chờ đơn hàng và thanh toán. |
| F07 | F05 | Chờ nền bán hàng. D11 cần Clarify trước phần liên quan. |
| F08 | F02, F05 | Chờ hội viên, nhân viên và đơn hàng. |
| F09 | F06, F07, F08 | Chờ mua hàng, giao hàng và hỗ trợ. |
| F10 | F06, F07, F08, F09 | Chờ nguồn dữ liệu báo cáo. |

**E2E-34 đã chạy và đạt trên Edge local và Chrome Compose.** 33 ca còn lại chờ các feature liên quan. E2E-18 và E2E-28 cần F02 để chạy đầy đủ. Những ca bán hàng, giao hàng, hỗ trợ, đánh giá và báo cáo còn lại chờ các feature sở hữu theo danh mục nghiệm thu. Mỗi feature cập nhật mã ca, phụ thuộc thực tế và kết quả sau khi kiểm thử. [Roadmap](15-feature-roadmap.md) · [34 ca E2E](16-review-and-acceptance.md)

## Tiếp tục

Kiểm tra nhánh, commit mới nhất, working tree và feature pointer. Đọc nhóm việc đang làm bên dưới rồi tiếp tục từ task ghi nhận. Cập nhật nhật ký và commit tại mỗi nhóm Implement nhất quán, không chờ cuối feature.

## Hồ sơ ủy quyền

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Quyết định quản trị đã được chủ dự án phê duyệt ngày 2026-12-13. Trạng thái của từng cổng kỹ thuật được ghi khi vượt cổng.

## Nhóm Implement đang thực hiện

- T001–T003: Node 24.24.0, npm install, build hai workspace và migration PostgreSQL 17 đã kiểm chứng. Mốc nền tảng ba5d20e.
- T004–T009: AUTH API, UI, bootstrap và test thực tế. Lỗi HTTP 403 ban đầu đến từ cách Supertest mở server riêng cho yêu cầu CSRF và yêu cầu ghi. Đã dùng một server lắng nghe cố định và lấy proof trước, ca tích hợp đã đạt. Vitest dùng stub matchMedia cho môi trường jsdom.
- T010–T011: Compose/Nginx, Playwright, CI và hướng dẫn đã có. Edge local và Chrome Compose đạt 10/10 mỗi lượt, xác minh bootstrap CLI lặp và restart API Compose/PostgreSQL giữ phiên ở cả hai môi trường. CI từ xa chưa chạy.
- T013 (Converge): nối corpus SHA-1 offline qua mount chỉ đọc, thêm test xác nhận dấu vân tay bị chặn. Unit/integration đã đạt. Đang chờ build lại Docker và chạy bộ Playwright trên một Compose project có volume mới. T012 chờ kết quả cuối trước khi đánh dấu Quality Gate.
- Local PostgreSQL đang chạy với volume của dự án và DB kiểm thử riêng. Cấu hình tổng hợp nằm trong .env bị Git ignore. Node 24.24.0 được giải nén ngoài repo ở TEMP supermarket-node-24.24.0. Đọc npm scripts và Compose để tiếp tục, không in bí mật.
- T012, tích hợp main, F02–F10 còn chờ. Chưa chạy CI từ xa hoặc xác nhận Quality Gate. Sau commit nhóm triển khai này, tiếp tục từ T012 và T013, không lặp lại Specify/Clarify.
