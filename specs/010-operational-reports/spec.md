# Feature Specification: F10 — Báo cáo hoạt động siêu thị

**Feature Branch**: codex/010-operational-reports
**Created**: 2026-12-13
**Status**: Đạt Acceptance Verification kỹ thuật theo ủy quyền
**Input**: Business Baseline V1.1, [từ điển chỉ số](../../docs/13-metric-dictionary.md) và [lộ trình](../../docs/15-feature-roadmap.md).

## Clarifications

### Session 2026-12-13

- Q: Có đưa M05 vào F10 không? → A: Chủ dự án chọn triển khai M05 với ngưỡng 90 ngày. Tại mốc cuối kỳ, đếm hội viên từng có đơn hoàn thành trước cửa sổ 90 ngày và không có đơn hoàn thành trong cửa sổ đó.

- Q: Có đưa FR-RPT-04 vào Quality Gate F10 không? → A: Có, triển khai và kiểm chứng M24 theo kỳ và M25 tại thời điểm xem.

## User Scenarios & Testing

### US1 — Quản lý theo dõi hội viên và mua hàng (P1)

Quản lý chọn kỳ, xem tổng và hội viên mới, đã mua và mua lại, số giao dịch và giá trị thực trả phần hàng. Báo cáo tách online/POS khi dữ liệu có kênh. Khách vãng lai được tính giao dịch, không tính là hội viên. M05 đếm hội viên từng có đơn hoàn thành trước cửa sổ 90 ngày và không có đơn hoàn thành trong 90 ngày liền trước mốc cuối kỳ.

### US2 — Quản lý xem trạng thái đơn và giao hàng (P1)

Xem số đơn được tạo trong kỳ và trạng thái hiện tại của nhóm đơn. Doanh số và phí giao lấy theo thời điểm hoàn thành. Thời gian giao chỉ tính lần giao thành công và bỏ qua POS. Báo cáo phần hàng không cộng phí giao.

### US3 — Quản lý xem phản hồi và hỗ trợ (P2)

Đánh giá đơn và hỗ trợ được tách riêng. Xem trung bình sao, tỷ lệ, tồn đọng và thời gian xử lý theo định nghĩa M16–M23, M26 và M28. Ticket RESOLVED chưa đóng vẫn tính tồn đọng.

### US4 — Thống kê điểm (P2)

FR-RPT-04 là tiêu chí nghiệm thu bắt buộc của F10. M24 đối chiếu sổ cộng/dùng theo kỳ. M25 là lượng giữ thực tế tại thời điểm xem.

### Edge Cases

- Kỳ trống cho kết quả đếm bằng 0. Tỷ lệ hoặc trung bình thiếu mẫu số trả N/A. Không đồng nhất N/A với 0.
- Mốc đầu kỳ được tính, mốc cuối kỳ loại trừ theo múi giờ Asia/Ho_Chi_Minh.
- Hoạt động theo thời điểm sự kiện. Cohort đơn/ticket theo ngày tạo và đánh giá trạng thái hiện tại. Phân biệt nguồn lực đang giữ hiện tại với dòng giao dịch phát sinh trong kỳ.
- Giao dịch thu thử POS chưa thành công chưa tạo đơn mua. Hoàn khoản dư không được tính thành giao dịch mua mới.

## Requirements

### Functional Requirements

| Yêu cầu | Hành vi và truy vết |
| --- | --- |
| FR-RPT-01 | Thống kê hội viên M01–M05. M05 xét mốc cuối kỳ với cửa sổ 90 ngày. UC/AT-RPT-01. |
| FR-RPT-02 | Thống kê mua, đơn, kênh, giao và phí theo M06–M15/M27. UC/AT-RPT-02. |
| FR-RPT-03 | Thống kê hai loại đánh giá, hỗ trợ và tồn đọng theo M16–M23/M26/M28. UC/AT-RPT-03. |
| FR-RPT-04 | Điểm cộng và dùng theo kỳ, điểm giữ tại thời điểm xem. M24/M25 bắt buộc cho Quality Gate. UC/AT-RPT-04. |

### Key Entities

Nguồn gồm hồ sơ hội viên, đơn đã xác nhận và trạng thái, lịch sử giao, sổ điểm, ticket, tin nhắn và đánh giá. Truy cập báo cáo chỉ theo quyền quản lý.

## Success Criteria

### Measurable Outcomes

- Đối chiếu fixture báo cáo với tổng tiền hàng snapshot đã quyết toán, phí giao, đơn hoàn thành, số hội viên và số lượng theo kênh.
- M05 loại hội viên chưa từng mua và người có đơn hoàn thành đúng đầu cửa sổ 90 ngày hoặc sau đó, trước mốc cuối kỳ. Đơn hoàn thành tại hoặc sau mốc cuối kỳ không thay đổi kết quả ở mốc đó. AT-RPT-01.
- Kiểm chứng ranh kỳ và E2E-16 khi không có dữ liệu. Quản lý xem được báo cáo và sai vai trò bị từ chối.
- Tách đúng số liệu theo sự kiện, cohort và trạng thái hiện tại. Đối chiếu đánh giá và ticket với dữ liệu F08/F09.
- Ghi kết quả chạy Chrome/Edge, kiểm tra UI tiếng Việt và NFR liên quan.

## Assumptions

- Phạm vi gồm chỉ số mô tả cơ bản. Không có RFM, phân hạng hoặc cá nhân hóa.
- [Quy tắc](../../docs/04-business-rules.md) · [FR](../../docs/05-functional-requirements.md) · [UC/AT](../../docs/08-use-case-specifications.md) · [ma trận](../../docs/11-permission-matrix.md) · [chỉ số](../../docs/13-metric-dictionary.md) · [nghiệm thu](../../docs/16-review-and-acceptance.md). [UML báo cáo](../../docs/uml/use-case/analytics.md).
