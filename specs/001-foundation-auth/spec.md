# Feature Specification: F01 — Foundation & Authentication

**Feature Branch**: `codex/001-foundation-auth`
**Created**: 2026-12-13
**Status**: Draft
**Input**: Yêu cầu Specify F01 của chủ dự án, Business Baseline V1.1 và Constitution 1.0.0 đã phê chuẩn tại commit `5263352`.

## User Scenarios & Testing *(mandatory)*

F01 thiết lập nền tảng có thể tái lập cho F02–F11 và bảo vệ các khu vực nội bộ bằng đăng nhập, đăng xuất, đổi mật khẩu và phân quyền theo sáu vai trò. Nghiệm thu chỉ dùng tài khoản và dữ liệu tổng hợp.

### User Story 1 - Đăng nhập và vào đúng khu vực (Priority: P1)

Người dùng có tài khoản hoạt động muốn đăng nhập, nhận biết mình đang dùng tài khoản nào và vào khu vực phù hợp với vai trò.

**Giá trị** — Tạo điểm vào an toàn cho cả sáu vai trò mà F02–F11 sẽ dùng chung.

**Kiểm tra độc lập** — Dùng một tài khoản demo hoạt động cho mỗi vai trò, một tài khoản không hoạt động và thông tin đăng nhập sai.

1. **Given** tài khoản hoạt động thuộc một trong sáu vai trò, **When** nhập đúng định danh và mật khẩu, **Then** hệ thống mở phiên và đưa người dùng tới điểm vào phù hợp. Tại khu vực yêu cầu đăng nhập, danh tính hiện tại và vai trò phản ánh tài khoản đã xác thực. (AT-AUTH-01)
2. **Given** thông tin đăng nhập sai, định danh không tồn tại hoặc tài khoản không hoạt động, **When** yêu cầu đăng nhập, **Then** không có phiên hợp lệ và lỗi tiếng Việt không tiết lộ tình trạng hay sự tồn tại của tài khoản. (UC-AUTH-01, AT-AUTH-01)
3. **Given** người dùng chưa đăng nhập, **When** mở trực tiếp tài nguyên yêu cầu xác thực, **Then** truy cập bị từ chối và giao diện đưa về đăng nhập. **Given** đã đăng nhập nhưng sai vai trò hoặc sai phạm vi bản ghi trong một kiểm thử quyền nền tảng, **When** yêu cầu trực tiếp tài nguyên được bảo vệ, **Then** bị từ chối và không nhận dữ liệu bảo vệ. (BR-AUTH-01, NFR-03)
4. **Given** phiên còn hiệu lực và tài khoản vẫn hoạt động, **When** tải lại hoặc chuyển giữa các khu vực được phép, **Then** giữ đúng danh tính và quyền của phiên. Khi một phiên hết hạn hoặc đã bị thu hồi, lần truy cập bảo vệ tiếp theo bị từ chối và giao diện đưa về đăng nhập. (BR-AUTH-01, UC-AUTH-02)

### User Story 2 - Kết thúc phiên làm việc (Priority: P1)

Người dùng muốn đăng xuất để kết thúc phiên đang sử dụng.

**Giá trị** — Người dùng có thể rời hệ thống an toàn, kể cả trên thiết bị dùng chung.

**Kiểm tra độc lập** — Dùng một phiên demo đã xác thực, đăng xuất rồi thử lại tài nguyên bằng phiên đó.

1. **Given** phiên hiện tại hợp lệ, **When** đăng xuất, **Then** phiên đó kết thúc và lần sử dụng lại bị từ chối. (AT-AUTH-02)
2. **Given** phiên đã hết hạn, **When** thao tác đăng xuất, **Then** giao diện trở về đăng nhập và phiên vẫn không dùng được. (UC-AUTH-02)

### User Story 3 - Đổi mật khẩu của chính mình (Priority: P2)

Người dùng đã đăng nhập muốn đổi mật khẩu bằng cách xác nhận mật khẩu hiện tại.

**Giá trị** — Cho phép người dùng cập nhật thông tin xác thực theo baseline.

**Kiểm tra độc lập** — Dùng tài khoản demo đã xác thực, thử sai mật khẩu cũ, rồi đổi hợp lệ và kiểm tra hai mật khẩu từ lần đăng nhập mới.

1. **Given** phiên hợp lệ, **When** nhập đúng mật khẩu hiện tại và mật khẩu mới đáp ứng chính sách đã duyệt, **Then** mật khẩu mới đăng nhập được và mật khẩu cũ không còn hợp lệ. (AT-AUTH-03)
2. **Given** phiên hợp lệ, **When** nhập sai mật khẩu hiện tại hoặc mật khẩu mới không đáp ứng chính sách, **Then** thao tác bị từ chối và mật khẩu hiện có giữ nguyên. (UC-AUTH-03)
3. **Given** không có phiên hợp lệ, **When** yêu cầu đổi mật khẩu, **Then** bị từ chối và thông tin xác thực giữ nguyên. (BR-AUTH-01)

### User Story 4 - Khởi chạy và kiểm chứng môi trường nền tảng (Priority: P1)

Người phụ trách phát triển hoặc nghiệm thu muốn dựng môi trường demo từ hướng dẫn dự án và kiểm chứng luồng xác thực đầu cuối. Người thực hiện setup là tác nhân vận hành, nằm ngoài sáu vai trò tài khoản nghiệp vụ.

**Giá trị** — Các feature sau có cơ sở chung để chạy, kiểm thử và tích hợp.

**Kiểm tra độc lập** — Theo hướng dẫn trên một checkout sạch với các điều kiện phát triển đã duyệt và dùng dữ liệu tổng hợp.

1. **Given** checkout sạch và công cụ phù hợp, **When** thiết lập cấu hình, áp dụng migration, nạp dữ liệu demo và chạy hệ thống theo hướng dẫn, **Then** giao diện kết nối dịch vụ, dịch vụ dùng được dữ liệu đã chuẩn bị và một tài khoản demo đăng nhập thành công. (FND-01–03, FND-07)
2. **Given** môi trường demo chưa có quản lý, **When** thực hiện bước khởi tạo được phép và chạy lại bước đó, **Then** chỉ có một tài khoản quản lý CSKH đầu tiên và không phát sinh thêm tài khoản quản lý. (D01, FND-03)
3. **Given** phiên demo đang hợp lệ, **When** đánh giá lại qua lần khởi động lại dịch vụ mà phiên vẫn còn hạn và chưa bị thu hồi, **Then** danh tính và quyền theo phiên vẫn được nhận diện. **Given** thay đổi mã nguồn được đưa vào CI, **When** kiểm tra tự động chạy, **Then** có kết quả build, chất lượng mã nguồn và kiểm thử theo từng bước, đồng thời lỗi bắt buộc làm kiểm tra thất bại. (FND-04, FND-06)

### Edge Cases

- Dữ liệu bắt buộc thiếu hoặc sai định dạng bị từ chối với lỗi tiếng Việt nhất quán. Lỗi ngoài dự kiến không lộ stack trace, thông tin xác thực hoặc dữ liệu bảo vệ.
- Khi chạm điều kiện giới hạn thử đăng nhập đã duyệt, lần thử bị hạn chế theo chính sách. Lỗi đăng nhập vẫn không xác nhận sự tồn tại của tài khoản.
- Kiểm tra sát mốc hết hạn và thử lại phiên sau khi đăng xuất hoặc thu hồi. Một phiên bị vô hiệu không thể dùng lại để tra cứu danh tính hiện tại hoặc truy cập tài nguyên bảo vệ.
- Dùng fixture hoặc kiểm thử tích hợp nền tảng để chuyển tài khoản có phiên sang trạng thái bị khóa. Phiên bị thu hồi và đăng nhập mới bị từ chối. Màn hình, quyền và thao tác khóa/mở thuộc F02.
- Truy cập thẳng tài nguyên bằng sai vai trò hoặc sai phạm vi dù giao diện đã ẩn điều hướng. Các ca âm dùng điểm kiểm chứng của F01, không mở màn hình hay dữ liệu nghiệp vụ của feature sau.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-AUTH-01 — Đăng nhập.** Hệ thống phải xác thực định danh và mật khẩu của tài khoản hoạt động, mở phiên gắn với danh tính và vai trò, từ chối xác thực không hợp lệ và điều hướng đến điểm vào hợp lệ. Tài khoản demo phải đại diện đủ sáu vai trò trong ma trận quyền.
- **FR-AUTH-02 — Đăng xuất.** Hệ thống phải kết thúc phiên hiện tại để phiên đó không truy cập lại được. Khi phiên đã hết hạn, đưa người dùng về đăng nhập.
- **FR-AUTH-03 — Đổi mật khẩu.** Người dùng đã xác thực phải đổi được mật khẩu của mình sau khi xác minh đúng mật khẩu cũ và kiểm tra mật khẩu mới theo chính sách đã duyệt. Chỉ yêu cầu thành công mới thay đổi mật khẩu.

### Kết quả Foundation

FND là mã truy vết cục bộ của F01, dùng cho tiêu chí kỹ thuật của feature.

| Mã | Kết quả phải đạt | Cách kiểm chứng |
| --- | --- | --- |
| FND-01 | Frontend SPA và backend API cùng repository có thể chạy trong môi trường phát triển. Giao diện gọi được dịch vụ, dịch vụ truy cập được dữ liệu. | Chạy luồng đăng nhập demo từ frontend qua backend có kết nối dữ liệu. |
| FND-02 | Môi trường phát triển có thể tái lập với frontend/backend chạy local và PostgreSQL qua Docker Compose theo kiến trúc đã duyệt. Cấu hình mẫu chỉ chứa giá trị mẫu và chỉ dẫn cung cấp bí mật. | Người khác thiết lập từ checkout sạch và đáp ứng SC-04. |
| FND-03 | Có thể áp dụng migration và nạp dữ liệu tổng hợp qua quy trình có kiểm soát. Khởi tạo duy nhất quản lý đầu tiên theo D01, tách dữ liệu kiểm thử sáu vai trò khỏi cấp tài khoản nghiệp vụ. | Chạy trên dữ liệu trống, chạy lại bước bootstrap và xác nhận chỉ một quản lý. |
| FND-04 | Có phiên server lưu bền, nhận diện danh tính hiện tại, kiểm tra phiên và trạng thái tài khoản, phân quyền theo vai trò và phạm vi bản ghi. Áp dụng thu hồi khi khóa theo BR-AUTH-01. | Kiểm thử duy trì phiên còn hiệu lực qua restart, hết hạn, bị thu hồi, sai vai trò và sai bản ghi. |
| FND-05 | Có nền tảng kiểm tra dữ liệu đầu vào và phản hồi lỗi API nhất quán. | Gửi dữ liệu thiếu/sai và dùng fixture lỗi để kiểm chứng lỗi tiếng Việt và không lộ thông tin nội bộ. |
| FND-06 | Có thể chạy bộ kiểm thử frontend, backend và E2E. CI thực hiện build, kiểm tra chất lượng mã nguồn và chạy các ca kiểm thử đã quy định. | Chạy từng tầng test và kiểm chứng CI báo kết quả, thất bại khi bước bắt buộc lỗi. |
| FND-07 | Có hướng dẫn chuẩn bị công cụ, thiết lập cấu hình, khởi tạo dữ liệu, chạy và kiểm thử. | Dùng hướng dẫn như tài liệu duy nhất của dự án trong lần dựng lại môi trường. |

Kiến trúc và stack đã được duyệt là ràng buộc đầu vào cho các kết quả trên. Plan cụ thể hóa bố cục thư mục, lược đồ dữ liệu, hợp đồng API, phiên bản vá, chính sách kỹ thuật và cấu hình triển khai. [Kiến trúc](../../docs/architecture-decisions.md) · [Stack](../../docs/technology-stack-proposal.md) · [Constitution](../../.specify/memory/constitution.md)

### Yêu cầu phi chức năng liên quan

- **NFR-02** — Xác thực an toàn. Kiểm chứng mật khẩu lưu dưới dạng băm theo kiến trúc đã duyệt, giới hạn thử đăng nhập và log không chứa bí mật.
- **NFR-03** — Phân quyền. Kiểm tra âm cho từng UC theo tiền điều kiện và dùng tài nguyên kiểm chứng nền tảng cho sai vai trò hoặc sai bản ghi. Cả sáu vai trò đều được quyền thực hiện AUTH đối với phiên và tài khoản của chính mình.
- **NFR-06, NFR-11** — Giao diện AUTH tiếng Việt, dùng được ở 360, 768 và 1280 px, các thao tác chính dùng được bằng bàn phím. Kiểm tra Chrome, Edge và màn hình di động.
- **NFR-07, NFR-09** — Truy vết hành động xác thực quan trọng với thời điểm, chủ thể khi xác định được, đối tượng và hành động. Chỉ dùng dữ liệu tổng hợp, bảo vệ thông tin cá nhân và bí mật.
- **NFR-10, NFR-12** — Giữ tài liệu và test đồng bộ, báo lỗi rõ bằng tiếng Việt và không lộ stack trace. Các mục NFR về tra cứu và báo cáo nghiệp vụ, tồn/điểm/lượt và phục hồi toàn hệ thống được kiểm chứng ở feature liên quan. [Nguồn NFR](../../docs/06-non-functional-requirements.md)

### Key Entities *(include if feature involves data)*

- **Tài khoản** — Đại diện danh tính dùng để xác thực, có định danh, thông tin xác thực được bảo vệ, trạng thái hoạt động và một vai trò.
- **Vai trò** — Một trong CUSTOMER, SUPPORT_STAFF, SUPPORT_MANAGER, DELIVERY_STAFF, CASHIER và INVENTORY_STAFF. PUBLIC là truy cập chưa xác thực và SYSTEM là xử lý nội bộ.
- **Phiên** — Quyền truy cập của một tài khoản sau khi đăng nhập, có hiệu lực đến khi hết hạn, đăng xuất hoặc bị thu hồi.
- **Bản ghi truy vết xác thực** — Ghi nhận hành động quan trọng, thời điểm và chủ thể hoặc đối tượng khi xác định được, loại trừ bí mật.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-01** — Cả sáu tài khoản demo hoạt động đăng nhập thành công, nhận diện đúng danh tính và tới đúng điểm vào. Tất cả ca đăng nhập sai hoặc tài khoản không hoạt động trong bộ nghiệm thu bị từ chối.
- **SC-02** — Tất cả ca âm đã định về truy cập chưa xác thực, hết hạn, thu hồi, đăng xuất, sai vai trò và sai bản ghi bị từ chối. Ca còn hiệu lực vẫn giữ đúng danh tính.
- **SC-03** — Cả ba AT-AUTH đạt. Ca đổi mật khẩu hợp lệ chỉ cho đăng nhập lại bằng mật khẩu mới, ca xác minh thất bại giữ nguyên mật khẩu đang dùng.
- **SC-04** — Hoàn tất một lần dựng môi trường từ checkout sạch theo hướng dẫn, chuẩn bị dữ liệu, đăng nhập đầu cuối và chạy các kiểm tra nền tảng. Bootstrap lặp vẫn chỉ có một quản lý đầu tiên.
- **SC-05** — Các chức năng AUTH chính dùng được ở cả ba chiều rộng của NFR-06 và bằng bàn phím. Toàn bộ ca API đã định về dữ liệu sai và lỗi ngoài dự kiến trả lỗi phù hợp và không lộ chi tiết nội bộ.

## Assumptions

- Chưa có feature phụ thuộc trước F01. Constitution 1.0.0, Baseline V1.1 và kiến trúc đã duyệt là đầu vào. F02–F11 dùng lại nền tảng; số liệu và hành vi của từng phân hệ sẽ có tiêu chí riêng.
- BD-03 và Q04 đã xác định số điện thoại là định danh hội viên và không được đổi. Số điện thoại không được coi là đã xác minh. D01 xác lập quản lý đầu tiên và một vai trò mỗi tài khoản. Không suy ra chính sách định danh nhân viên, mật khẩu hoặc thời hạn phiên từ các quyết định này.
- Các điểm vào F01 dùng giao diện tối thiểu để xác minh đăng nhập và phân quyền. Tài khoản thử vai trò do fixture hoặc seed demo cung cấp, không cấp quyền tạo tài khoản nhân viên trong F01.

## Ngoài phạm vi

Đăng ký, hồ sơ/địa chỉ hội viên, quản lý nhân viên và giao diện hoặc thao tác quản lý khóa/mở tài khoản thuộc F02. F01 chỉ kiểm tra trạng thái và thực thi hiệu lực phiên theo BR-AUTH-01 khi trạng thái đã thay đổi. Danh mục, sản phẩm, tồn kho, ưu đãi, giỏ, đơn, thanh toán, điểm, giao hàng, POS, ticket, đánh giá và báo cáo thuộc roadmap sau. OTP, quên mật khẩu, đăng nhập xã hội và xác minh quyền sở hữu số điện thoại nằm ngoài phạm vi. D07 và D11 để Clarify ở F02 và F07.

## Câu hỏi dành cho Clarify

| Chủ đề | Nội dung chưa chốt cần làm rõ | Chi tiết dành cho Plan |
| --- | --- | --- |
| Định danh và trải nghiệm đăng nhập | Định danh của bốn nhóm nhân viên và quản lý là gì. Dùng điểm đăng nhập chung hay riêng và điểm đến mặc định của từng vai trò trong F01. Với số điện thoại hội viên đã xác định, cần xác nhận dạng nhập được chấp nhận nếu lựa chọn làm thay đổi trải nghiệm. | Thuật toán chuẩn hóa, cấu trúc lưu trữ và tên đường dẫn. |
| Mật khẩu và vòng đời phiên | Quy tắc mật khẩu mới mà người dùng phải đáp ứng. Phiên hết hạn theo điều kiện nào và sau đổi mật khẩu thì phiên hiện tại/các phiên khác còn hiệu lực ra sao. Giới hạn đăng nhập đã bắt buộc, cần xác nhận hành vi chặn và thử lại thể hiện cho người dùng nếu có lựa chọn khác nhau. | Cấu hình TTL, bộ đếm, tham số giới hạn, cách vô hiệu hóa phiên và các lựa chọn bảo mật. |
| Quản lý đầu tiên và dữ liệu demo | Xác nhận vai trò vận hành được phép bootstrap và bộ tài khoản demo cần bàn giao để nghiệm thu. D01 đã xác định chỉ khởi tạo quản lý đầu tiên. Đối chiếu tiêu chí SC-04 với điều kiện dev của chủ dự án. | Cơ chế bootstrap/seed, nguồn bí mật, lệnh setup, bộ lệnh CI và ma trận môi trường. |

Khóa tài khoản đã yêu cầu thu hồi phiên, đăng xuất đã yêu cầu kết thúc phiên hiện tại. Clarify tập trung vào hành vi còn mở, đặc biệt hiệu lực các phiên sau đổi mật khẩu.

## Truy vết và mô hình phân tích

| FR | BR | UC | AT | NFR và E2E áp dụng |
| --- | --- | --- | --- | --- |
| FR-AUTH-01 | BR-AUTH-01 | UC-AUTH-01 | AT-AUTH-01 | NFR-02/03/06/07/09/11/12. Phần nền tảng từ chối phiên bị khóa hỗ trợ E2E-28. |
| FR-AUTH-02 | BR-AUTH-01 | UC-AUTH-02 | AT-AUTH-02 | NFR-02/03/06/07/09/11/12. AT kiểm tra phiên cũ, bao gồm ca hết hạn ở UC. |
| FR-AUTH-03 | BR-AUTH-01 | UC-AUTH-03 | AT-AUTH-03 | NFR-02/03/06/07/09/11/12. E2E-34 kiểm tra mật khẩu cũ và phạm vi OTP/quên mật khẩu. |
| FND-01–07 | D01 ở FND-03, BR-AUTH-01 ở FND-04/05 | Hỗ trợ UC-AUTH-01–03 | SC-04 và tiêu chí từng FND | NFR-10, NFR-02/03/07/09 khi liên quan. E2E-18 thuộc F02, F01 chỉ kiểm chứng bootstrap quản lý và vai trò demo. |

E2E-28 đầy đủ thuộc F02 vì cần quản lý khóa hội viên và kiểm tra giữ lịch sử, hoàn tiền. F01 kiểm chứng từ chối xác thực và thu hồi phiên bằng trạng thái có sẵn. E2E-18 đầy đủ thuộc F02 vì cần luồng tạo tài khoản nhân viên. [UC và AT](../../docs/08-use-case-specifications.md) · [Quy tắc](../../docs/04-business-rules.md) · [Phân quyền](../../docs/11-permission-matrix.md) · [Truy vết yêu cầu](../../docs/14-requirements-traceability.md) · [E2E](../../docs/16-review-and-acceptance.md)

Cả ba UC-AUTH dùng cùng nhóm mô hình phân tích theo [truy vết UML](../../docs/uml/traceability.md).

- Use Case định danh [Markdown](../../docs/uml/use-case/identity.md) · [PlantUML](../../docs/uml/use-case/identity.puml)
- Use Case tổng quan [Markdown](../../docs/uml/use-case/system-overview.md) · [PlantUML](../../docs/uml/use-case/system-overview.puml)
- Miền định danh [Markdown](../../docs/uml/domain/identity.md) · [PlantUML](../../docs/uml/domain/identity.puml)
- Miền tổng quan [Markdown](../../docs/uml/domain/overview.md) · [PlantUML](../../docs/uml/domain/overview.puml)
