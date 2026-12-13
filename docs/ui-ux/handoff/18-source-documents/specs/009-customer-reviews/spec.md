# Feature Specification: F09 — Đánh giá đơn hàng và hỗ trợ

**Feature Branch**: codex/009-customer-reviews
**Created**: 2026-12-13
**Status**: Đã Clarify — sẵn sàng Plan
**Input**: Business Baseline V1.1, [roadmap](../../docs/15-feature-roadmap.md).

## Clarifications

### Session 2026-12-13

- Q: Sau chuyển giao và đóng ticket, nhân viên CSKH nào được xem đánh giá hỗ trợ? → A: Chủ dự án chọn chỉ người phụ trách ticket tại thời điểm đóng. Giữ nguyên quyền đọc của quản lý.
- Q: Nhân viên CSKH được xem đánh giá đơn hàng khi có liên hệ nào với đơn đó? → A: Chủ dự án chọn chính đơn đó phải liên kết với ticket nhân viên đang phụ trách hoặc phụ trách tại thời điểm đóng.

## User Scenarios & Testing

### US1 — Hội viên đánh giá đơn đã hoàn thành (P1)

1. Chủ đơn đã hoàn thành chọn từ 1 đến 5 sao và nhập nhận xét nếu muốn. Có thể gửi trong vòng 30 ngày từ mốc hoàn thành.
2. Hai yêu cầu cạnh tranh cho cùng đơn chỉ lưu một đánh giá. Sau khi gửi, đánh giá được hiển thị cho chính người gửi tại chi tiết đơn.

### US2 — Hội viên đánh giá hỗ trợ đã đóng (P1)

1. Chủ ticket đã đóng đánh giá một lần trong vòng 30 ngày kể từ lúc đóng, với cùng thang điểm và nhận xét tùy chọn.
2. Đánh giá hỗ trợ gắn với toàn ticket. Khi cần quy thuộc thống kê theo nhân viên, dùng người giải quyết cuối theo D13. Quyền đọc đánh giá hỗ trợ của CSKH dựa trên người phụ trách tại thời điểm đóng ticket.

### US3 — Giám sát phản hồi nội bộ (P2)

Quản lý lọc riêng đánh giá đơn và hỗ trợ. Nhân viên CSKH xem đánh giá hỗ trợ của ticket mình phụ trách tại thời điểm đóng. CSKH chỉ đọc đánh giá đơn nếu đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng. Đánh giá không công khai cho hội viên khác.

### Edge Cases

- Từ chối khi đối tượng chưa hoàn thành/đóng, sai chủ sở hữu, điểm ngoài 1–5, đã đánh giá hoặc đạt đúng mốc 30 ngày trở đi.
- Mỗi đối tượng nhận tối đa một đánh giá, kể cả khi gửi đồng thời. Đánh giá đã lưu không sửa.
- Ticket đã trải qua nhiều chuyển giao: nhân viên từng phụ trách trước khi chuyển giao bị từ chối đọc, kể cả khi từng ghi kết quả giải quyết.
- Đánh giá đơn khác của cùng khách bị từ chối nếu đơn đó không có ticket liên kết thuộc phạm vi của nhân viên. Sau chuyển giao, ticket chuyển đi không còn cấp quyền cho người phụ trách cũ.

## Requirements

### Functional Requirements

| Yêu cầu | Hành vi và truy vết |
| --- | --- |
| FR-REV-01 | Chủ đơn COMPLETED đánh giá 1–5 sao, nhận xét tùy chọn, một lần trong 30 ngày. BR-REV-01, C16/C17, UC/AT-REV-01, E2E-14/33. |
| FR-REV-02 | Quản lý lọc hai loại riêng. CSKH chỉ đọc đánh giá hỗ trợ nếu phụ trách ticket tại thời điểm đóng. CSKH chỉ đọc đánh giá đơn nếu đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng. BR-REV-01, UC/AT-REV-02, NFR-03/09. |
| FR-REV-03 | Chủ ticket CLOSED đánh giá 1–5 sao và nhận xét tùy chọn, một lần trong 30 ngày. BR-REV-01, C16/C17, D13, UC/AT-REV-03, E2E-26/33. |

### Key Entities

- Đánh giá đơn, đánh giá hỗ trợ, chủ đánh giá, điểm sao, nhận xét và thời điểm gửi.
- Đơn hoàn thành và thời điểm hoàn thành. Ticket đóng và thời điểm đóng, người được phân công và người giải quyết cuối.

## Success Criteria

### Measurable Outcomes

- Mỗi đơn hoặc ticket hợp lệ tạo đúng một đánh giá khi có hai yêu cầu đồng thời. Sau đó không có đường dẫn cập nhật.
- Trước mốc 30 ngày vẫn nhận đánh giá đầu tiên. Tại đúng mốc hoặc sau mốc, từ chối.
- Sau chuyển giao và đóng ticket, nhân viên phụ trách tại thời điểm đóng đọc được đánh giá. Nhân viên đã chuyển giao bị từ chối ngay cả khi từng là người giải quyết. Quản lý giữ quyền đọc. AT-REV-02.
- Nhân viên đọc được đánh giá chính đơn liên kết với ticket đang phụ trách hoặc đã phụ trách khi đóng. Đơn khác của cùng khách bị loại khỏi tra cứu và bị từ chối khi gọi trực tiếp. AT-REV-02.
- Hai loại đánh giá xuất hiện riêng trong tra cứu nội bộ. Kiểm thử âm từ khách khác, sai vai trò và nhân viên ngoài phạm vi được duyệt.
- Kiểm chứng thực tế các ca E2E-14/26/33 và UI tiếng Việt trên Chrome/Edge.

## Assumptions

- Dữ liệu nguồn từ F05–F08. Tổng hợp báo cáo thuộc F10.
- Nguồn [quy tắc](../../docs/04-business-rules.md), [yêu cầu](../../docs/05-functional-requirements.md), [UC/AT](../../docs/08-use-case-specifications.md), [ma trận quyền](../../docs/11-permission-matrix.md), [quyết định](../../docs/12-business-decisions.md) và [UML đánh giá](../../docs/uml/activity/review.md).
