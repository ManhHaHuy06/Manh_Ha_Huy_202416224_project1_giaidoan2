# Tiến độ phát triển Supermarket CRM

Ngày cập nhật 2026-12-13. Nhật ký bám theo Git và bằng chứng thực tế.

| Hạng mục | Trạng thái |
| --- | --- |
| Phạm vi đợt phát triển | F01–F10, dừng trước F11. |
| Feature và giai đoạn hiện tại | F01 Foundation & Authentication đã hoàn tất Clarify, chờ cổng phê duyệt một lần cho cơ chế tự chủ. Bước kỹ thuật kế tiếp là Plan. |
| Nhánh và mốc feature | `codex/001-foundation-auth`, mốc Clarify `2f98b71`, mốc Specify `b36d3b6`. Constitution hiện hành 1.0.0 tại `5263352`. |
| Đã hoàn thành | Rà soát Baseline và UML, chốt kiến trúc, phê chuẩn Constitution 1.0.0, Specify và Clarify F01. Đã chuẩn bị dự thảo cơ chế quản trị và nhật ký này. |
| Còn lại | Sau phê duyệt, áp dụng sửa đổi Constitution/AGENTS và tiếp tục Plan → Checklist → Tasks → Analyze → Implement → Converge → Testing/Acceptance cho F01. Sau đó đi theo dependency F02–F10. |
| Build, migration và kiểm thử | Chưa có ứng dụng, build, migration hay test runtime. Checklist đặc tả F01 15/16, mục còn lại chờ bằng chứng chạy ứng dụng. CI từ xa chưa chạy. |
| Quality Gate | F01 chưa đến cổng tích hợp kỹ thuật. F02–F10 chưa bắt đầu. |
| Quyền Git | Chuẩn bị trên nhánh F01. Quyền tích hợp kỹ thuật cục bộ đang chờ phê duyệt. Push và merge GitHub cần quyền riêng. |

## Quyết định và vấn đề mở

- Baseline V1.1, sáu vai trò, kiến trúc TypeScript/NestJS/React/PostgreSQL 17 và Docker theo hồ sơ đã xác nhận. F01-C01–C10 chốt hai cổng đăng nhập, định danh, chính sách mật khẩu, giới hạn và vòng đời phiên, bootstrap/seed và phạm vi nghiệm thu hai môi trường. [Kiến trúc](architecture-decisions.md) · [Đặc tả F01](../specs/001-foundation-auth/spec.md)
- Cổng hiện tại cần duyệt phạm vi ủy quyền kỹ thuật và tích hợp cục bộ. D07 thuộc phần khóa khẩn cấp của F02. D11 thuộc timeout và đối soát POS của F07. Đối chiếu phần nghiệp vụ còn mở khi đến từng feature. [Dự thảo ủy quyền](autonomous-development-governance-draft.md) · [Rà soát baseline](agent-baseline-review.md)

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

**34 ca E2E đều chưa chạy.** E2E-34 về hành vi AUTH chờ F01. E2E-18 và E2E-28 cần F02 để chạy đầy đủ. Những ca bán hàng, giao hàng, hỗ trợ, đánh giá và báo cáo còn lại chờ các feature sở hữu theo danh mục nghiệm thu. Mỗi feature cập nhật mã ca, phụ thuộc thực tế và kết quả sau khi kiểm thử. [Roadmap](15-feature-roadmap.md) · [34 ca E2E](16-review-and-acceptance.md)

## Tiếp tục sau khi có phê duyệt

Kiểm tra nhánh, commit mới nhất và working tree. Xác minh phê duyệt dự thảo, áp dụng đúng các điều khoản được duyệt, rồi dùng `$speckit-plan` với feature pointer `specs/001-foundation-auth`. Cập nhật nhật ký sau mỗi giai đoạn quan trọng và khi chuyển feature.
