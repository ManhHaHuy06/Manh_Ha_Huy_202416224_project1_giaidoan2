# Tiến độ phát triển Supermarket CRM

Ngày cập nhật 2026-12-13. Nhật ký bám theo Git và bằng chứng thực tế.

| Hạng mục | Trạng thái |
| --- | --- |
| Phạm vi đợt phát triển | F01–F10, dừng trước F11. |
| Feature và giai đoạn hiện tại | F01 đã tích hợp main cục bộ; F02 đã Specify, đang Clarify D07. F03 độc lập sau F01. |
| Nhánh và mốc feature | F02 codex/002-membership-staff từ main 9d100a4. F01 trở thành nền tích hợp tại 9d100a4. |
| Đã hoàn thành | Rà soát Baseline và UML, chốt kiến trúc, phê chuẩn Constitution 1.0.0, Specify và Clarify F01. Đã chuẩn bị dự thảo cơ chế quản trị và nhật ký này. |
| Còn lại | Đợi chủ dự án trả lời D07 để tiếp tục phần liên quan F02. Trong khi chờ, chuyển sang F03 từ main. |
| Build, migration và kiểm thử | Build và typecheck đạt. PostgreSQL 17 migration/seed đạt. Jest 10/10, Vitest 2/2, Edge local 10/10, Chrome Compose 10/10. CI từ xa chưa chạy. |
| Quality Gate | F01 đạt cổng tích hợp kỹ thuật, đã fast-forward main và chạy hồi quy thành công. F02 chờ D07. F03–F10 chưa triển khai. |
| Quyền Git | Chuẩn bị trên nhánh F01. Quyền tích hợp kỹ thuật cục bộ đã được cấp sau Quality Gate. Push và merge GitHub cần quyền riêng. |

## Quyết định và vấn đề mở

- Baseline V1.1, sáu vai trò, kiến trúc TypeScript/NestJS/React/PostgreSQL 17 và Docker theo hồ sơ đã xác nhận. F01-C01–C10 chốt hai cổng đăng nhập, định danh, chính sách mật khẩu, giới hạn và vòng đời phiên, bootstrap/seed và phạm vi nghiệm thu hai môi trường. [Kiến trúc](architecture-decisions.md) · [Đặc tả F01](../specs/001-foundation-auth/spec.md)
- Chủ dự án đã duyệt phạm vi ủy quyền kỹ thuật và tích hợp cục bộ. D07 thuộc phần khóa khẩn cấp của F02. D11 thuộc timeout và đối soát POS của F07. Đối chiếu phần nghiệp vụ còn mở khi đến từng feature. [Dự thảo ủy quyền](autonomous-development-governance-draft.md) · [Rà soát baseline](agent-baseline-review.md)

## Dependency và nghiệm thu

| Feature | Phụ thuộc | Trạng thái |
| --- | --- | --- |
| F01 | — | Acceptance Verification kỹ thuật đạt và main đã hồi quy. |
| F02 | F01 | Specify xong. Đã hỏi chủ dự án về D07, chưa bắt đầu Plan/Implement phần bị ảnh hưởng. |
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

## Mốc Implement F01

- T001–T003 nền tảng và schema tại ba5d20e. T004–T009 AUTH, portal và kiểm thử tại d1ef2b6. T010–T013 triển khai, vận hành và bổ sung Converge tại d3cb715 cùng commit nghiệm thu kế tiếp.
- T012 đã ghi bằng chứng tại quickstart F01. Không còn thay đổi ngoài phạm vi F01. Đã fast-forward main tại 9d100a4, hồi quy build, Jest 10/10, Vitest 2/2, Edge Playwright 10/10. F02 đã Specify và đang chờ quyết định về D07.
- Local PostgreSQL/Compose dùng volume riêng của dự án và DB kiểm thử riêng. Cấu hình tổng hợp nằm trong .env bị Git ignore. Node 24.24.0 đã giải nén trong TEMP supermarket-node-24.24.0. Bản cổng 8088 dùng stack và volume nghiệm thu riêng.

## Cổng kỹ thuật F01

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Approval Status: Approved under delegated authority for F01 local integration.
- Nghiệm thu cuối thuộc chủ dự án. CI từ xa và E2E liên feature chưa đủ dependency được theo dõi riêng.

## Điểm dừng F02

- Task hiện tại: Clarify D07. Bản nháp F02 chỉ có đặc tả và checklist, chưa có mã nguồn F02.
- Thay đổi chưa commit sau mốc này: không có trong F02. Cơ sở làm tiếp là F02 spec và quyết định D07 khi chủ dự án cung cấp.
- Trong khi chờ D07, F03 đủ phụ thuộc vì chỉ cần F01. Tạo nhánh F03 từ main đã hồi quy, dùng feature pointer riêng và giữ nhánh F02 để tiếp tục sau.
