# Feature Specification: F08 — Hỗ trợ khách hàng

**Feature Branch**: codex/008-customer-support
**Created**: 2026-12-13
**Status**: Draft — Clarify
**Input**: Business Baseline V1.1 và [roadmap](../../docs/15-feature-roadmap.md).

## User Scenarios & Testing

### US1 — Hội viên tạo và theo dõi yêu cầu (P1)

Hội viên nhập chủ đề, nhóm, nội dung văn bản và có thể chọn đơn của chính mình. Khách chỉ xem các ticket của mình. Hệ thống kiểm tra quyền đối với đơn và ticket ngay cả khi gọi trực tiếp.

### US2 — Hệ thống phân công và nhân viên hỗ trợ (P1)

1. Hệ thống phân công một nhân viên CSKH đang hoạt động và sẵn sàng, ưu tiên ít ticket đang xử lý nhất. Tải gồm IN_PROGRESS, WAITING_CUSTOMER và RESOLVED. Khi bằng tải, ưu tiên người lâu nhất chưa được phân công rồi mã. Hàng chờ OPEN xử lý FIFO khi có người đủ điều kiện.
2. Nhân viên bật/tắt sẵn sàng nhận việc mới. Ticket đang phụ trách vẫn được xử lý. Nhân viên không tự nhận ticket.
3. Chỉ chủ ticket và nhân viên hiện phụ trách trao đổi văn bản. Nhân viên chuyển trạng thái chờ khách hoặc ghi kết quả RESOLVED. Khách yêu cầu xử lý lại hoặc xác nhận đóng sau RESOLVED. Hệ thống không tự đóng.

### US3 — Quản lý giám sát và chuyển giao (P2)

Quản lý xem ticket và hàng chờ, không tham gia gửi tin. Chuyển giao lưu lịch sử, giữ nguyên nội dung và phạm vi truy vết. Cần Clarify phạm vi trạng thái được chuyển giao, điều kiện người nhận và tương tác với thay đổi trạng thái nhận việc.

### Edge Cases

- Phân công đồng thời không tạo hai người phụ trách hoặc bỏ qua thứ tự FIFO. Khi không có người đủ điều kiện, ticket vẫn OPEN.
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
| FR-SUP-06 | Quản lý chuyển giao và lưu lịch sử theo điều kiện đã Clarify. C13, UC/AT-SUP-06, E2E-30. |
| FR-SUP-07 | Nhân viên bật/tắt sẵn sàng. D06, UC/AT-SUP-07. |

### Key Entities

- Ticket, nhóm, chủ sở hữu, đơn liên quan và trạng thái.
- Trao đổi văn bản, kết quả giải quyết, lịch sử phân công và thay đổi.
- Nhân viên CSKH, trạng thái hoạt động, sẵn sàng, tải và thời điểm nhận việc gần nhất.

## Success Criteria

### Measurable Outcomes

- Hai yêu cầu cạnh tranh không nhân đôi người phụ trách. Người ít tải nhất được ưu tiên, hòa tải theo D06, hàng chờ theo FIFO.
- Ticket RESOLVED không bị đóng tự động sau 72 giờ. Lịch sử giữ đầy đủ khi chuyển giao, và chỉ chủ ticket xác nhận đóng.
- Sai vai trò, sai chủ sở hữu và người phụ trách cũ bị từ chối. Quản lý có thể đọc theo ma trận.
- Ca E2E-12/13/24/25/30 có bằng chứng HTTP/PostgreSQL hoặc trình duyệt phù hợp. UI tiếng Việt, thử Chrome/Edge và 360/768/1280 px.

## Assumptions

- Tài khoản và D07-A kế thừa F02, đơn liên quan từ F05. Đánh giá thuộc F09.
- Nguồn [quy tắc](../../docs/04-business-rules.md), [yêu cầu](../../docs/05-functional-requirements.md), [UC/AT](../../docs/08-use-case-specifications.md), [quyết định](../../docs/12-business-decisions.md), [ma trận quyền](../../docs/11-permission-matrix.md) và [trạng thái](../../docs/10-state-models.md). [UML hoạt động](../../docs/uml/activity/support-ticket.md) · [UML trạng thái](../../docs/uml/state-machine/ticket.md) · [UML trình tự](../../docs/uml/system-sequence/support.md).
