# Tiến độ phát triển Supermarket CRM

Ngày cập nhật 2026-12-13. Nhật ký bám theo Git và bằng chứng thực tế.

| Hạng mục | Trạng thái |
| --- | --- |
| Phạm vi đợt phát triển | F01–F10, dừng trước F11. |
| Feature và giai đoạn hiện tại | F01 đã tích hợp main. F03 đạt Acceptance Verification kỹ thuật và đang tích hợp local. F02 chờ D07. |
| Nhánh và mốc feature | F01 main 9d100a4, F02 codex/002-membership-staff 19a2ba3, F03 codex/003-inventory-catalog với mốc API 294e67d và UI d436c2a. |
| Đã hoàn thành | Rà soát Baseline và UML, chốt kiến trúc, phê chuẩn Constitution 1.0.0, Specify và Clarify F01. Đã chuẩn bị dự thảo cơ chế quản trị và nhật ký này. |
| Còn lại | Tích hợp cục bộ F01 và chạy hồi quy, sau đó Specify/Clarify F02. |
| Build, migration và kiểm thử | Build và typecheck đạt. PostgreSQL 17 migration/seed đạt. Jest 10/10, Vitest 2/2, Edge local 10/10, Chrome Compose 10/10. CI từ xa chưa chạy. |
| Quality Gate | F01 đạt cổng tích hợp kỹ thuật theo ủy quyền. F02–F10 chưa bắt đầu. |
| Quyền Git | Chuẩn bị trên nhánh F01. Quyền tích hợp kỹ thuật cục bộ đã được cấp sau Quality Gate. Push và merge GitHub cần quyền riêng. |

## Quyết định và vấn đề mở

- Baseline V1.1, sáu vai trò, kiến trúc TypeScript/NestJS/React/PostgreSQL 17 và Docker theo hồ sơ đã xác nhận. F01-C01–C10 chốt hai cổng đăng nhập, định danh, chính sách mật khẩu, giới hạn và vòng đời phiên, bootstrap/seed và phạm vi nghiệm thu hai môi trường. [Kiến trúc](architecture-decisions.md) · [Đặc tả F01](../specs/001-foundation-auth/spec.md)
- Chủ dự án đã duyệt phạm vi ủy quyền kỹ thuật và tích hợp cục bộ. D07 thuộc phần khóa khẩn cấp của F02. D11 thuộc timeout và đối soát POS của F07. Đối chiếu phần nghiệp vụ còn mở khi đến từng feature. [Dự thảo ủy quyền](autonomous-development-governance-draft.md) · [Rà soát baseline](agent-baseline-review.md)

## Dependency và nghiệm thu

| Feature | Phụ thuộc | Trạng thái |
| --- | --- | --- |
| F01 | — | Acceptance Verification kỹ thuật đạt. |
| F02 | F01 | Chờ F01. D07 cần Clarify trước phần liên quan. |
| F03 | F01 | Qua cổng kỹ thuật. Chờ hồi quy sau tích hợp local. |
| F04 | F02, F03 | Chờ hồ sơ, hàng hóa và truy cập. |
| F05 | F02, F03, F04 | Chờ nền tảng bán hàng. |
| F06 | F05 | Chờ đơn hàng và thanh toán. |
| F07 | F05 | Chờ nền bán hàng. D11 cần Clarify trước phần liên quan. |
| F08 | F02, F05 | Chờ hội viên, nhân viên và đơn hàng. |
| F09 | F06, F07, F08 | Chờ mua hàng, giao hàng và hỗ trợ. |
| F10 | F06, F07, F08, F09 | Chờ nguồn dữ liệu báo cáo. |

**Đã kiểm chứng E2E-34 (Playwright), E2E-15 (HTTP với fixture giữ hàng) và E2E-27 (HTTP và UI tại ngưỡng).** 31 ca còn lại chờ tích hợp các feature liên quan. E2E-18 và E2E-28 cần F02 để chạy đầy đủ. Những ca bán hàng, giao hàng, hỗ trợ, đánh giá và báo cáo còn lại chờ các feature sở hữu theo danh mục nghiệm thu. Mỗi feature cập nhật mã ca, phụ thuộc thực tế và kết quả sau khi kiểm thử. [Roadmap](15-feature-roadmap.md) · [34 ca E2E](16-review-and-acceptance.md)

## Tiếp tục

Kiểm tra nhánh, commit mới nhất, working tree và feature pointer. Đọc nhóm việc đang làm bên dưới rồi tiếp tục từ task ghi nhận. Cập nhật nhật ký và commit tại mỗi nhóm Implement nhất quán, không chờ cuối feature.

## Hồ sơ ủy quyền

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Quyết định quản trị đã được chủ dự án phê duyệt ngày 2026-12-13. Trạng thái của từng cổng kỹ thuật được ghi khi vượt cổng.

## Mốc Implement F01

- T001–T003 nền tảng và schema tại ba5d20e. T004–T009 AUTH, portal và kiểm thử tại d1ef2b6. T010–T013 triển khai, vận hành và bổ sung Converge tại d3cb715 cùng commit nghiệm thu kế tiếp.
- T012 đã ghi bằng chứng tại quickstart F01. Đã tích hợp, rồi chuyển sang F02 và F03.
- Local PostgreSQL/Compose dùng volume riêng của dự án và DB kiểm thử riêng. Cấu hình tổng hợp nằm trong .env bị Git ignore. Node 24.24.0 đã giải nén trong TEMP supermarket-node-24.24.0. Bản cổng 8088 dùng stack và volume nghiệm thu riêng.

## Cổng kỹ thuật F01

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Approval Status: Approved under delegated authority for F01 local integration.
- Nghiệm thu cuối thuộc chủ dự án. CI từ xa và E2E liên feature chưa đủ dependency được theo dõi riêng.

## Phát triển song song F03

- F01 đã tích hợp tại 9d100a4 và hồi quy đạt sau tích hợp.
- F02 giữ trên nhánh codex/002-membership-staff tại 19a2ba3, chờ chủ dự án quyết định D07.
- Nhánh làm việc hiện tại: codex/003-inventory-catalog, từ main 9d100a4. Specify, Clarify theo baseline, Plan, Checklist, Tasks và Analyze đã hoàn thành. Implement đã có mã và bằng chứng thực thi. Đang chốt T009.
- Hiện T001/T002/T003 và API cho T005/T007 đã được triển khai. Migration PostgreSQL 17 local và build đạt. Jest 14/14 gồm E2E-15/27 ở tầng HTTP PostgreSQL và ca cạnh tranh, Vitest 2/2. Mốc API 294e67d. Giao diện và ca trình duyệt chạy đạt trên Chrome Compose 11/11, trong đó 10 ca hồi quy F01. Mốc UI/E2E d436c2a. Converge T010 đã thêm kiểm tra viewport hẹp và đồng bộ mô tả row lock. Edge Compose 11/11. Bước kế tiếp hồi quy main sau tích hợp. CI GitHub chờ quyền riêng.

## Cổng kỹ thuật F03 và bước tiếp tục

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Approval Status: Approved under delegated authority for F03 local integration.
- T001–T010 hoàn tất, bằng chứng tại quickstart F03. Kiểm tra main sau fast-forward, rồi chờ D07. Khi chủ dự án trả lời, tiếp tục nhánh F02 tại 19a2ba3, đồng bộ main để lấy F03, đặt feature pointer về specs/002-membership-staff và ghi quyết định vào Clarify trước Plan. Không có thay đổi F02 chưa commit. F04 cần F02 và F03.
