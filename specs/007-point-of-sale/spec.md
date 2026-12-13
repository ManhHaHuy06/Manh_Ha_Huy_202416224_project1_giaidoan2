# Feature Specification: F07 — Bán hàng tại quầy (POS)

**Feature Branch**: codex/007-point-of-sale
**Created**: 2026-12-13
**Status**: Đã Clarify D11 — sẵn sàng Plan
**Input**: Business Baseline V1.1, [lộ trình F07](../../docs/15-feature-roadmap.md), POS và nền tảng giữ nguồn lực F03–F06.

## Clarifications

### Session 2026-12-13

- Q: Từ khi bắt đầu thanh toán POS, bao lâu thì giao dịch chưa rõ kết quả phải chờ đối soát? → A: Chủ dự án chọn 15 phút từ lúc bắt đầu thanh toán và giữ tài nguyên thành công. Đến mốc này, giao dịch còn chưa rõ kết quả chuyển sang Chờ đối soát, tiếp tục giữ tài nguyên và chặn thu lại.
- Q: Cần căn cứ nào để xác định giao dịch POS chờ đối soát đã thu đủ hoặc chưa thu? → A: Chủ dự án chọn kiểm tra số tiền mặt thực nhận theo đúng giao dịch và dùng kết quả cuối do hệ thống ghi theo đúng lần chuyển khoản mô phỏng. Thiếu căn cứ thì tiếp tục chờ đối soát.
- Q: Nếu thu ngân lập giao dịch vắng mặt hoặc bị khóa, ai được ghi nhận đối soát tiền mặt? → A: Chủ dự án chọn chỉ thu ngân đã lập giao dịch và đang hoạt động được ghi nhận. Khi người này chưa thể xử lý, tiếp tục Chờ đối soát và giữ tài nguyên.
- Q: Khi đối soát xác nhận chưa thu tiền, giải phóng tài nguyên hay giữ để thử lại? → A: Chủ dự án chọn kết thúc lần thu và giải phóng ngay tồn, điểm và lượt. Mỗi lần thu mới kiểm tra lại giá và điều kiện giữ từ đầu.
- Q: Xử lý thế nào nếu chuyển khoản mô phỏng xác nhận thành công sau khi lần thu đã đóng do kết luận chưa thu? → A: Chủ dự án chọn ghi khoản thu ngoại lệ và tự động hoàn mô phỏng toàn bộ khoản đó đúng một lần. Giữ trạng thái cũ và lần thu mới, không tạo hóa đơn cho khoản dư.

## User Scenarios & Testing

### US1 — Thu ngân lập giao dịch (P1)

1. Thu ngân tìm sản phẩm theo mã vạch hoặc danh mục, chọn số lượng và có thể tra cứu hội viên theo thông tin tối thiểu. Hệ thống tính giá hiện hành và kiểm tra tồn ở server.
2. Khách vãng lai có thể mua. Chỉ giao dịch gắn hội viên từ trước khi thanh toán mới được chọn một ưu đãi đủ điều kiện và dùng điểm. Khi dùng điểm, thu ngân ghi nhận lời đồng ý của hội viên cùng mã thu ngân và số điểm. Không gắn hội viên hồi tố.

### US2 — Thanh toán, quyết toán và đối soát (P1)

1. Khi bắt đầu thanh toán, hệ thống kiểm tra lại giá, tồn, ưu đãi và điểm, giữ cả ba tài nguyên nguyên tử và đóng băng snapshot cho lần thu. Phí giao bằng 0.
2. Hỗ trợ tiền mặt và chuyển khoản mô phỏng. Khi thành công, ghi hóa đơn và quyết toán tồn, điểm, lượt đúng một lần. Khi tiền phải trả bằng 0, ghi nhận thanh toán nội bộ và không mô phỏng thu hoặc hoàn.
3. Tại mốc 15 phút tính từ lúc bắt đầu thanh toán và giữ tài nguyên thành công, giao dịch còn chưa rõ kết quả chuyển sang Chờ đối soát. Tiếp tục giữ tồn/điểm/lượt và chặn thu lại tới khi có kết quả đối soát. Kết quả thành công khi lần thu còn mở và đã đủ căn cứ được quyết toán đúng một lần.
4. Khi đối soát tiền mặt, chỉ thu ngân đã lập giao dịch và đang hoạt động được kiểm tra và ghi số tiền thực nhận cho giao dịch đó. Nếu thu ngân này vắng mặt hoặc bị khóa, giao dịch và tài nguyên tiếp tục chờ. Không bàn giao quyền đối soát tiền mặt trong F07. Khi đối soát chuyển khoản mô phỏng, dùng kết quả cuối do hệ thống ghi cho đúng lần thu. Thiếu căn cứ thì giữ giao dịch ở trạng thái Chờ đối soát.
5. Khi có căn cứ xác nhận chưa thu, kết thúc lần thu và giải phóng tồn, điểm, lượt ưu đãi ngay trong cùng thao tác. Nếu thu ngân thử lại, tạo lần thu mới sau khi kiểm tra lại giá, tồn, ưu đãi và điểm. Chỉ bắt đầu lần thu mới khi giữ thành công.
6. Khi nhận kết quả chuyển khoản mô phỏng thành công cho lần thu đã đóng do kết luận chưa thu, ghi khoản ngoại lệ và tự động hoàn đủ đúng một lần. Không mở lại lần thu cũ, thay đổi lần thu mới, giữ lại tài nguyên hoặc tạo hóa đơn cho khoản ngoại lệ.

### US3 — Tra cứu hóa đơn và lịch sử hội viên (P2)

1. Thu ngân xem chi tiết hóa đơn do mình lập. Thành tiền và thông tin sản phẩm, giá, ưu đãi và điểm khớp snapshot.
2. Hội viên xem giao dịch hoàn thành tại quầy cùng lịch sử online trong phạm vi tài khoản mình. Giao dịch vãng lai độc lập với hội viên.

### Edge Cases

- Hai thanh toán online/POS hoặc cùng POS cạnh tranh tồn, điểm, lượt cuối. Chỉ giữ trong giới hạn và không giữ lẻ.
- Lặp yêu cầu hoặc có kết quả thu đến muộn sau gián đoạn. Tối đa một quyết toán và hóa đơn cho giao dịch. Khoản đến muộn sau khi đóng lần thu được hoàn riêng theo lần thu cũ.
- Hội viên bị khóa chưa thể bắt đầu một giao dịch hội viên mới. Hóa đơn đã lập và sổ điểm giữ nguyên.
- Quá hạn, thiếu thông tin kiểm tra tiền mặt hoặc chưa có kết quả cuối cho đúng lần chuyển khoản đều không đủ căn cứ kết luận chưa thu. Khoản tiền mặt khác số phải trả không chứng minh đã thu đủ hoặc chưa thu. Tiếp tục giữ tài nguyên khi chưa đủ căn cứ.

## Requirements

### Functional Requirements

| Yêu cầu | Hành vi và truy vết |
| --- | --- |
| FR-POS-01 | Chọn sản phẩm, hội viên tùy chọn, kiểm tra vai trò, ghi lời đồng ý khi dùng điểm. BR-POS-01, D04/D15, UC/AT-POS-01, E2E-03/04/22/31. |
| FR-POS-02 | Giữ nguyên tử ở bước bắt đầu, thanh toán mô phỏng hoặc tiền mặt, quyết toán một lần, phí 0. Tại mốc 15 phút, giao dịch chưa rõ kết quả chuyển Chờ đối soát và tiếp tục giữ nguồn lực theo D11. Chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt theo số tiền thực nhận của giao dịch và đối soát chuyển khoản mô phỏng theo kết quả cuối của đúng lần thu. Xác nhận chưa thu kết thúc lần thu, nhả giữ ngay và buộc kiểm tra lại giá, tồn, điểm, lượt trước lần thu mới. Thu mô phỏng đến muộn sau khi đóng lần thu được hoàn đủ riêng và chống lặp. BR-POS-01, BR-LOY-01, UC/AT-POS-02, E2E-03/04/22/31. |
| FR-POS-03 | Hóa đơn và tra cứu chỉ bởi thu ngân đã lập. UC/AT-POS-03, NFR-03/07/09. |
| FR-LOY-01–04 | Kế thừa tính điểm và sổ F05. Cập nhật lịch sử hai kênh cho đúng hội viên. UC/AT-LOY-01–04. |

### Key Entities

- Giao dịch nháp tại quầy, snapshot dòng hàng, hội viên nếu chọn, ghi nhận lời đồng ý dùng điểm.
- Lần thu, hồ sơ đối soát, giữ tồn/điểm/lượt, hóa đơn và sổ điểm.

## Success Criteria

### Measurable Outcomes

- E2E-03 hội viên dùng điểm và được quyết toán đúng trong lịch sử chung. E2E-04 khách vãng lai có hóa đơn và không dùng ưu đãi/điểm.
- E2E-22 từ chối ưu đãi/điểm cho khách vãng lai và vẫn cho mua giá thường. E2E-31 ghi nhận sự đồng ý, thu ngân và số điểm. Kiểm tra riêng cạnh tranh tồn, điểm và lượt qua hai kênh.
- Trước mốc 15 phút, giao dịch đang xử lý chưa chuyển Chờ đối soát chỉ vì thời gian. Tại mốc 15 phút, giao dịch chưa rõ kết quả chuyển Chờ đối soát, không tạo hóa đơn, không nhả giữ, không cho thu lại. AT-POS-02.
- Đối soát tiền mặt chỉ ghi nhận đã thu đủ khi số thực nhận có căn cứ và khớp số phải trả, hoặc chưa thu khi xác nhận thực nhận bằng 0. Kết quả chuyển khoản mô phỏng phải khớp đúng lần thu và đã có kết quả cuối của hệ thống. Thiếu hoặc lệch căn cứ vẫn Chờ đối soát và giữ tài nguyên. AT-POS-02.
- Từ chối yêu cầu ghi đối soát tiền mặt của thu ngân khác, quản lý và tài khoản đã bị khóa, giữ nguyên giao dịch và tài nguyên. Thu ngân lập giao dịch có thể tiếp tục khi tài khoản hoạt động trở lại. NFR-03, AT-POS-02.
- Kết luận chưa thu đóng lần thu và giải phóng cả ba tài nguyên đúng một lần, kể cả khi lặp thao tác. Thử lại sau khi giá hoặc điều kiện giữ thay đổi dùng dữ liệu và điều kiện hiện hành. Nếu giữ không đủ, không bắt đầu lần thu mới. AT-POS-02.
- Một giao dịch có đúng một hóa đơn và một lần quyết toán khi chạy lại hoặc sau khởi động lại. Ca thành công đến muộn sau khi xác nhận chưa thu tạo một khoản hoàn đủ trong lần thu cũ, giữ nguyên lần thu mới và không ghi thêm hóa đơn. Kết quả lặp không tạo thêm khoản hoàn.
- Quyền sai vai trò, sai chủ hóa đơn và truy cập lịch sử hội viên khác bị từ chối. Thử UI trên 360/768/1280 px, Chrome/Edge.

## Assumptions

- Giữ phạm vi tiền mặt và chuyển khoản mô phỏng. Không tích hợp QR, thanh toán tiền thật, bàn giao tiền COD hoặc đổi trả sau khi hoàn thành.
- Nguồn [quy tắc](../../docs/04-business-rules.md), [yêu cầu](../../docs/05-functional-requirements.md), [UC/AT](../../docs/08-use-case-specifications.md), [ma trận quyền](../../docs/11-permission-matrix.md), [quyết định](../../docs/12-business-decisions.md), [trạng thái](../../docs/10-state-models.md) và [UML POS](../../docs/uml/activity/pos.md).
