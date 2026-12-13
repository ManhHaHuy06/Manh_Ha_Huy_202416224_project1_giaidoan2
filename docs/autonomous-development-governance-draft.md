# Dự thảo ủy quyền phát triển F01–F10

**Trạng thái** — Chủ dự án phê duyệt ngày 2026-12-13. Tài liệu lưu đề xuất tại commit 14347b5. Nội dung đề xuất bên dưới lưu bối cảnh Constitution 2.0.0. Quy tắc hiện hành theo Constitution 3.0.0 và AGENTS.md.

## Căn cứ và phạm vi

Constitution, nguyên tắc IX và mục Quy trình, yêu cầu duyệt đặc tả và thiết kế trước Implement. Nguyên tắc X và AGENTS.md §§6–8 yêu cầu quyền của chủ dự án đối với chuyển giai đoạn và tích hợp. Điều chỉnh đề xuất giữ nguyên các cổng và bằng chứng, đồng thời chỉ định ai xác nhận phần kỹ thuật trong đợt F01–F10. Đề xuất **Constitution 2.0.0** vì quyền xác nhận một số cổng được định nghĩa lại. Ngày phê chuẩn ban đầu của dự án vẫn là 2026-12-13. Ngày sửa đổi sẽ lấy theo ngày chủ dự án phê duyệt bản này. [Constitution](../.specify/memory/constitution.md) · [AGENTS](../AGENTS.md)

Bắt đầu từ F01 sau Clarify, kết thúc khi F01–F10 đạt Quality Gate và có báo cáo bàn giao. F11 nằm ngoài đợt ủy quyền. Baseline V1.1, kiến trúc đã duyệt và quyền theo ma trận tiếp tục áp dụng.

## Nội dung dự thảo Constitution

| Vị trí | Nội dung đề xuất |
| --- | --- |
| IX và mục **Trước Implement** | Sau khi chủ dự án ủy quyền bằng văn bản, agent được xác nhận tính đầy đủ và nhất quán của Spec, Plan, Checklist, Tasks và Analyze cho phần kỹ thuật thuộc F01–F10. Chỉ chuyển sang Implement sau khi các tài liệu đã được rà soát, kết quả được ghi và mọi điểm chặn của phần thực hiện đã được xử lý. Nội dung nghiệp vụ phải truy về Baseline hoặc quyết định chủ dự án đã xác nhận. |
| X và mục **Trước nghiệm thu** | Nghiệm thu kỹ thuật theo Quality Gate là điều kiện để tích hợp cục bộ trong phạm vi được ủy quyền. Agent ghi kết quả, commit và chạy hồi quy sau tích hợp. Chủ dự án giữ quyền nghiệm thu cuối. Đề xuất ban đầu giữ quyền phê duyệt riêng cho push và merge. Quyền push hiện áp dụng theo mục sửa đổi bên dưới. |
| **Governance** | Chủ dự án phê duyệt một lần cơ chế kỹ thuật và quyền tích hợp cục bộ nêu trong đề xuất này. Ủy quyền có hiệu lực với F01–F10 và kết thúc khi bàn giao đợt này hoặc khi chủ dự án thu hồi. Quyết định về nghiệp vụ, quyền truy cập, phạm vi, tiêu chí nghiệm thu, kiến trúc, stack, Constitution và thao tác phá hủy thuộc chủ dự án. Các điều khoản bắt buộc còn lại của Constitution tiếp tục áp dụng. |

## Nội dung dự thảo AGENTS.md

- **§6, cổng Spec Kit** — Thực hiện đủ Specify → Clarify → Plan → Checklist → Tasks → Analyze → Implement → Converge → Testing và Acceptance Verification. Agent tự xác nhận cổng kỹ thuật theo cơ chế đã được duyệt và ghi bằng chứng. Clarify dùng các quyết định đã xác nhận. Mâu thuẫn hoặc quyết định nghiệp vụ còn mở chuyển chủ dự án, tạm dừng phần bị ảnh hưởng. F01 tiếp tục từ đặc tả đã Clarify tại `2f98b71`.
- **§§7–8, quyền và tích hợp** — Trong phạm vi ủy quyền, agent được thiết kế, cài dependency đã duyệt, triển khai, kiểm thử, commit và tích hợp vào `main` cục bộ sau Quality Gate. Trước khi tích hợp, xác nhận nhánh và working tree, bảo toàn thay đổi người dùng. Sau tích hợp, chạy hồi quy rồi mới lấy `main` làm nền cho feature kế tiếp. Theo đề xuất ban đầu, push/merge từ xa và thay đổi quy tắc nghiệp vụ, quyền, kiến trúc, phạm vi, tiêu chí nghiệm thu hoặc Constitution cần quyết định riêng.
- **§§10–12, bằng chứng và tiến độ** — Áp dụng Quality Gate bên dưới mỗi feature. Ghi ca chưa chạy, ca chờ dependency và trách nhiệm đóng trong `docs/development-progress.md`. Nghiệm thu kỹ thuật của agent là căn cứ tiếp tục tích hợp. Chủ dự án quyết định nghiệm thu cuối.

## Điều phối sau phê duyệt

Bắt đầu F01 bằng Plan trên nhánh hiện tại. Giữ các quyết định F01-C01–C10; khi Plan, dùng những điều đã chốt để thiết kế điều kiện chấp nhận đăng nhập, phiên, giới hạn và bootstrap. Dùng các skill đã cài theo trình tự đầy đủ, điều phối thủ công vì workflow bundled không bao gồm mọi cổng yêu cầu. Mỗi feature dùng nhánh riêng, cùng một đầu vào tích hợp đã kiểm chứng. [Đặc tả F01](../specs/001-foundation-auth/spec.md) · [Quy trình đã kiểm tra](implementation-readiness.md)

| Thứ tự mục tiêu | Phụ thuộc | Điều phối |
| --- | --- | --- |
| F01 | — | Foundation + AUTH, nghiệm thu cả dev local và Docker Compose theo spec hiện tại. |
| F02, F03 | F01 | F02 giải quyết D07 ở phần liên quan. F03 có thể tiếp tục sau F01 nếu F02 chờ quyết định và Git cho phép. |
| F04 | F02, F03 | Promotion dùng hồ sơ và hàng hóa đã tích hợp. |
| F05 | F02, F03, F04 | Cart, Order, Payment, Loyalty kiểm chứng giao dịch và giữ tài nguyên trên PostgreSQL. |
| F06, F07, F08 | F06/F07 cần F05. F08 cần F02, F05. | Làm tuần tự khi đủ phụ thuộc. D11 chặn phần POS liên quan của F07. Có thể tiếp tục feature độc lập đã đủ phụ thuộc trong lúc chờ. |
| F09, F10 | F09 cần F06–F08. F10 cần F06–F09. | Nghiệm thu nguồn đánh giá và đối soát báo cáo, sau đó dừng trước F11. |

Đọc lại các phát hiện theo feature trong [báo cáo baseline](agent-baseline-review.md) khi Specify và Clarify. Khi cần quyết định, gộp vấn đề liên quan cùng nguồn, phương án, khuyến nghị, ảnh hưởng và task bị chặn. Chỉ tiếp tục công việc độc lập có đủ phụ thuộc. [Roadmap](15-feature-roadmap.md)

## Quality Gate và tích hợp cục bộ

1. Đối chiếu FR/BR/UC/AT/NFR/UML/E2E thuộc phạm vi, quyền và các quyết định Clarify. Analyze và Converge phải xử lý các sai khác. Các bổ sung sau Converge chỉ thuộc spec đã duyệt.
2. Ghi bằng chứng build, migration, unit, integration, phân quyền, giao dịch trên PostgreSQL thật, kiểm thử đồng thời và E2E khi áp dụng. Xác nhận hồi quy các feature phụ thuộc. Đối chiếu CI từ xa theo SHA và ghi riêng với kết quả local.
3. Ghi ca E2E chưa đủ dependency kèm lý do, feature sở hữu và mốc chạy. Ca chưa chạy giữ trạng thái chờ. Ca thuộc phạm vi đã đủ dependency mà vẫn thất bại, lỗi nghiêm trọng, sai phân quyền, vi phạm transaction hoặc vi phạm Constitution đều chặn tích hợp.
4. Rà soát tính đơn giản, tài liệu và phạm vi thay đổi. Commit đơn vị nhất quán rồi tích hợp cục bộ khi có quyền. Chạy lại hồi quy sau tích hợp. Nếu hồi quy thất bại, dừng feature phụ thuộc và sửa trên nhánh phù hợp, bảo toàn lịch sử Git.
5. Ghi kết quả vào nhật ký tiến độ và báo cáo nghiệm thu kỹ thuật. Sau F10, tổng hợp trạng thái 34 ca E2E, môi trường chạy, migration/seed, commit và vấn đề còn mở để chủ dự án nghiệm thu.

**Phê duyệt cần thiết** — Xác nhận một lần bản sửa đổi Constitution 2.0.0, các điều chỉnh AGENTS.md và quyền xác nhận cổng kỹ thuật, tích hợp cục bộ `main` trong F01–F10 theo các điều kiện trên. Sau phê duyệt, áp dụng bản sửa đổi, ghi mốc hiệu lực và tiếp tục từ Plan của F01.

## Sửa đổi đã phê duyệt về Git

Ngày 2026-12-13, chủ dự án cấp quyền commit và push thường lệ lâu dài cho công việc được giao. Constitution tăng từ 2.0.0 lên 3.0.0 vì nguyên tắc X chuyển từ yêu cầu duyệt riêng từng lần push sang ủy quyền thường trực. Phần Governance ghi thẩm quyền, hiệu lực qua các phiên và phạm vi. Ngày Ratified giữ nguyên.

Chuyển tiếp bằng cách áp dụng quy tắc mới trong AGENTS.md §§7–8, tài liệu readiness và nhật ký tiến độ. Push nhánh feature sau commit hợp lệ, thiết lập upstream khi cần, tích hợp cục bộ theo quyền hiện có và Quality Gate, rồi push main sau hồi quy đạt. Kiểm tra CI theo SHA và ghi kết quả thực tế. Giữ bằng chứng phê duyệt kỹ thuật F01–F10 theo phiên bản có hiệu lực tại từng mốc. Quản trị nghiệp vụ, quyền tích hợp và nghiệm thu cuối tiếp tục theo phê duyệt tương ứng. [Constitution](../.specify/memory/constitution.md) · [AGENTS](../AGENTS.md)
