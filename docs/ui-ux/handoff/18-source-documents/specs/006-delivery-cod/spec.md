# Feature Specification: F06 — Giao hàng và thu COD

**Feature Branch**: codex/006-delivery-cod
**Created**: 2026-12-13
**Status**: Đã Clarify — sẵn sàng Plan
**Input**: Business Baseline V1.1, [lộ trình F06](../../docs/15-feature-roadmap.md) và nền tảng đơn online F05.

## Clarifications

### Session 2026-12-13

- Q: Khi giao thất bại mà hàng còn ngoài kho, ghi nhận thất bại lúc nào? → A: Chủ dự án chọn chỉ xác nhận sau khi hàng đã về kho. Nhân viên xác nhận hàng đã về trong thao tác báo lỗi (D05-A).

## User Scenarios & Testing

### US1 — Nhận, trả và bắt đầu giao (P1)

1. Nhân viên giao đang hoạt động xem hàng chờ chỉ có mã đơn, phường và số tiền COD. Khi hai người nhận cùng đơn, đúng một người thành công.
2. Chỉ người đang phụ trách xem thông tin người nhận và bắt đầu giao. Hệ thống ghi thời điểm, tăng số lần giao khi bắt đầu và chặn lần thứ ba.
3. Trước khi bắt đầu, người phụ trách có thể trả đơn ASSIGNED kèm lý do. Hệ thống lưu lịch sử, xóa người phụ trách hiện tại, giữ tài nguyên, đưa đơn về hàng chờ và không tăng lượt giao. Chủ đơn có thể hủy theo F05.

### US2 — Xác nhận kết quả và quyết toán (P1)

1. Người phụ trách xác nhận thành công khi đang giao. Đơn COD chỉ hoàn thành khi thu đủ số tiền phải trả trong cùng thao tác. Thiếu tiền COD bị từ chối, giữ trạng thái và số lần giao.
2. Hoàn thành ghi thời điểm giao, trừ tồn, quyết toán điểm và lượt ưu đãi đúng một lần. Xác nhận lặp không tạo khoản thu hay biến động trùng.
3. Khi giao thất bại, người phụ trách ghi lý do. Lần đầu đưa về hàng chờ và giữ tài nguyên, lần hai kết thúc, giải phóng và hoàn nếu đã thu. Không thêm phí giao. Chỉ xác nhận thất bại khi hàng đã về kho. Nhân viên phụ trách xác nhận điều này trong thao tác báo lỗi.

### US3 — Xem lịch sử giao (P2)

Nhân viên giao xem những lần giao do mình phụ trách. Lịch sử nhận, trả, bắt đầu và kết quả thể hiện độc lập với trạng thái hiện tại của đơn.

### Edge Cases

- Nhận đơn và hủy đồng thời chỉ có một chuyển trạng thái thắng. Sau nhận, khách không thể hủy khi còn người phụ trách.
- Sai người hoặc sai vai trò bị từ chối. D07-A chặn khóa nhân viên khi còn việc giao đang mở.
- Đơn trả trước chỉ quyết toán khi đã thanh toán hợp lệ. Tiền COD bàn giao ngoài ứng dụng.
- Nếu hàng chưa về kho, yêu cầu xác nhận giao thất bại bị từ chối. Giữ trạng thái đang giao, người phụ trách, số lần và tài nguyên. Mở lại nhận giao và hủy chỉ sau khi ghi nhận lần lỗi đầu hợp lệ.

## Requirements

### Functional Requirements

| Yêu cầu | Hành vi và truy vết |
| --- | --- |
| FR-DLV-01 | Hàng chờ tối thiểu, nhận độc quyền. BR-DLV-01, UC/AT-DLV-01, E2E-09. |
| FR-DLV-02 | Bắt đầu giao theo quyền phụ trách. UC/AT-DLV-02, D14. |
| FR-DLV-03, FR-PAY-02 | Hoàn thành một lần và ghi nhận đủ COD trong cùng thao tác. BR-DLV-01, BR-PAY-01, UC/AT-DLV-03, UC/AT-PAY-02, E2E-01/02/10. |
| FR-DLV-04 | Giao lỗi có lý do và xác nhận hàng đã về kho (D05-A). Lần đầu giữ tài nguyên và mở lại hàng chờ, lần cuối giải phóng và hoàn theo F05. BR-DLV-01, D05, UC/AT-DLV-04, E2E-08/29. |
| FR-DLV-05 | Lịch sử theo người phụ trách. UC/AT-DLV-05, NFR-03/07/09. |
| FR-DLV-06 | Trả đơn trước giao có lý do, không tăng số lần. BR-DLV-01, D02/D14, UC/AT-DLV-06, E2E-23. |

### Key Entities

- Đơn online, người phụ trách hiện tại, lần giao, lịch sử nhận/trả và kết quả.
- Giữ tồn/điểm/lượt, khoản thu COD, nghĩa vụ hoàn liên kết khoản trả trước.

## Success Criteria

### Measurable Outcomes

- Hai nhân viên nhận đồng thời chỉ tạo một người phụ trách. Nhận đồng thời với hủy không để đơn hủy còn người nhận.
- Thiếu tiền COD để nguyên trạng thái và số lần. Giao đủ tiền rồi lặp xác nhận chỉ quyết toán một lần.
- Trả trước khi bắt đầu hoặc lỗi lần đầu sau khi xác nhận hàng đã về kho đưa đơn về hàng chờ. Từ chối báo lỗi khi hàng chưa về và giữ nguyên trạng thái/tài nguyên. Lần lỗi thứ hai kết thúc, giải phóng và hoàn đúng một lần nếu đã thu.
- Kiểm thử truy cập sai người và vai trò, bao gồm hàng chờ chỉ có mã đơn, phường và số tiền COD. Kiểm chứng full E2E-01/02/08/09/10/23/29.

## Assumptions

- Kế thừa giao dịch đơn, thanh toán và giữ tài nguyên từ F05. D11 dành cho F07.
- Kiểm soát quyền theo [ma trận](../../docs/11-permission-matrix.md), [quy tắc](../../docs/04-business-rules.md) và [UC/AT](../../docs/08-use-case-specifications.md). D05, D02 và D14 tại [quyết định](../../docs/12-business-decisions.md). [UML hoạt động](../../docs/uml/activity/delivery.md) · [UML đơn](../../docs/uml/state-machine/order.md).
- BR-DLV-01 và FR-PAY-02 đã quy định từ chối xác nhận thành công khi thiếu COD. Activity UML tách xác nhận giao thành công thiếu tiền và báo giao thất bại. Khóa nhân viên tuân D07-A.
