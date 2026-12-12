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
| Chặn | **D07**: BR-STF-01 và UC-STF-02 có khóa thông thường sau bàn giao/hoàn tất. Quy trình khẩn cấp còn bỏ ngỏ khi nhân viên đang giữ ticket hoặc đơn ASSIGNED/SHIPPING và hàng đang ở ngoài kho. [Trạng thái](10-state-models.md) · [UML khóa](uml/activity/staff-lock.md) | Feature 02 Clarify người được quyền xử lý, chuyển giao/trả đơn, thời điểm thu hồi phiên, xử lý hàng và COD, trách nhiệm audit. Phối hợp 06/08 vì trạng thái công việc do các feature này quản lý. |
| Chặn | **D11**: FR-POS-02 có giữ tài nguyên khi bắt đầu thanh toán. Mốc 15 phút là đề xuất. Trạng thái chưa rõ kết quả có thể xuất hiện khi timeout hoặc tiến trình dừng. [UC/AT-POS-02](08-use-case-specifications.md) · [UML POS](uml/activity/pos.md) | Feature 07 xác nhận mốc và điểm bắt đầu, căn cứ đối soát tiền mặt/chuyển khoản mô phỏng, ai xử lý, quyết định khi kết quả đến muộn, khi nào được thử lại và nhả giữ. |
| Cao | Nhánh thất bại ở activity online đi tới hủy/nhả giữ. BR-PAY-01, FR-PAY-01 và trình tự checkout cho phép thử lại trước hạn. [Activity](uml/activity/online-order.md) · [Trình tự](uml/system-sequence/online-order.md) | Feature 05 dùng quy tắc và bảng trạng thái làm căn cứ. Tách thất bại lần thử còn hạn khỏi hủy/hết hạn, bổ sung ca thử lại và đồng bộ UML sau duyệt. |
| Cao | Activity giao hàng gộp “giao thành công và đã trả đủ” vào một điều kiện, nhánh còn lại ghi giao lỗi. E2E-02 chỉ yêu cầu từ chối hoàn thành khi thiếu COD. [Activity](uml/activity/delivery.md) · [BR-DLV-01, FR-PAY-02](04-business-rules.md) | Feature 06 phân biệt yêu cầu xác nhận giao thiếu tiền với thao tác báo giao thất bại có lý do. Kiểm tra từ chối thiếu COD giữ nguyên trạng thái và số lần, xác nhận quy trình ngoại lệ nếu có. |
| Cao | D05 giả định hàng đã về trước nhả giữ. FR-DLV-04 nhả ở lỗi cuối, FR-ORD-03 cho khách hủy sau lỗi đầu. Nếu báo lỗi khi hàng còn ngoài kho, một checkout có thể thấy tồn khả dụng trước khi hàng quay về. [Quyết định](12-business-decisions.md) · [Quy trình](03-business-processes.md) | Feature 06 xác nhận điều kiện vận hành để đánh dấu giao lỗi (đặc biệt trước khi mở hủy sau lỗi đầu) và cách xử lý nếu hàng chưa về. Quy trình bổ sung cần quyết định của chủ dự án. |
| Cao | Mô hình có một khoản thu được chấp nhận nhưng có thể có khoản thu ngoại lệ. Trạng thái thanh toán tổng hợp chưa nói rõ cách hiển thị khi một khoản ngoại lệ đang hoàn và khoản hợp lệ vẫn PAID. [BR-PAY-01](04-business-rules.md) · [Order/Refund](10-state-models.md) | Feature 05 Clarify cách trình bày và đối soát theo từng khoản thu khi có nhiều lần thử. E2E-17 gồm thu muộn sau khi hết hạn. Bổ sung ca thu khác đến sau khi đơn đã có khoản thu hợp lệ. |
| Cao | FR-REV-02 giới hạn nhân viên CSKH trong phạm vi hỗ trợ nhưng quyền lọc theo bản ghi chưa cụ thể. [Ma trận quyền](11-permission-matrix.md) · [UC/AT-REV-02](08-use-case-specifications.md) | Feature 09 xác nhận liên hệ cần có giữa đánh giá đơn/ticket và nhân viên, cũng như quyền đọc sau chuyển giao. Thử âm trước khi mở tra cứu. |
| Vừa | docs/09 ghi giỏ 1..N, UML cho giỏ 0..N, FR-CART-01 cho xóa dòng. [Mô hình miền](09-domain-model.md) · [Rà soát cũ](18-analysis-review.md) | Feature 05 chốt giỏ rỗng hoặc xóa giỏ khi hết dòng. Đơn luôn có ít nhất một dòng. |
| Vừa | BR-PRO-01 yêu cầu xét lượt đã dùng + đang giữ. FR-PRO-01 nêu giới hạn theo hội viên. Chưa có chính sách được xác nhận khi sửa giới hạn xuống dưới lượng đã cam kết. | Feature 04 xác nhận xử lý sửa chương trình, thời điểm chốt khi cạnh tranh, không hồi tố snapshot theo D12. Dùng Q39 cho phạm vi theo hội viên. |
| Vừa | C13 cho quản lý chuyển giao, FR-SUP-06 nói nhân viên hoạt động phù hợp, D06 đòi AVAILABLE cho nhận mới. OPEN không có người phụ trách và mô hình chỉ có tự động phân công OPEN. [Quy tắc](04-business-rules.md) · [Trạng thái](10-state-models.md) | Feature 08 Clarify chuyển giao áp dụng từ trạng thái nào, đích UNAVAILABLE có hợp lệ không, khóa/mở tài khoản tác động hàng chờ thế nào. Giữ C14 và thứ tự D06 trong thiết kế đã duyệt. |
| Vừa | D01 chưa mô tả định danh nhân viên cụ thể. D09 và E2E-28 nói thu hồi phiên, chưa xác định cách xử lý thao tác đang chạy cùng lúc với khóa. | Feature 01/02 xác nhận định danh đăng nhập nhân viên, chuẩn hóa số hội viên, bootstrap quản lý. Định nghĩa thứ tự thắng cho thao tác cạnh tranh để nghiệm thu khóa. |
| Vừa | M05 ghi 90 ngày là đề xuất tùy chọn, FR-RPT-04 là Should. NFR-01 có mục tiêu đề xuất nhưng môi trường đo chưa xác nhận. [Chỉ số](13-metric-dictionary.md) · [NFR](06-non-functional-requirements.md) | Feature 10 xác nhận M05 và mức cam kết FR-RPT-04. Feature 11 chốt máy, dữ liệu, phân bố truy vấn, thời gian làm nóng và cách đo p95. |
| Thấp | HANDOFF còn ghi chưa khởi tạo Spec Kit, README hướng dẫn khởi tạo. Cấu hình, CLI và Git xác nhận đã khởi tạo. | Dùng bản cài hiện có. Cập nhật hướng dẫn bàn giao khi chủ dự án duyệt thay đổi hồ sơ. |

## Đối chiếu liên phân hệ

| Chuỗi | Bất biến, ngoại lệ và nghiệm thu liên quan |
|---|---|
| INV → ORD/POS → DLV | Giỏ không giữ. Checkout giữ nguyên tử, điều chỉnh tồn phải giữ tồn ghi sổ ≥ giữ. Lỗi giao đầu giữ nguyên, hoàn thành xuất bán, kết thúc lỗi/hủy nhả một lần. E2E-03–05, 08, 11, 15, 23, 27, 29. |
| PRO/LOY → ORD/POS | Ưu đãi cấp đơn một chương trình, hội viên duy nhất đủ điều kiện. Tính giảm trước điểm, điểm tối thiểu 100, trần 20% tiền hàng sau ưu đãi, tích theo tiền hàng thực trả, bỏ phí. Giữ/tiêu thụ/nhả theo đơn và lưu snapshot. E2E-06, 21, 22, 31, 32. |
| ORD/PAY/DLV | Ba phường, phí 15.000, COD không có hạn trả trước, hạn 15 phút chỉ cho trả trước online. Chỉ chủ đơn và trạng thái hợp lệ được hủy. Nhận độc quyền, trả trước bắt đầu không tăng lần. Lỗi lần hai hoàn toàn khoản đã thu gồm phí. E2E-01, 02, 07–10, 17, 19, 20, 23, 29. |
| POS → PAY/INV/PRO/LOY | Tiền mặt hoặc chuyển khoản mô phỏng, phí 0, khách vãng lai không điểm/ưu đãi. Lời đồng ý tại quầy là giới hạn demo theo Q76/D15, lưu thu ngân/số điểm. Đồng bộ hóa đơn và lịch sử hội viên. E2E-03, 04, 22, 31. |
| STF/MEM → SUP → REV/RPT | D06 tính IN_PROGRESS, WAITING_CUSTOMER và RESOLVED, thứ tự hòa tải theo lần phân công gần nhất rồi mã và hàng chờ FIFO. Quản lý giám sát/chuyển giao, chỉ chủ ticket đóng. Hai loại đánh giá một lần trong 30 ngày, báo cáo tách loại và N/A với mẫu số 0. E2E-12–14, 16, 18, 24–26, 28, 30, 33, 34. |

D01–D16 là toàn bộ nhóm quy ước phân tích. D01/D04/D09/D15 chi phối tài khoản, khách vãng lai và giới hạn demo. D02/D05/D14/D16 chi phối hủy, tồn, lần giao và địa chỉ. D03/D10/D12 chi phối tiền, thanh toán và snapshot ưu đãi. D06/D08/D13 chi phối phân công, mốc thời gian và quy thuộc đánh giá. D07/D11 cần quyết định trước triển khai phần liên quan. Khi một quy ước thay đổi kết quả hoặc quyền, ghi nhận quyết định ở Clarify và đồng bộ FR/BR/UC/AT, UML và kiểm thử sau phê duyệt.

Nguồn đối chiếu [phạm vi](01-vision-and-scope.md) · [tác nhân](02-stakeholders-and-actors.md) · [NFR](06-non-functional-requirements.md) · [truy vết FR/UC/AT](14-requirements-traceability.md) · [truy vết UML](uml/traceability.md) · [nghiệm thu](16-review-and-acceptance.md).
