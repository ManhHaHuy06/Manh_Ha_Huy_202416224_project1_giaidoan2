# Feature Specification: F05 — Giỏ hàng, đơn online, thanh toán và điểm

**Feature Branch**: codex/005-cart-order-payment-loyalty
**Created**: 2026-12-13
**Status**: Đã Clarify — sẵn sàng Plan
**Input**: Business Baseline V1.1 và mục 05 trong [roadmap](../../docs/15-feature-roadmap.md).

## Clarifications

### Session 2026-12-13

- Q: Khi đơn đã thanh toán hợp lệ và phát sinh khoản thu dư riêng đang hoàn, hiển thị thế nào? → A: Chủ dự án chọn giữ trạng thái chính PAID và hiển thị Đang hoàn khoản thu dư trên giao dịch riêng.
- Q: Xóa dòng cuối thì giữ hay xóa giỏ? → A: Chủ dự án chọn giữ giỏ rỗng và dùng lại khi thêm sản phẩm.

## User Scenarios & Testing

### US1 — Hội viên đặt đơn (P1)

1. Hội viên thêm, sửa và xóa dòng giỏ của mình. Khi xóa dòng cuối, cùng giỏ vẫn tồn tại và hiển thị rỗng. Tạm tính được cập nhật, tồn khả dụng và số điểm khả dụng chưa đổi.
2. Khi xác nhận giỏ hợp lệ, hệ thống kiểm tra lại sản phẩm, giá, địa chỉ thuộc ba phường, ưu đãi, điểm và tồn. Hệ thống tính phí 15.000 VNĐ và giữ hàng, điểm, lượt đồng thời. Nếu một điều kiện thất bại, không có đơn hoặc giữ lẻ.
3. Đơn trả trước bắt đầu chờ thanh toán với hạn 15 phút. Đơn COD bắt đầu chờ giao và không có hạn trả trước.

### US2 — Thanh toán, hủy và theo dõi (P1)

1. Chủ đơn xem danh sách, chi tiết, lịch sử và trạng thái đơn, thanh toán, vận chuyển riêng. Sai vai trò hoặc sai chủ sở hữu bị từ chối.
2. Trả trước mô phỏng theo đúng số tiền server. Khi lần thử thất bại trong hạn, giữ đơn và tài nguyên để thử lại. Khoản hợp lệ đúng hạn đưa đơn sang chờ giao.
3. Chủ đơn được hủy khi đang chờ thanh toán hoặc chờ giao chưa có người phụ trách, gồm đơn đã trả về sau giao lỗi lần một. Hết hạn trả trước hoặc hủy hợp lệ giải phóng giữ đúng một lần. Khoản đã thu được hoàn đủ gồm phí, có kết quả và thử lại nếu lỗi.
4. Khoản thu đến sau khi hết hạn phải được hoàn riêng. Đơn đã hết hạn không phục hồi.
5. Khi khoản thu thứ hai thành công sau khoản hợp lệ, chủ đơn vẫn thấy Đã thanh toán. Chi tiết giao dịch riêng cho biết khoản dư đang hoàn và hiển thị kết quả khi hoàn thành hoặc thất bại.

### US3 — Hội viên xem và sử dụng điểm (P2)

1. Hội viên xem điểm tổng, giữ, khả dụng, sổ điểm và lịch sử mua đã hoàn thành của mình ở cả hai kênh.
2. Lựa chọn dùng điểm hợp lệ khi đạt tối thiểu 100 điểm và không giảm quá 20% tiền hàng sau ưu đãi hoặc quá số điểm khả dụng. Mỗi điểm giảm 100 VNĐ.
3. Khi đơn hoàn thành, trừ điểm giữ và cộng một điểm cho mỗi 10.000 VNĐ tiền hàng thực trả, làm tròn xuống và loại phí giao. Khi đơn hủy hoặc thất bại cuối, giải phóng điểm và không cộng. Việc giao thực tế thuộc F06, bán tại quầy thuộc F07.

### Edge Cases

- Hai xác nhận cạnh tranh tồn, điểm hoặc lượt cuối chỉ được giữ trong giới hạn. Thử lại cùng sự kiện thành công, hết hạn, hủy, hoàn hoặc quyết toán không làm lặp hiệu ứng.
- Giá, ưu đãi và địa chỉ thay đổi sau xác nhận. Chi tiết đơn cũ hiển thị snapshot.
- Một khoản thu riêng khác thành công khi đã có khoản hợp lệ. Hoàn riêng toàn bộ khoản dư và đối soát theo lần thu. Trạng thái chính vẫn PAID khi khoản hợp lệ còn hiệu lực. Đơn tiếp tục theo trạng thái giao hiện tại.
- Xóa dòng cuối đưa giao diện về giỏ rỗng và không thể xác nhận đơn. Khi thêm lại sản phẩm, dùng cùng giỏ hoạt động (F05-CART-A).

## Requirements

### Functional Requirements

| Yêu cầu | Hành vi và truy vết |
| --- | --- |
| FR-CART-01 | Chỉnh giỏ của chính mình, số lượng nguyên dương, giữ lại giỏ có 0 dòng, từ chối xác nhận giỏ rỗng và không giữ hàng trước checkout. BR-CART-01, UC/AT-CART-01, US1. |
| FR-ORD-01 | Server kiểm tra và tính phí, tạo snapshot, giữ nguyên tử, tự xác nhận. BR-ORD-01, UC/AT-ORD-01, US1, E2E-05/06/11/21. |
| FR-ORD-02 | Theo dõi đơn của chủ sở hữu và hiển thị ba trạng thái riêng và tiến độ hoàn trên giao dịch dư theo quyết định F05-PAY-A. BR-ORD-01, UC/AT-ORD-02, US2, E2E-11. |
| FR-ORD-03/04 | Chỉ hủy trong điều kiện hợp lệ hoặc tự hết hạn trả trước sau 15 phút. Hoàn khoản đã thu và giải phóng đúng một lần. BR-ORD-01, BR-PAY-01, UC/AT-ORD-03/04, US2, E2E-07/17. |
| FR-PAY-01/03 | Mô phỏng không QR, xác minh đúng số tiền, thử lại trong hạn, nhận tối đa một khoản hợp lệ, hoàn đủ theo từng khoản cần hoàn, ghi nhận kết quả và thử lại nếu lỗi. BR-PAY-01, UC/AT-PAY-01/03, US2, E2E-07/17. |
| FR-PAY-02 | F05 lưu lựa chọn COD và số tiền đến hạn. F06 ghi nhận giao thành công và thu đủ trong cùng thao tác. UC/AT-PAY-02, E2E-02 chờ F06. |
| FR-LOY-01/02/03/04 | Kiểm tra và giữ điểm, quyết toán/giải phóng một lần, hiển thị sổ điểm và lịch sử của khách. Điểm không hết hạn và không sửa thủ công. BR-LOY-01, UC/AT-LOY-01/02/03/04, US3, E2E-06 và phần nền tảng E2E-10. |

### Key Entities

- Giỏ (0..N dòng), dòng giỏ, đơn (1..N dòng) và dòng snapshot, lịch sử trạng thái, giữ hàng và lượt dùng ưu đãi.
- Lần thử thanh toán, khoản thu và nghĩa vụ hoàn theo khoản. Thu COD khi giao thuộc F06.
- Tài khoản điểm, giữ điểm và giao dịch sổ điểm.

## Success Criteria

### Measurable Outcomes

- Xóa dòng cuối giữ cùng giỏ hoạt động, tạm tính về 0 và từ chối xác nhận. Thêm sản phẩm dùng lại cùng giỏ. AT-CART-01.
- Trong từng ca hai checkout cạnh tranh nguồn lực cuối, đúng một checkout thành công. Từ chối toàn bộ khi bất kỳ nguồn giữ nào thất bại. NFR-04.
- Ảnh chụp giá, ưu đãi và địa chỉ của đơn cũ còn nguyên sau khi sửa dữ liệu nguồn. Phí là 15.000 VNĐ, không được giảm bằng điểm. E2E-11.
- Lặp sự kiện hoặc yêu cầu hủy không tạo giữ, thu, hoàn hay giao dịch điểm dư. Đơn COD không chịu hạn trả trước. Trả trước thất bại có thể thử lại trước hạn. Khoản thu đến muộn không hồi sinh đơn. NFR-05, E2E-07/17.
- Khi một khoản thu riêng thành công sau khoản hợp lệ, chi tiết giữ PAID, có đúng một nghĩa vụ hoàn đủ cho khoản dư và giữ tiến trình giao. Thử lại sự kiện không nhân đôi nghĩa vụ. AT-PAY-01/03.
- Kiểm chứng truy cập sai vai trò và sai chủ sở hữu, truy vết thay đổi quan trọng và dữ liệu riêng tư. UI tiếng Việt, thao tác được trên 360/768/1280 px, Chrome/Edge. NFR-03/06/07/09/11/12.

## Assumptions

- F02 cung cấp hội viên, địa chỉ và phiên. F03 cung cấp giá và tồn. F04 cung cấp ưu đãi và giữ lượt. F05 cung cấp nghiệp vụ bán hàng chung cho F06/F07.
- E2E-01/02/08/09/10/23/29 có phần giao thực tế thuộc F06. D11 và vận hành POS thuộc F07. Không ghi đạt toàn luồng khi mới kiểm thử phần nền tảng.
- Tài liệu [yêu cầu](../../docs/05-functional-requirements.md), [quy tắc](../../docs/04-business-rules.md), [UC/AT](../../docs/08-use-case-specifications.md), [ma trận quyền](../../docs/11-permission-matrix.md) và [trạng thái](../../docs/10-state-models.md). UML [checkout](../../docs/uml/system-sequence/online-order.md), [hoạt động online](../../docs/uml/activity/online-order.md), [hủy đơn](../../docs/uml/activity/cancel-order.md), [điểm/ưu đãi](../../docs/uml/activity/loyalty-promotion.md), [đơn](../../docs/uml/state-machine/order.md), [lần thử](../../docs/uml/state-machine/payment-attempt.md).
- BR-PAY-01, FR-PAY-01 và bảng trạng thái xác nhận thử lại trong hạn. Activity và trình tự online thể hiện thử lại trong hạn khi chưa hủy và chưa thanh toán thành công.
