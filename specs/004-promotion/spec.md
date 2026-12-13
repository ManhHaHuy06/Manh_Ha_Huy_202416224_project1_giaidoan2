# Feature Specification: F04 — Promotion

**Feature Branch**: codex/004-promotion
**Created**: 2026-12-13
**Status**: Clarified — chính sách giảm giới hạn đã được chủ dự án duyệt
**Input**: Baseline V1.1, Constitution 2.0.0, F02 và F03 làm nền.

## Clarifications

### Session 2026-12-13

- Q: Khi giảm giới hạn xuống dưới tổng đã dùng + đang giữ của bất kỳ hội viên nào, xử lý ra sao? → A: Từ chối lưu, giữ nguyên cấu hình hiện tại và mọi cam kết cũ. Cho lưu nếu mức mới bằng hoặc cao hơn tổng của từng hội viên và các điều kiện khác hợp lệ.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Quản lý chương trình khuyến mãi (P1)

- **Given** quản lý CSKH, **When** tạo, cập nhật, kích hoạt hoặc ngừng chương trình với loại giảm, giá trị, mức trần nếu áp dụng, giá trị tiền hàng tối thiểu, thời gian, kênh và giới hạn lượt mỗi hội viên hợp lệ, **Then** lưu cấu hình; thay đổi áp dụng cho đánh giá ưu đãi mới. Chỉ quản lý có quyền ghi. (AT-PRO-01)
- **Given** dữ liệu về điều kiện, giá trị, thời gian hoặc lượt không hợp lệ, **When** lưu, **Then** từ chối và không thay đổi chương trình. Từ chối toàn bộ chỉnh sửa khi mức mới thấp hơn số lượt đã dùng cộng đang giữ của bất kỳ hội viên nào. Cấu hình, số lượt và snapshot cũ giữ nguyên. (UC-PRO-01)
- **Given** đơn đã chốt ưu đãi, **When** chương trình thay đổi, ngừng hoặc hết hiệu lực, **Then** snapshot đơn đã chốt giữ nguyên. Kiểm chứng đầy đủ khi F05/F07 có luồng đặt đơn. (AT-PRO-01, D12)

### User Story 2 — Xem và chọn ưu đãi đủ điều kiện (P1)

- **Given** hội viên hợp lệ (hội viên tự tra hoặc thu ngân tại POS), **When** tra cứu theo tiền hàng trước giảm, kênh, thời điểm và lượt còn lại, **Then** danh sách chỉ gồm chương trình phù hợp và được chọn tối đa một chương trình. (AT-PRO-02)
- **Given** khách vãng lai hoặc nhu cầu không còn đủ điều kiện, **When** yêu cầu xem/chọn ưu đãi cho giao dịch, **Then** không áp ưu đãi. Khi xác nhận mua, server kiểm tra lại thay vì dùng lại kết quả xem trước. (C03, UC-PRO-02, E2E-22)
- **Given** hội viên còn đúng một lượt, **When** hai đơn cạnh tranh khi xác nhận, **Then** chỉ một giữ được lượt. Khi đơn hoàn thành lượt giữ thành lượt dùng. Hủy/thất bại cuối nhả lượt, kiểu xử lý lặp không thay đổi số lượt lần nữa. Hợp đồng tích hợp thuộc F04; checkout thật và nghiệm thu E2E-21 thuộc F05/F07. (BR-PRO-01, Q39, D12)

### Edge Cases

Phần trăm làm tròn xuống VNĐ theo D03; tổng giảm không vượt tiền hàng và không trừ phí giao. Kiểm tra giá trị tại ranh giới điều kiện tối thiểu, trần giảm, thời gian, giới hạn còn đúng một lượt, chương trình ngừng và truy cập sai quyền. Chọn ưu đãi trước xác nhận chưa giữ lượt.

## Requirements *(mandatory)*

| FR | BR | UC | AT | Phạm vi |
| --- | --- | --- | --- | --- |
| FR-PRO-01 | BR-PRO-01 | UC-PRO-01 | AT-PRO-01 | Quản lý tạo/sửa/kích hoạt/ngừng chương trình cố định hoặc phần trăm, có điều kiện tiền hàng, thời gian, kênh và giới hạn theo hội viên. Không hồi tố snapshot. |
| FR-PRO-02 | BR-PRO-01 | UC-PRO-02 | AT-PRO-02 | Chỉ hội viên được hưởng. Cho hội viên hoặc thu ngân trong phạm vi POS tra cứu và chọn tối đa một ưu đãi đủ điều kiện, với lượt đã dùng + đang giữ trong giới hạn. |

NFR-03/04/05/06/07/09/11/12 áp dụng. Đối tượng là hội viên theo C03/C04 và hệ thống có một hạng. Không bổ sung cơ chế phân hạng, cá nhân hóa hoặc quy tắc ngoài baseline.

### Key Entities

Chương trình và cấu hình hiệu lực; hội viên; lượt ưu đãi đang giữ/đã dùng; chương trình và mức giảm đã chốt trên snapshot của giao dịch.

## Success Criteria *(mandatory)*

- **SC-01** — Quản lý hoàn tất bốn thao tác hợp lệ, phản hồi lỗi rõ cho cấu hình sai và các vai trò khác bị từ chối khi gọi trực tiếp.
- **SC-02** — Các ca đủ/không đủ điều kiện bao phủ ngưỡng tiền hàng, kênh, thời gian, khách vãng lai, lượt và mức giảm đã làm tròn.
- **SC-03** — Kiểm tra cạnh tranh lượt và cạnh tranh giữa giảm giới hạn với giữ lượt trên PostgreSQL thật. Ghi rõ trạng thái chờ checkout thật E2E-21/F05 và vãng lai POS E2E-22/F07.
- **SC-04** — Nghiệm thu F04 có kết quả build, test quyền, UI quản lý và hồi quy. Giá trị snapshot đơn cũ được kiểm chứng khi đủ dependency.

## Assumptions

F02 cung cấp hội viên và vai trò, F03 cung cấp danh mục/giá. Giỏ hàng, đơn, checkout POS và các trạng thái giao dịch đầy đủ thuộc các feature sau. F04 không tạo giao dịch bán hàng giả để biểu diễn chức năng chưa triển khai.

[Quyết định C03/C04, Q39, D03/D12](../../docs/12-business-decisions.md) · [BR](../../docs/04-business-rules.md) · [UC và AT](../../docs/08-use-case-specifications.md) · [Quyền](../../docs/11-permission-matrix.md) · [E2E](../../docs/16-review-and-acceptance.md) · [Truy vết UML](../../docs/uml/traceability.md) · [Khuyến mãi và điểm](../../docs/uml/activity/loyalty-promotion.md)
