# Rà soát độc lập Business Baseline V1.1

Ngày rà soát 13/12/2026. Mốc hồ sơ nghiệp vụ `4d6fa18`, mốc tích hợp Spec Kit `df1166f`. Phạm vi gồm một siêu thị, web responsive tiếng Việt, bán online và POS, hội viên, hỗ trợ và thống kê cơ bản. Rà soát này là đầu vào phê duyệt Giai đoạn 0.

## Hồ sơ và kết quả đối chiếu

Đã đọc AGENTS, README, HANDOFF, VALIDATION, constitution-input, feature-prompt, 18 tài liệu nghiệp vụ đánh số 01–18, glossary, chỉ mục và truy vết UML, toàn bộ 32 cặp Markdown/PlantUML, cấu hình, workflow, template, script PowerShell/Python và chín skill Spec Kit. Kiểm tra Git xác nhận thư mục docs tại hai mốc có cùng nội dung.

| Hạng mục | Kết quả |
|---|---|
| Tác nhân và quyền | 6 vai trò. 54 dòng tác nhân UC trong tài liệu 07 khớp 54 mục chi tiết trong 08 và 54 dòng trong 11. PUBLIC và SYSTEM là ngữ cảnh truy cập công khai và xử lý nội bộ. |
| Yêu cầu và truy vết | 54 FR, 54 UC, 54 AT trong các hậu điều kiện, 54 dòng truy vết chính 14. Kiểm tra mã OBJ, BR, FR, UC, AT và liên kết theo miền. Có 16 BR, 12 NFR và 28 chỉ số. |
| UML | 7 Use Case, 4 miền, 10 hoạt động, 6 trạng thái, 5 trình tự hệ thống. 32 khối mã Markdown khớp tệp .puml. 54 dòng truy vết UML trỏ tới tệp có mã FR tương ứng. |
| Nghiệm thu | 34 ca tích hợp E2E-01–34 và 11 mục roadmap. Hồ sơ bao phủ luồng chính, ngoại lệ và cạnh tranh trọng yếu. Kết quả trên xác nhận cấu trúc tài liệu. |

## Nguồn quyết định và phạm vi quyền

BD/Q/C và chính sách A04 là quyết định đã được ghi nhận. C mới nhất ưu tiên khi mâu thuẫn với Q/BD. Sáu vai trò theo BD-04, quản lý bốn nhóm theo Q97, hủy khi chưa có người phụ trách theo C09, ưu đãi chỉ hội viên theo C03, ticket chỉ đóng theo C14, trạng thái hiển thị tại nơi liên quan theo C18. Các Axx V1.0 hết hiệu lực như nguồn độc lập, với A04 được hồ sơ V1.1 xác nhận lại. [Quyết định](12-business-decisions.md) · [Nhật ký thay đổi](17-change-log.md)

| Vai trò | Quyền và giới hạn cần kiểm tra tại server |
|---|---|
| CUSTOMER | Hồ sơ, địa chỉ, đơn, ví, ticket, đánh giá của mình. Khách chưa đăng nhập xem danh mục và có thể mua tại quầy theo D04. |
| SUPPORT_STAFF | Tra cứu phục vụ hỗ trợ, xử lý và gửi văn bản ở ticket đang phụ trách, bật/tắt sẵn sàng. Quyền đọc phản hồi cần làm rõ phạm vi bản ghi. |
| SUPPORT_MANAGER | Khóa/mở hội viên có lý do, quản lý bốn nhóm nhân viên và ưu đãi, đọc hội thoại, chuyển giao và xem báo cáo. |
| DELIVERY_STAFF | Hàng chờ chỉ mã đơn, phường và số tiền COD. Thông tin người nhận sau khi nhận, thao tác theo phân công, lịch sử lần giao của mình. |
| CASHIER | Định danh hội viên tối thiểu và điểm khả dụng, lập POS, chỉ xem hóa đơn mình lập. |
| INVENTORY_STAFF | Danh mục, sản phẩm, giá, tồn, biến động và cảnh báo tại trang hàng hóa. |

Nguồn kiểm soát là [ma trận quyền](11-permission-matrix.md) và [quy tắc nghiệp vụ](04-business-rules.md). Sơ đồ tổng quan gom mục tiêu theo vai trò. Kiểm tra cả vai trò, trạng thái tài khoản, chủ sở hữu, người phụ trách hiện tại và trường dữ liệu được phép trả.

## Phát hiện và xử lý theo feature

Mức **Chặn** áp dụng cho phần nghiệp vụ chịu ảnh hưởng. Mức **Cao** có thể gây sai trạng thái, tiền, tài nguyên hoặc lộ dữ liệu. Mức **Vừa** cần làm rõ trước khi đặc tả chi tiết hoặc nghiệm thu. Các phương án dưới đây là đề xuất.

| Mức | Phát hiện và căn cứ | Việc cần xử lý |
|---|---|---|
| Đã xử lý | **D07-A**: giữ khóa thông thường sau bàn giao/hoàn tất, xử lý khẩn cấp ngoài ứng dụng. [Quyết định](12-business-decisions.md) · [UML khóa](uml/activity/staff-lock.md) | F02 kiểm tra phiên và từ chối khi còn việc. F06/F08 tích hợp dữ liệu phân công thực tế. |
| Chặn | **D11**: FR-POS-02 có giữ tài nguyên khi bắt đầu thanh toán. Chủ dự án đã chốt 15 phút từ lúc bắt đầu thanh toán và giữ thành công. Trạng thái chưa rõ kết quả có thể xuất hiện khi timeout hoặc tiến trình dừng. [UC/AT-POS-02](08-use-case-specifications.md) · [UML POS](uml/activity/pos.md) | F07 đã chốt mốc, căn cứ đối soát và quyền ghi đối soát tiền mặt của thu ngân lập giao dịch đang hoạt động. Đã chốt kết thúc lần thu, giải phóng ngay khi xác nhận chưa thu và kiểm tra giá/giữ lại khi thử mới. Đã chốt tự hoàn đủ khoản chuyển khoản mô phỏng thành công đến muộn cho lần thu đã đóng. Giữ nguyên lần thu mới và không phát sinh thêm hóa đơn. |
| Cao | Nhánh thất bại ở activity online đi tới hủy/nhả giữ. BR-PAY-01, FR-PAY-01 và trình tự checkout cho phép thử lại trước hạn. [Activity](uml/activity/online-order.md) · [Trình tự](uml/system-sequence/online-order.md) | Activity Markdown và PlantUML hiện có vòng lặp thử lại trong hạn và phù hợp quy tắc. F05 kiểm chứng lần thử thất bại còn hạn không hủy đơn. |
| Cao | Activity giao hàng gộp “giao thành công và đã trả đủ” vào một điều kiện, nhánh còn lại ghi giao lỗi. E2E-02 chỉ yêu cầu từ chối hoàn thành khi thiếu COD. [Activity](uml/activity/delivery.md) · [BR-DLV-01, FR-PAY-02](04-business-rules.md) | Activity F06 đã tách yêu cầu xác nhận giao thiếu tiền khỏi thao tác báo lỗi có lý do. Kiểm chứng từ chối thiếu COD giữ nguyên trạng thái và số lần. |
| Cao | D05 giả định hàng đã về trước nhả giữ. FR-DLV-04 nhả ở lỗi cuối, FR-ORD-03 cho khách hủy sau lỗi đầu. Nếu báo lỗi khi hàng còn ngoài kho, một checkout có thể thấy tồn khả dụng trước khi hàng quay về. [Quyết định](12-business-decisions.md) · [Quy trình](03-business-processes.md) | Đã chốt D05-A. Chỉ xác nhận thất bại sau khi hàng đã về kho. Khi hàng chưa về, giữ trạng thái, người phụ trách và tài nguyên. |
| Cao | Mô hình có một khoản thu được chấp nhận nhưng có thể có khoản thu ngoại lệ. Trạng thái thanh toán tổng hợp chưa nói rõ cách hiển thị khi một khoản ngoại lệ đang hoàn và khoản hợp lệ vẫn PAID. [BR-PAY-01](04-business-rules.md) · [Order/Refund](10-state-models.md) | Đã xử lý theo F05-PAY-A. Giữ PAID và hiển thị hoàn khoản dư theo giao dịch. E2E-17 gồm thu muộn sau hết hạn. F05 kiểm chứng thêm khoản thu dư sau khoản hợp lệ. |
| Cao | FR-REV-02 giới hạn nhân viên CSKH trong phạm vi hỗ trợ nhưng quyền lọc theo bản ghi chưa cụ thể. [Ma trận quyền](11-permission-matrix.md) · [UC/AT-REV-02](08-use-case-specifications.md) | F09 đã chốt đánh giá hỗ trợ chỉ hiện với CSKH phụ trách khi đóng ticket và quản lý. Đã chốt đánh giá đơn chỉ hiện nếu chính đơn liên kết với ticket đang phụ trách hoặc phụ trách lúc đóng. Thử âm trước khi mở tra cứu. |
| Vừa | docs/09 ghi giỏ 1..N, UML cho giỏ 0..N, FR-CART-01 cho xóa dòng. [Mô hình miền](09-domain-model.md) · [Rà soát cũ](18-analysis-review.md) | Đã xử lý theo F05-CART-A. Giữ giỏ 0–N dòng, khớp UML. Đơn luôn có ít nhất một dòng. |
| Đã xử lý | **F04-A**: Từ chối hạ giới hạn dưới lượt đã dùng + đang giữ của bất kỳ hội viên nào. | F04 kiểm thử chỉnh cấu hình cạnh tranh với giữ lượt; giữ snapshot đơn cũ theo D12. |
| Vừa | C13 cho quản lý chuyển giao, FR-SUP-06 nói nhân viên hoạt động phù hợp, D06 đòi AVAILABLE cho nhận mới. OPEN không có người phụ trách và mô hình chỉ có tự động phân công OPEN. [Quy tắc](04-business-rules.md) · [Trạng thái](10-state-models.md) | F08 đã chốt chỉ chuyển ticket có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED. Đã chốt người nhận bàn giao phải ACTIVE và AVAILABLE. Đã chốt mở khóa ở UNAVAILABLE, nhân viên tự bật nhận việc mới được xét hàng chờ. Giữ C14 và thứ tự D06 trong thiết kế đã duyệt. |
| Vừa | D01 chưa mô tả định danh nhân viên cụ thể. D09 và E2E-28 nói thu hồi phiên, chưa xác định cách xử lý thao tác đang chạy cùng lúc với khóa. | Feature 01/02 xác nhận định danh đăng nhập nhân viên, chuẩn hóa số hội viên, bootstrap quản lý. Định nghĩa thứ tự thắng cho thao tác cạnh tranh để nghiệm thu khóa. |
| Vừa | Chủ dự án đã duyệt M05 với ngưỡng 90 ngày, FR-RPT-04 là Should. NFR-01 có mục tiêu đề xuất nhưng môi trường đo chưa xác nhận. [Chỉ số](13-metric-dictionary.md) · [NFR](06-non-functional-requirements.md) | F10 đã chốt M05 và FR-RPT-04 là tiêu chí bắt buộc của Quality Gate F10. Feature 11 chốt máy, dữ liệu, phân bố truy vấn, thời gian làm nóng và cách đo p95. |
| Thấp | HANDOFF còn ghi chưa khởi tạo Spec Kit, README hướng dẫn khởi tạo. Cấu hình, CLI và Git xác nhận đã khởi tạo. | Dùng bản cài hiện có. Cập nhật hướng dẫn bàn giao khi chủ dự án duyệt thay đổi hồ sơ. |

## Đối chiếu liên phân hệ

| Chuỗi | Bất biến, ngoại lệ và nghiệm thu liên quan |
|---|---|
| INV → ORD/POS → DLV | Giỏ không giữ. Checkout giữ nguyên tử, điều chỉnh tồn phải giữ tồn ghi sổ ≥ giữ. Lỗi giao đầu giữ nguyên, hoàn thành xuất bán, kết thúc lỗi/hủy nhả một lần. E2E-03–05, 08, 11, 15, 23, 27, 29. |
| PRO/LOY → ORD/POS | Ưu đãi cấp đơn một chương trình, hội viên duy nhất đủ điều kiện. Tính giảm trước điểm, điểm tối thiểu 100, trần 20% tiền hàng sau ưu đãi, tích theo tiền hàng thực trả, bỏ phí. Giữ/tiêu thụ/nhả theo đơn và lưu snapshot. E2E-06, 21, 22, 31, 32. |
| ORD/PAY/DLV | Ba phường, phí 15.000, COD không có hạn trả trước, hạn 15 phút chỉ cho trả trước online. Chỉ chủ đơn và trạng thái hợp lệ được hủy. Nhận độc quyền, trả trước bắt đầu không tăng lần. Lỗi lần hai hoàn toàn khoản đã thu gồm phí. E2E-01, 02, 07–10, 17, 19, 20, 23, 29. |
| POS → PAY/INV/PRO/LOY | Tiền mặt hoặc chuyển khoản mô phỏng, phí 0, khách vãng lai không điểm/ưu đãi. Lời đồng ý tại quầy là giới hạn demo theo Q76/D15, lưu thu ngân/số điểm. Đồng bộ hóa đơn và lịch sử hội viên. E2E-03, 04, 22, 31. |
| STF/MEM → SUP → REV/RPT | D06 tính IN_PROGRESS, WAITING_CUSTOMER và RESOLVED, thứ tự hòa tải theo lần phân công gần nhất rồi mã và hàng chờ FIFO. Quản lý giám sát/chuyển giao, chỉ chủ ticket đóng. Hai loại đánh giá một lần trong 30 ngày, báo cáo tách loại và N/A với mẫu số 0. E2E-12–14, 16, 18, 24–26, 28, 30, 33, 34. |

D01–D16 là toàn bộ nhóm quy ước phân tích. D01/D04/D09/D15 chi phối tài khoản, khách vãng lai và giới hạn demo. D02/D05/D14/D16 chi phối hủy, tồn, lần giao và địa chỉ. D03/D10/D12 chi phối tiền, thanh toán và snapshot ưu đãi. D06/D08/D13 chi phối phân công, mốc thời gian và quy thuộc đánh giá. D07-A đã xác nhận trước F02. D11 đã được chủ dự án quyết định tại Clarify F07. Khi một quy ước thay đổi kết quả hoặc quyền, ghi nhận quyết định ở Clarify và đồng bộ FR/BR/UC/AT, UML và kiểm thử sau phê duyệt.

Nguồn đối chiếu [phạm vi](01-vision-and-scope.md) · [tác nhân](02-stakeholders-and-actors.md) · [NFR](06-non-functional-requirements.md) · [truy vết FR/UC/AT](14-requirements-traceability.md) · [truy vết UML](uml/traceability.md) · [nghiệm thu](16-review-and-acceptance.md).
