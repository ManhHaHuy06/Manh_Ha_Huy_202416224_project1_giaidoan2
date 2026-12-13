# Feature Specification: F08 — Hỗ trợ khách hàng

**Feature Branch**: codex/008-customer-support
**Created**: 2026-12-13
**Status**: Đã Clarify — sẵn sàng Plan
**Input**: Business Baseline V1.1 và [roadmap](../../docs/15-feature-roadmap.md).

## Clarifications

### Session 2026-12-13

- Q: Quản lý chỉ chuyển giao ticket đã có người phụ trách hay cũng chỉ định người đầu tiên cho ticket OPEN? → A: Chủ dự án chọn chỉ chuyển ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED và giữ nguyên trạng thái. Hệ thống phân công ticket OPEN theo FIFO và Least Workload.
- Q: Quản lý có được chuyển ticket cho nhân viên CSKH đang hoạt động nhưng tắt nhận việc không? → A: Chủ dự án chọn người nhận phải đang hoạt động và bật nhận việc. Áp dụng cho cả phân công tự động và chuyển giao.
- Q: Sau mở khóa tài khoản CSKH có khôi phục trạng thái sẵn sàng cũ không? → A: Chủ dự án chọn tắt nhận việc sau mở khóa. Chỉ xét phân công hoặc bàn giao sau khi nhân viên tự bật nhận việc.

## User Scenarios & Testing

### US1 — Hội viên tạo và theo dõi yêu cầu (P1)

Hội viên nhập chủ đề, nhóm, nội dung văn bản và có thể chọn đơn của chính mình. Khách chỉ xem các ticket của mình. Hệ thống kiểm tra quyền đối với đơn và ticket ngay cả khi gọi trực tiếp.

### US2 — Hệ thống phân công và nhân viên hỗ trợ (P1)

1. Hệ thống phân công một nhân viên CSKH đang hoạt động và sẵn sàng, ưu tiên ít ticket đang xử lý nhất. Tải gồm IN_PROGRESS, WAITING_CUSTOMER và RESOLVED. Khi bằng tải, ưu tiên người lâu nhất chưa được phân công rồi mã. Hàng chờ OPEN xử lý FIFO khi có người đủ điều kiện.
2. Nhân viên bật/tắt sẵn sàng nhận việc mới. Ticket đang phụ trách vẫn được xử lý. Nhân viên không tự nhận ticket.
3. Chỉ chủ ticket và nhân viên hiện phụ trách trao đổi văn bản. Nhân viên chuyển trạng thái chờ khách hoặc ghi kết quả RESOLVED. Khách yêu cầu xử lý lại hoặc xác nhận đóng sau RESOLVED. Hệ thống không tự đóng.

### US3 — Quản lý giám sát và chuyển giao (P2)

Quản lý xem ticket và hàng chờ, không tham gia gửi tin. Quản lý chỉ chuyển ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED. Chuyển giao giữ nguyên trạng thái, lưu lịch sử và giữ nội dung. Hệ thống phân công ticket OPEN theo FIFO và Least Workload. Người nhận bàn giao phải là nhân viên CSKH đang hoạt động và bật nhận việc. Sau mở khóa, tài khoản ở trạng thái tắt nhận việc tới khi nhân viên tự bật. Việc bật lại cho phép hệ thống xét hàng chờ theo FIFO/Least Workload.

### Edge Cases

- Phân công đồng thời không tạo hai người phụ trách hoặc bỏ qua thứ tự FIFO. Khi không có người đủ điều kiện, ticket vẫn OPEN.
- Yêu cầu chuyển ticket OPEN hoặc CLOSED bị từ chối, giữ nguyên người phụ trách, trạng thái và lịch sử.
- Từ chối chuyển giao khi đích đã tắt nhận việc hoặc bị khóa. Kiểm tra điều kiện người nhận tại thời điểm ghi chuyển giao.
- Sau chuyển giao, người phụ trách cũ không còn quyền gửi. Kiểm tra lại quyền tại thao tác cạnh tranh với chuyển giao.
- Quản lý không gửi tin, tin nhắn chỉ văn bản. Khách không xem hoặc sửa ticket của người khác.
- RESOLVED vẫn tính tải qua 72 giờ. Khi hội viên bị khóa, giữ lịch sử và ticket chưa đóng. D07-A xử lý khóa nhân viên còn việc.

## Requirements

### Functional Requirements

| Yêu cầu | Hành vi và truy vết |
| --- | --- |
| FR-SUP-01 | Tạo yêu cầu với nội dung văn bản, nhóm, chủ đề, đơn của chủ ticket nếu chọn. UC/AT-SUP-01, E2E-12. |
| FR-SUP-02 | Least Workload và hàng chờ FIFO. BR-SUP-01, D06, UC/AT-SUP-02, E2E-13/25. |
| FR-SUP-03 | Khách và người phụ trách hiện tại trao đổi văn bản. Quản lý đọc giám sát. UC/AT-SUP-03, E2E-30. |
| FR-SUP-04 | RESOLVED có kết quả. Khách xác nhận đóng hoặc yêu cầu xử lý lại. C14, UC/AT-SUP-04, E2E-13/24. |
| FR-SUP-05 | Tra cứu theo chủ sở hữu, người phụ trách và quyền quản lý. UC/AT-SUP-05, E2E-12. |
| FR-SUP-06 | Quản lý chuyển giao ticket có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED cho nhân viên CSKH đang hoạt động và bật nhận việc. Giữ nguyên trạng thái và lưu lịch sử. C13, UC/AT-SUP-06, E2E-30. |
| FR-SUP-07 | Nhân viên bật/tắt sẵn sàng. Sau mở khóa phải bật lại mới được xét nhận mới hoặc bàn giao. D06, UC/AT-SUP-07. |

### Key Entities

- Ticket, nhóm, chủ sở hữu, đơn liên quan và trạng thái.
- Trao đổi văn bản, kết quả giải quyết, lịch sử phân công và thay đổi.
- Nhân viên CSKH, trạng thái hoạt động, sẵn sàng, tải và thời điểm nhận việc gần nhất.

## Success Criteria

### Measurable Outcomes

- Hai yêu cầu cạnh tranh không nhân đôi người phụ trách. Người ít tải nhất được ưu tiên, hòa tải theo D06, hàng chờ theo FIFO.
- Ticket RESOLVED không bị đóng tự động sau 72 giờ. Lịch sử giữ đầy đủ khi chuyển giao, và chỉ chủ ticket xác nhận đóng.
- Chuyển giao hợp lệ giữ nguyên từng trạng thái IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED và ghi lịch sử. Từ chối chuyển OPEN/CLOSED hoặc khi người nhận không đang hoạt động và bật nhận việc. Ticket OPEN tiếp tục theo FIFO và Least Workload. AT-SUP-06.
- Sai vai trò, sai chủ sở hữu và người phụ trách cũ bị từ chối. Quản lý có thể đọc theo ma trận.
- Mở khóa nhân viên trước đó AVAILABLE giữ UNAVAILABLE. Có ticket OPEN vẫn chưa gán cho người đó trước khi bật lại; bật lại kích hoạt xét hàng chờ theo FIFO và Least Workload. AT-SUP-07.
- Ca E2E-12/13/24/25/30 có bằng chứng HTTP/PostgreSQL hoặc trình duyệt phù hợp. UI tiếng Việt, thử Chrome/Edge và 360/768/1280 px.

## Assumptions

- Tài khoản và D07-A kế thừa F02, đơn liên quan từ F05. Đánh giá thuộc F09.
- Nguồn [quy tắc](../../docs/04-business-rules.md), [yêu cầu](../../docs/05-functional-requirements.md), [UC/AT](../../docs/08-use-case-specifications.md), [quyết định](../../docs/12-business-decisions.md), [ma trận quyền](../../docs/11-permission-matrix.md) và [trạng thái](../../docs/10-state-models.md). [UML hoạt động](../../docs/uml/activity/support-ticket.md) · [UML trạng thái](../../docs/uml/state-machine/ticket.md) · [UML trình tự](../../docs/uml/system-sequence/support.md).
