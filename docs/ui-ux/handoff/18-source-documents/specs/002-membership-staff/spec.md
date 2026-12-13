# Feature Specification: F02 — Membership & Staff

**Feature Branch**: codex/002-membership-staff
**Created**: 2026-12-13
**Status**: Clarified — D07-A đã được chủ dự án xác nhận
**Input**: Roadmap F02, Business Baseline V1.1, Constitution 2.0.0 và F01-C01–C10.

## Clarifications

### Session 2026-12-13

- Q: D07 — Khi nhân viên còn ticket hoặc đơn cần xử lý, có khóa khẩn cấp trong ứng dụng không? → A (chủ dự án): MVP chỉ khóa sau khi bàn giao hoặc hoàn tất; xử lý tình huống khẩn cấp ngoài ứng dụng. Từ chối khóa khi còn việc, giữ phân công, trạng thái công việc và lịch sử. Sau khóa hợp lệ, thu hồi toàn bộ phiên và không khôi phục phiên cũ khi mở khóa.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Đăng ký và quản lý thông tin nhận hàng (Priority: P1)

1. **Given** khách chưa có tài khoản, **When** cung cấp tên, số điện thoại hợp lệ và mật khẩu hợp lệ, **Then** tạo đúng một tài khoản CUSTOMER, một mã hội viên và số dư điểm bằng 0. Không có bước OTP. Dạng số khác biểu diễn cùng định danh bị từ chối. (AT-MEM-01)
2. **Given** hội viên đã xác thực, **When** cập nhật tên, email hoặc ngày sinh theo phạm vi đã có, **Then** cập nhật hồ sơ của mình. Sửa số điện thoại hoặc hồ sơ người khác bị từ chối. (AT-MEM-02)
3. **Given** hội viên đã xác thực, **When** thêm, sửa, xóa hoặc chọn địa chỉ mặc định của mình, **Then** chỉ chấp nhận một trong ba phường Hoàng Mai, Hai Bà Trưng, Đống Đa và thông tin bắt buộc. Thay đổi địa chỉ không thay đổi snapshot đơn cũ. (AT-MEM-03, snapshot kiểm chứng khi có F05)

### User Story 2 - Tra cứu và kiểm soát trạng thái hội viên (Priority: P1)

1. **Given** nhân viên CSKH, quản lý hoặc thu ngân đã xác thực, **When** tìm theo mã, tên hoặc số điện thoại theo quyền, **Then** hệ thống trả đúng phạm vi bản ghi và trường dữ liệu phục vụ tác vụ. Thu ngân chỉ xác định hội viên. Không khớp trả danh sách rỗng. (AT-MEM-04)
2. **Given** quản lý CSKH và hội viên đang có phiên, **When** khóa có lý do, **Then** thu hồi mọi phiên, giữ dữ liệu và các nghĩa vụ cũ. Khi mở khóa có lý do, hội viên có thể xác thực lại, phiên cũ vẫn vô hiệu. Thiếu lý do hoặc sai quyền bị từ chối. (AT-MEM-05, E2E-28 phần AUTH; đơn và hoàn tiền kiểm chứng khi có F05)

### User Story 3 - Quản lý nhân viên (Priority: P1)

1. **Given** quản lý CSKH, **When** tra cứu, tạo hoặc sửa tài khoản nhân viên, **Then** chỉ quản lý bốn nhóm được Q97 xác nhận. Username trùng sau chuẩn hóa hoặc vai trò quản lý mới bị từ chối. (AT-STF-01, AT-STF-03, E2E-18)
2. **Given** nhân viên không còn việc phụ trách, **When** quản lý CSKH khóa thông thường, **Then** trạng thái chuyển khóa, mọi phiên mất hiệu lực, lịch sử còn nguyên. Mở khóa chỉ cho phép xác thực mới. (AT-STF-02)
3. **Given** vẫn còn đơn hoặc ticket phụ trách, **When** yêu cầu khóa thông thường, **Then** từ chối cho đến khi công việc bàn giao hoặc hoàn tất. Ứng dụng giữ nguyên phân công và không chuyển giao hay giải phóng hàng đang giao. Trường hợp khẩn cấp xử lý ngoài ứng dụng theo D07-A. (UC-STF-02, BR-STF-01)

### Edge Cases

- Đăng ký song song bằng số chuẩn hóa giống nhau chỉ tạo một tài khoản, một hồ sơ hội viên và một số dư ban đầu.
- Thử tra cứu hoặc sửa dữ liệu bằng API khi sai vai trò hoặc sai chủ. API từ chối và không tiết lộ thông tin ngoài quyền.
- Phiên hợp lệ đang mở phải mất hiệu lực sau khi khóa. Mở khóa không phục hồi phiên đã thu hồi. Kiểm tra đồng thời với endpoint xác thực.
- Các ca đơn, hoàn tiền và task được phân công chạy đầy đủ khi F05/F06/F08 có chức năng thực tế. F02 chỉ kiểm chứng phần trạng thái và phiên dùng được tại thời điểm này, không đánh dấu ca phụ thuộc là đạt sớm.

## Requirements *(mandatory)*

### Functional Requirements

| FR | Hành vi | BR | UC | AT |
| --- | --- | --- | --- | --- |
| FR-MEM-01 | Đăng ký hội viên bằng tên, điện thoại chuẩn hóa duy nhất và mật khẩu. Một hạng, mã duy nhất, số dư ban đầu 0. | BR-MEM-01 | UC-MEM-01 | AT-MEM-01 |
| FR-MEM-02 | Chỉ hội viên đó xem/sửa tên, email, ngày sinh theo trường đã cho phép. Giữ nguyên số điện thoại. | BR-MEM-01 | UC-MEM-02 | AT-MEM-02 |
| FR-MEM-03 | Quản lý địa chỉ của mình tại ba phường được hỗ trợ và địa chỉ mặc định nếu có. | BR-MEM-01, BR-SHP-01 | UC-MEM-03 | AT-MEM-03 |
| FR-MEM-04 | Tra cứu theo mã, tên hoặc số điện thoại theo vai trò và mục đích. Thu ngân chỉ xác định hội viên. | BR-MEM-01, BR-AUTH-01 | UC-MEM-04 | AT-MEM-04 |
| FR-MEM-05 | Quản lý khóa/mở hội viên có lý do, thu hồi phiên khi khóa, giữ lịch sử và nghĩa vụ cũ. | BR-MEM-01, BR-AUTH-01 | UC-MEM-05 | AT-MEM-05 |
| FR-STF-01 | Quản lý tạo/sửa bốn nhóm nhân viên, không tạo quản lý khác. Áp dụng tính duy nhất của định danh và kiểm tra vai trò phía server. | BR-STF-01, BR-AUTH-01 | UC-STF-01 | AT-STF-01 |
| FR-STF-02 | Quản lý khóa/mở nhân viên, kiểm tra công việc khi khóa thường, thu hồi phiên và bảo toàn lịch sử. Ứng dụng chỉ hỗ trợ khóa sau bàn giao hoặc hoàn tất theo D07-A. | BR-STF-01, BR-AUTH-01 | UC-STF-02 | AT-STF-02 |
| FR-STF-03 | Quản lý xem danh sách bốn nhóm nhân viên theo quyền. | BR-STF-01 | UC-STF-03 | AT-STF-03 |

NFR-02/03/06/07/09/11/12 áp dụng đối với dữ liệu tài khoản, quyền, đối tượng, truy vết, ngôn ngữ và giao diện. NFR-04 áp dụng tại đăng ký cạnh tranh và thao tác khóa ảnh hưởng phiên. [NFR](../../docs/06-non-functional-requirements.md) · [Ma trận quyền](../../docs/11-permission-matrix.md)

### Key Entities

Tài khoản và phiên từ F01. Hồ sơ hội viên, địa chỉ, số dư ban đầu, hồ sơ nhân viên và lịch sử thay đổi trạng thái. Công việc đơn/ticket là liên kết của feature phụ thuộc về sau, không sinh nghiệp vụ giả trong F02.

## Success Criteria *(mandatory)*

- **SC-01** — Cả năm AT-MEM có ca nghiệm thu. Trùng định danh, sai phường, sai vai trò/chủ và thiếu lý do bị từ chối, hồ sơ hợp lệ thao tác được.
- **SC-02** — AT-STF-01–03 kiểm chứng đủ bốn nhóm và không cấp thêm quản lý. Phiên bị thu hồi đúng phạm vi. E2E-18 kiểm chứng tạo nhân viên hàng hóa và từ chối tạo quản lý.
- **SC-03** — Hai yêu cầu đăng ký cùng một số sau chuẩn hóa chỉ tạo một tài khoản và một số dư 0. Ca âm và hồi quy AUTH phải có kết quả.
- **SC-04** — E2E-28 và ca phụ thuộc snapshot/công việc có chủ sở hữu, mốc chạy đầy đủ và kết quả riêng theo dependency. Nghiệm thu phần F02 chứng minh thay đổi trạng thái và thu hồi phiên trên PostgreSQL thật.

## Assumptions

F01 là nền tảng xác thực, các quyết định F01-C01–C10 tiếp tục hiệu lực. F02 phục vụ quản trị hội viên/nhân viên. Đơn, giao hàng, điểm sử dụng và hỗ trợ được triển khai ở feature sở hữu. D11 thuộc F07.

## Truy vết và Clarify

D07-A đã được chủ dự án xác nhận. F02 thực thi khóa thông thường theo BR-STF-01 và UC-STF-02, kiểm chứng công việc mở bằng fixture cho đến khi F06/F08 có dữ liệu thật. F07 vẫn cần quyết định D11. [Quyết định](../../docs/12-business-decisions.md) · [Quy tắc](../../docs/04-business-rules.md) · [UC/AT](../../docs/08-use-case-specifications.md) · [E2E](../../docs/16-review-and-acceptance.md)

Mô hình liên quan: [truy vết UML](../../docs/uml/traceability.md) · [use case định danh](../../docs/uml/use-case/identity.md) · [mô hình miền định danh](../../docs/uml/domain/identity.md) · [đăng ký](../../docs/uml/activity/membership.md) · [khóa nhân viên](../../docs/uml/activity/staff-lock.md).
