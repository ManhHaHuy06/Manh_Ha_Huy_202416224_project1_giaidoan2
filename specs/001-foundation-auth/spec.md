# Feature Specification: F01 — Foundation & Authentication

**Feature Branch**: `codex/001-foundation-auth`
**Created**: 2026-12-13
**Status**: Draft — đã hoàn tất Clarify, chờ chủ dự án phê duyệt
**Input**: Yêu cầu Specify F01 của chủ dự án, Business Baseline V1.1 và Constitution 1.0.0 đã phê chuẩn tại commit `5263352`.

## Clarifications

### Session 2026-12-13

- Q: **F01-C01** — Nhân viên và quản lý CSKH sẽ dùng định danh nào để đăng nhập F01? → A: Dùng tên đăng nhập nội bộ duy nhất. Hội viên tiếp tục dùng số điện thoại theo BD-03.

- Q: **F01-C02** — Phiên đăng nhập F01 nên hết hạn sau bao lâu không hoạt động và tối đa bao lâu kể từ lúc đăng nhập? → A: Cả sáu vai trò áp dụng 30 phút không hoạt động và tối đa 8 giờ tính từ lúc đăng nhập. Phiên hết hạn khi chạm một trong hai mốc. Hoạt động mới không kéo dài hạn tuyệt đối. Plan phân biệt thao tác người dùng với truy vấn định kỳ và yêu cầu nền.

- Q: **F01-C03** — Sau khi người dùng đổi mật khẩu thành công, hệ thống nên xử lý phiên hiện tại và các phiên khác của tài khoản như thế nào? → A: Thu hồi tất cả phiên của tài khoản, kể cả phiên thực hiện đổi mật khẩu. Người dùng phải đăng nhập lại bằng mật khẩu mới.

- Q: **F01-C04** — F01 cần được nghiệm thu trên môi trường phát triển local hay trên cả môi trường local và bản triển khai AUTH đầy đủ bằng Docker Compose? → A: Nghiệm thu trên cả hai môi trường với toàn bộ bộ tiêu chí Foundation đã trình, gồm kiểm tra restart dữ liệu/phiên, CSRF, gọi API sai quyền, bootstrap lặp, build và CI riêng, và trang đích tối thiểu.

- Q: **F01-C05** — F01 nên áp dụng chính sách nào để chấp nhận mật khẩu mới? → A: Mật khẩu mới dài 15–64 ký tự, chấp nhận khoảng trắng, không bắt buộc phối hợp chữ, số và ký hiệu. Từ chối mật khẩu phổ biến hoặc đã lộ. Không gửi mật khẩu nguyên văn tới dịch vụ bên ngoài để kiểm tra.

- Q: **F01-C06** — Cổng đăng nhập và quy tắc định danh được xác định thế nào? → A: Hai cổng dùng chung module AUTH. Cổng khách hàng dùng số di động Việt Nam dạng 0 hoặc +84, hai dạng tương đương ánh xạ cùng định danh. Cổng nội bộ dùng username duy nhất không phân biệt hoa thường. Backend kiểm tra phạm vi tài khoản từng cổng. Số đăng ký chưa được xác minh quyền sở hữu.
- Q: **F01-C07** — Sau đăng nhập, mỗi vai trò đến đâu? → A: CUSTOMER đến khu mua sắm, SUPPORT_STAFF đến khu chăm sóc khách hàng, SUPPORT_MANAGER đến khu quản lý, DELIVERY_STAFF đến khu giao hàng, CASHIER đến khu bán hàng tại quầy, INVENTORY_STAFF đến khu quản lý hàng hóa. Trang đích tối thiểu hiển thị danh tính, vai trò và thao tác AUTH. Backend kiểm tra quyền độc lập với điều hướng.
- Q: **F01-C08** — Khi nào hệ thống hạn chế thử đăng nhập? → A: Áp dụng ngưỡng 5 lần thất bại trong 15 phút và hạn chế 15 phút khi đạt ngưỡng. Kết hợp định danh chuẩn hóa và IP, cho phép thử lại khi hết thời gian hạn chế, đặt lại bộ đếm tương ứng khi đăng nhập thành công. Hạn chế không đổi trạng thái nghiệp vụ và lỗi không tiết lộ tài khoản.
- Q: **F01-C09** — Nhiều phiên và thay đổi trạng thái tài khoản được xử lý thế nào? → A: Cho phép nhiều phiên đồng thời. Đăng nhập mới giữ các phiên hợp lệ, đăng xuất chỉ kết thúc phiên hiện tại. Đổi mật khẩu thành công và khóa tài khoản thu hồi mọi phiên. Mở khóa không khôi phục phiên cũ. Phiên còn hiệu lực vượt qua backend restart. MVP không có Remember Me hoặc quản lý thiết bị.
- Q: **F01-C10** — Ai bootstrap quản lý đầu tiên và bộ demo gồm gì? → A: Người vận hành có quyền truy cập môi trường dùng CLI nội bộ với cấu hình bí mật an toàn. Chạy lại không thêm quản lý, không đặt lại mật khẩu hay ghi đè thông tin xác thực. Bộ demo có một tài khoản hoạt động cho mỗi vai trò, quản lý theo D01. Trạng thái khóa và ngoại lệ dùng fixture, seed chỉ chạy trong môi trường dev, test hoặc demo được cấu hình.

F01-C01–C10 là mã quyết định của feature, tách biệt với các mã quyết định C trong Business Baseline.

## User Scenarios & Testing *(mandatory)*

F01 thiết lập nền tảng có thể tái lập cho F02–F11 và bảo vệ các khu vực nội bộ bằng đăng nhập, đăng xuất, đổi mật khẩu và phân quyền theo sáu vai trò. Nghiệm thu chỉ dùng tài khoản và dữ liệu tổng hợp.

### User Story 1 - Đăng nhập và vào đúng khu vực (Priority: P1)

Người dùng có tài khoản hoạt động muốn đăng nhập, nhận biết mình đang dùng tài khoản nào và vào khu vực phù hợp với vai trò.

**Giá trị** — Tạo điểm vào an toàn cho cả sáu vai trò mà F02–F11 sẽ dùng chung.

**Kiểm tra độc lập** — Dùng một tài khoản demo hoạt động cho mỗi vai trò, một tài khoản không hoạt động và thông tin đăng nhập sai.

1. **Given** tài khoản hoạt động thuộc một trong sáu vai trò, **When** nhập đúng mật khẩu tại cổng dành cho tài khoản đó và dùng định danh tương ứng (số điện thoại của hội viên hoặc tên đăng nhập nội bộ của nhân viên/quản lý), **Then** hệ thống mở phiên và đưa người dùng tới điểm vào phù hợp. Trang đích hiển thị danh tính, vai trò và các thao tác AUTH. Kiểm tra đủ sáu điểm đến theo bảng vai trò dưới FR-AUTH-01. (AT-AUTH-01, F01-C07)
2. **Given** thông tin đăng nhập sai, định danh không tồn tại hoặc tài khoản không hoạt động, **When** yêu cầu đăng nhập, **Then** không có phiên hợp lệ và lỗi tiếng Việt không tiết lộ tình trạng hay sự tồn tại của tài khoản. (UC-AUTH-01, AT-AUTH-01)
3. **Given** người dùng chưa đăng nhập, **When** mở trực tiếp trang bảo vệ hoặc gọi API yêu cầu xác thực, **Then** truy cập bị từ chối, API không trả dữ liệu bảo vệ và giao diện đưa về đăng nhập. **Given** đã đăng nhập nhưng sai vai trò hoặc sai phạm vi bản ghi trong một kiểm thử quyền nền tảng, **When** gọi trực tiếp API bảo vệ, **Then** bị từ chối và không nhận dữ liệu bảo vệ. (BR-AUTH-01, NFR-03)
4. **Given** phiên còn hiệu lực và tài khoản vẫn hoạt động, **When** tải lại hoặc chuyển giữa các khu vực được phép, **Then** giữ đúng danh tính và quyền của phiên. Khi phiên đủ 30 phút không hoạt động, đủ 8 giờ từ lúc đăng nhập hoặc đã bị thu hồi, lần truy cập bảo vệ tiếp theo bị từ chối và giao diện đưa về đăng nhập. (BR-AUTH-01, UC-AUTH-02)

5. **Given** tài khoản hoạt động và mật khẩu đúng, **When** nhập thông tin tại cổng ngoài phạm vi tài khoản, **Then** backend từ chối, không cấp phiên và không xác nhận tài khoản tồn tại. (F01-C06)
6. **Given** cùng một hội viên có số di động Việt Nam, **When** đăng nhập bằng hai dạng hợp lệ 0 và +84, **Then** cả hai nhận diện cùng một tài khoản. Với username nội bộ, hai cách viết chỉ khác hoa/thường nhận diện cùng tài khoản và không thể dùng để cấp hai định danh riêng. (F01-C06)
7. **Given** không có hạn chế trước đó, **When** cùng định danh chuẩn hóa và IP có 5 lần thất bại trong 15 phút, **Then** lần thứ năm kích hoạt hạn chế 15 phút, các lần tiếp theo bị hạn chế kể cả với mật khẩu đúng. Khi hết hạn, có thể thử lại. Đăng nhập thành công đặt lại bộ đếm tương ứng và trạng thái nghiệp vụ không đổi. (F01-C08)

### User Story 2 - Kết thúc phiên làm việc (Priority: P1)

Người dùng muốn đăng xuất để kết thúc phiên đang sử dụng.

**Giá trị** — Người dùng có thể rời hệ thống an toàn, kể cả trên thiết bị dùng chung.

**Kiểm tra độc lập** — Dùng cùng một tài khoản demo trên hai trình duyệt hoặc thiết bị. Kiểm tra cả hai phiên, đăng xuất một phiên rồi thử lại tài nguyên bằng từng phiên.

1. **Given** phiên hiện tại hợp lệ, **When** đăng xuất, **Then** phiên đó kết thúc và lần sử dụng lại bị từ chối. Phiên hợp lệ khác của cùng tài khoản tiếp tục sử dụng được. (AT-AUTH-02, F01-C09)
2. **Given** phiên đã hết hạn, **When** thao tác đăng xuất, **Then** giao diện trở về đăng nhập và phiên vẫn không dùng được. (UC-AUTH-02)

3. **Given** tài khoản có một phiên còn hiệu lực, **When** đăng nhập thêm trên thiết bị hoặc trình duyệt khác, **Then** cả hai phiên có thể truy cập đồng thời theo quyền. (F01-C09)
4. **Given** tài khoản có nhiều phiên, **When** fixture chuyển tài khoản sang khóa rồi mở khóa, **Then** khi khóa mọi phiên mất hiệu lực và đăng nhập mới bị từ chối. Khi mở khóa, mọi phiên cũ vẫn bị từ chối và người dùng phải xác thực lại. (BR-AUTH-01, F01-C09, phần nền tảng của E2E-28)

### User Story 3 - Đổi mật khẩu của chính mình (Priority: P2)

Người dùng đã đăng nhập muốn đổi mật khẩu bằng cách xác nhận mật khẩu hiện tại.

**Giá trị** — Cho phép người dùng cập nhật thông tin xác thực theo baseline.

**Kiểm tra độc lập** — Dùng tài khoản demo đã xác thực, thử sai mật khẩu cũ, rồi đổi hợp lệ và kiểm tra hai mật khẩu từ lần đăng nhập mới.

1. **Given** phiên hợp lệ, **When** nhập đúng mật khẩu hiện tại và mật khẩu mới đáp ứng các điều kiện của FR-AUTH-03, **Then** mật khẩu mới đăng nhập được, mật khẩu cũ không còn hợp lệ và mọi phiên hiện có của tài khoản đều bị thu hồi. Lần truy cập tài nguyên bảo vệ bằng phiên cũ bị từ chối, kể cả trên thiết bị vừa đổi mật khẩu. (AT-AUTH-03, quyết định Clarify F01)
2. **Given** phiên hợp lệ, **When** nhập sai mật khẩu hiện tại hoặc mật khẩu mới không đáp ứng chính sách, **Then** thao tác bị từ chối và mật khẩu hiện có giữ nguyên. (UC-AUTH-03)
3. **Given** không có phiên hợp lệ, **When** yêu cầu đổi mật khẩu, **Then** bị từ chối và thông tin xác thực giữ nguyên. (BR-AUTH-01)

### User Story 4 - Khởi chạy và kiểm chứng môi trường nền tảng (Priority: P1)

Người phụ trách phát triển hoặc nghiệm thu muốn dựng môi trường demo từ hướng dẫn dự án và kiểm chứng luồng xác thực đầu cuối. Người thực hiện setup là tác nhân vận hành, nằm ngoài sáu vai trò tài khoản nghiệp vụ.

**Giá trị** — Các feature sau có cơ sở chung để chạy, kiểm thử và tích hợp.

**Kiểm tra độc lập** — Theo hướng dẫn trên một checkout sạch, kiểm chứng cả môi trường phát triển local với PostgreSQL trong Docker và bản triển khai AUTH đầy đủ bằng Docker Compose. Chỉ dùng dữ liệu tổng hợp.

1. **Given** checkout sạch và công cụ phù hợp, **When** thiết lập cấu hình, áp dụng migration, nạp dữ liệu demo và chạy hệ thống theo hướng dẫn, **Then** giao diện kết nối dịch vụ, dịch vụ dùng được dữ liệu đã chuẩn bị và mỗi tài khoản demo trong sáu vai trò đăng nhập đúng cổng và đến đúng trang đích. (FND-01–03, FND-07, F01-C10)
2. **Given** môi trường demo chưa có quản lý, **When** người vận hành có quyền chạy CLI bootstrap và chạy lại với thông tin xác thực đầu vào khác, **Then** vẫn chỉ có một quản lý CSKH, thông tin xác thực hiện tại vẫn dùng được và thông tin đầu vào lần chạy lại không đăng nhập được. (D01, FND-03)
3. **Given** phiên demo đang hợp lệ, **When** đánh giá lại qua lần khởi động lại dịch vụ mà phiên vẫn còn hạn và chưa bị thu hồi, **Then** danh tính và quyền theo phiên vẫn được nhận diện. **Given** thay đổi mã nguồn được đưa vào CI, **When** kiểm tra tự động chạy, **Then** có kết quả build, chất lượng mã nguồn và kiểm thử theo từng bước, đồng thời lỗi bắt buộc làm kiểm tra thất bại. (FND-04, FND-06)
4. **Given** dữ liệu demo đã tồn tại, **When** khởi động lại container PostgreSQL trong từng môi trường nghiệm thu, **Then** dữ liệu đã commit vẫn còn và dùng được cho AUTH. (FND-02)
5. **Given** phiên đã xác thực, **When** gửi trực tiếp thao tác ghi cần bảo vệ nhưng thiếu hoặc sai thông tin CSRF, **Then** API từ chối và dữ liệu giữ nguyên. Yêu cầu hợp lệ vẫn thực hiện được. (FND-05, NFR-02)

### Edge Cases

- Dữ liệu bắt buộc thiếu hoặc sai định dạng bị từ chối với lỗi tiếng Việt nhất quán. Lỗi ngoài dự kiến không lộ stack trace, thông tin xác thực hoặc dữ liệu bảo vệ.
- Kiểm tra mật khẩu mới tại 14, 15, 64 và 65 ký tự với mẫu ngoài danh sách chặn. Chấp nhận các mẫu 15 và 64 ký tự, kể cả cụm có khoảng trắng mà không đủ mọi loại ký tự. Từ chối mẫu trong danh sách chặn dù đủ độ dài và giữ nguyên mật khẩu hiện tại.
- Kiểm tra 4 và 5 lần thất bại trong cửa sổ 15 phút, ngay trước và đúng lúc hết 15 phút hạn chế, cùng ca đặt lại bộ đếm khi đăng nhập thành công. Kiểm tra không tự đổi sang trạng thái khóa nghiệp vụ và thông báo không xác nhận sự tồn tại của tài khoản.
- Kiểm tra ngay trước và đúng mốc 30 phút kể từ thao tác gần nhất trong phiên. Kiểm tra ngay trước và đúng mốc 8 giờ kể từ đăng nhập dù phiên vẫn có hoạt động. Kiểm tra yêu cầu nền định kỳ không được coi là thao tác người dùng để giữ phiên hoạt động. Thử lại phiên sau khi đăng xuất hoặc thu hồi. Một phiên bị vô hiệu không thể dùng lại để tra cứu danh tính hiện tại hoặc truy cập tài nguyên bảo vệ.
- Dùng fixture hoặc kiểm thử tích hợp để khóa rồi mở khóa tài khoản có nhiều phiên. Kiểm tra mọi phiên cũ không hoạt động trở lại sau mở khóa. Màn hình, quyền và thao tác khóa/mở thuộc F02.
- Truy cập thẳng tài nguyên bằng sai vai trò hoặc sai phạm vi dù giao diện đã ẩn điều hướng. Các ca âm dùng điểm kiểm chứng của F01, không mở màn hình hay dữ liệu nghiệp vụ của feature sau.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-AUTH-01 — Đăng nhập.** Hệ thống phải xác thực định danh và mật khẩu của tài khoản hoạt động, mở phiên gắn với danh tính và vai trò, từ chối xác thực không hợp lệ và điều hướng đến điểm vào hợp lệ. Hội viên dùng số điện thoại theo BD-03. Nhân viên thuộc bốn nhóm và quản lý CSKH dùng tên đăng nhập nội bộ duy nhất giữa các tài khoản nội bộ. Cổng khách hàng nhận số di động Việt Nam hợp lệ dạng nội địa bắt đầu bằng 0 hoặc quốc tế bắt đầu bằng +84 và chuẩn hóa hai dạng tương đương thành cùng định danh. Cổng nội bộ nhận username, không phân biệt hoa thường cả khi đăng nhập và khi kiểm tra tính duy nhất. Hai cổng dùng chung module AUTH và backend kiểm tra loại tài khoản được phép vào từng cổng. Áp dụng 5 lần thất bại trong 15 phút, hạn chế 15 phút, cho thử lại sau hạn và đặt lại bộ đếm tương ứng khi đăng nhập thành công. Kết hợp định danh chuẩn hóa và IP. Hạn chế xác thực tách biệt với khóa nghiệp vụ và lỗi không tiết lộ tài khoản. Đăng nhập thêm giữ các phiên hợp lệ khác. (F01-C01, C06–C09)
- **FR-AUTH-02 — Đăng xuất.** Hệ thống phải kết thúc phiên hiện tại để phiên đó không truy cập lại được. Khi phiên đã hết hạn, đưa người dùng về đăng nhập. Các phiên hợp lệ khác giữ hiệu lực. (F01-C09)
- **FR-AUTH-03 — Đổi mật khẩu.** Người dùng đã xác thực phải đổi được mật khẩu của mình sau khi xác minh đúng mật khẩu cũ và kiểm tra mật khẩu mới: từ 15 đến 64 ký tự, chấp nhận khoảng trắng, không bắt buộc phối hợp chữ, số và ký hiệu, và không nằm trong danh sách mật khẩu phổ biến hoặc đã lộ. Không gửi mật khẩu nguyên văn tới dịch vụ bên ngoài để kiểm tra. Khi đổi thành công, thu hồi toàn bộ phiên của tài khoản và yêu cầu đăng nhập lại bằng mật khẩu mới. Yêu cầu thất bại giữ nguyên mật khẩu và không kích hoạt thu hồi theo quy tắc đổi mật khẩu.

Điểm đến sau đăng nhập theo F01-C07. API thực thi quyền độc lập với điều hướng.

| Vai trò | Trang đích F01 |
| --- | --- |
| CUSTOMER | Khu vực mua sắm |
| SUPPORT_STAFF | Khu vực chăm sóc khách hàng |
| SUPPORT_MANAGER | Khu vực quản lý |
| DELIVERY_STAFF | Khu vực giao hàng |
| CASHIER | Khu vực bán hàng tại quầy |
| INVENTORY_STAFF | Khu vực quản lý hàng hóa |

### Kết quả Foundation

FND là mã truy vết cục bộ của F01, dùng cho tiêu chí kỹ thuật của feature.

| Mã | Kết quả phải đạt | Cách kiểm chứng |
| --- | --- | --- |
| FND-01 | Frontend SPA và backend API cùng repository có thể chạy trong môi trường phát triển. Giao diện gọi được dịch vụ, dịch vụ truy cập được dữ liệu. Hai cổng dùng chung AUTH và có trang đích tối thiểu cho sáu vai trò. | Chạy sáu luồng đăng nhập demo từ frontend qua backend có kết nối dữ liệu. |
| FND-02 | Tái lập môi trường frontend/backend local với PostgreSQL trong Docker và môi trường AUTH đầy đủ bằng Docker Compose theo kiến trúc đã duyệt. Cấu hình mẫu chỉ chứa giá trị mẫu và chỉ dẫn cung cấp bí mật. | Từ checkout sạch, chạy cả môi trường local với PostgreSQL trong Docker và bản triển khai AUTH đầy đủ qua Docker Compose. Xác nhận dữ liệu tồn tại sau khi khởi động lại container PostgreSQL. |
| FND-03 | Có thể áp dụng migration và nạp dữ liệu tổng hợp qua quy trình có kiểm soát. Người vận hành được cấp quyền truy cập môi trường bootstrap quản lý đầu tiên qua CLI nội bộ bằng cấu hình an toàn, không có REST API công khai. Seed demo theo cấu hình dev, test hoặc demo có một tài khoản hoạt động cho mỗi vai trò. Quản lý demo tuân thủ D01, trạng thái khóa/ngoại lệ dùng fixture. | Chạy lần đầu và chạy lặp với dữ liệu đầu vào khác, xác nhận chỉ một quản lý và mật khẩu hiện có giữ nguyên. Đăng nhập đủ sáu tài khoản demo. Kiểm tra bí mật bootstrap không có trong repository hay log. |
| FND-04 | Có phiên server lưu bền, nhận diện danh tính hiện tại, kiểm tra phiên và trạng thái tài khoản, phân quyền theo vai trò và phạm vi bản ghi. Phiên của cả sáu vai trò hết hạn sau 30 phút không hoạt động hoặc sau tối đa 8 giờ kể từ lúc đăng nhập, tùy mốc nào đến trước. Hoạt động mới không kéo dài hạn tuyệt đối. Cho phép nhiều phiên. Khóa và đổi mật khẩu thành công thu hồi tất cả, mở khóa không phục hồi phiên cũ, đăng xuất chỉ kết thúc phiên hiện tại. | Kiểm thử phiên còn hiệu lực qua khởi động lại backend trên cả hai môi trường, cùng ca hết hạn và thu hồi. Kiểm chứng hai phiên đồng thời và từng loại thu hồi. Gọi API trực tiếp khi chưa xác thực, sai vai trò hoặc sai bản ghi. |
| FND-05 | Có nền tảng kiểm tra dữ liệu đầu vào, bảo vệ CSRF cho thao tác ghi và phản hồi lỗi API nhất quán. | Gửi dữ liệu thiếu/sai và dùng fixture lỗi để kiểm chứng lỗi tiếng Việt và không lộ thông tin nội bộ. Gọi trực tiếp thao tác ghi với CSRF thiếu/sai, xác nhận từ chối và dữ liệu giữ nguyên. Kiểm tra thêm ca hợp lệ. |
| FND-06 | Có thể chạy bộ kiểm thử frontend, backend và E2E. CI thực hiện build, kiểm tra chất lượng mã nguồn và chạy các ca kiểm thử đã quy định. | Lưu kết quả build frontend/backend riêng. Ghi kết quả CI theo bước build, chất lượng mã và test. Chạy từng tầng test và kiểm chứng bước bắt buộc lỗi làm CI thất bại. |
| FND-07 | Có hướng dẫn chuẩn bị công cụ, thiết lập cấu hình, khởi tạo dữ liệu bằng CLI/seed đúng môi trường, chạy cả hai môi trường và kiểm thử. | Dùng hướng dẫn như tài liệu duy nhất của dự án trong lần dựng lại môi trường. |

Kiến trúc và stack đã được duyệt là ràng buộc đầu vào cho các kết quả trên. Plan cụ thể hóa bố cục thư mục, lược đồ dữ liệu, hợp đồng API, phiên bản vá, chính sách kỹ thuật và cấu hình triển khai. [Kiến trúc](../../docs/architecture-decisions.md) · [Stack](../../docs/technology-stack-proposal.md) · [Constitution](../../.specify/memory/constitution.md)

### Yêu cầu phi chức năng liên quan

- **NFR-02** — Xác thực an toàn. Kiểm chứng mật khẩu lưu dưới dạng băm theo kiến trúc đã duyệt, giới hạn thử đăng nhập theo F01-C08, CSRF, thu hồi theo F01-C03/C09 và log không chứa bí mật. Kiểm chứng không gửi mật khẩu nguyên văn ra dịch vụ bên ngoài.
- **NFR-03** — Phân quyền. Kiểm tra âm cho từng UC theo tiền điều kiện và dùng tài nguyên kiểm chứng nền tảng cho sai vai trò hoặc sai bản ghi. Cả sáu vai trò đều được quyền thực hiện AUTH đối với phiên và tài khoản của chính mình.
- **NFR-06, NFR-11** — Giao diện AUTH tiếng Việt, dùng được ở 360, 768 và 1280 px, các thao tác chính dùng được bằng bàn phím. Kiểm tra Chrome, Edge và màn hình di động.
- **NFR-07, NFR-09** — Truy vết hành động xác thực quan trọng với thời điểm, chủ thể khi xác định được, đối tượng và hành động. Chỉ dùng dữ liệu tổng hợp, bảo vệ thông tin cá nhân và bí mật.
- **NFR-10, NFR-12** — Giữ tài liệu và test đồng bộ, báo lỗi rõ bằng tiếng Việt và không lộ stack trace. Các mục NFR về tra cứu và báo cáo nghiệp vụ, tồn/điểm/lượt và phục hồi toàn hệ thống được kiểm chứng ở feature liên quan. [Nguồn NFR](../../docs/06-non-functional-requirements.md)

### Key Entities *(include if feature involves data)*

- **Tài khoản** — Đại diện danh tính dùng để xác thực, có số điện thoại chuẩn hóa cho hội viên hoặc username nội bộ duy nhất không phân biệt hoa thường, thông tin xác thực được bảo vệ, trạng thái hoạt động và một vai trò.
- **Vai trò** — Một trong CUSTOMER, SUPPORT_STAFF, SUPPORT_MANAGER, DELIVERY_STAFF, CASHIER và INVENTORY_STAFF. PUBLIC là truy cập chưa xác thực và SYSTEM là xử lý nội bộ.
- **Phiên** — Quyền truy cập của một tài khoản sau khi đăng nhập. Một tài khoản có thể có nhiều phiên. Mỗi phiên được đối chiếu với mốc đăng nhập, hoạt động gần nhất, đăng xuất và thu hồi.
- **Trạng thái hạn chế đăng nhập** — Theo dõi lần thử theo chính sách kết hợp định danh chuẩn hóa và IP, với thời điểm hết hạn hạn chế. Độc lập với trạng thái nghiệp vụ của tài khoản.
- **Bản ghi truy vết xác thực** — Ghi nhận hành động quan trọng, thời điểm và chủ thể hoặc đối tượng khi xác định được, loại trừ bí mật.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-01** — Cả sáu tài khoản demo hoạt động đăng nhập đúng cổng, nhận diện đúng danh tính và tới đúng điểm vào. Ca sai cổng, thông tin sai hoặc tài khoản không hoạt động bị từ chối. Hai dạng điện thoại tương đương và các biến thể hoa/thường của username nhận diện cùng tài khoản theo F01-C06. Đạt các ca ngưỡng, hạn chế, thử lại và đặt lại bộ đếm theo F01-C08.
- **SC-02** — Tất cả ca âm đã định về truy cập chưa xác thực, hết hạn, thu hồi, đăng xuất, sai vai trò và sai bản ghi bị từ chối. Ca còn hiệu lực vẫn giữ đúng danh tính. Cả hai mốc 30 phút không hoạt động và 8 giờ kể từ đăng nhập đều được kiểm chứng ngay trước và đúng mốc. Hai phiên hợp lệ cùng hoạt động, đăng xuất chỉ kết thúc phiên hiện tại, khóa thu hồi toàn bộ và mở khóa không khôi phục phiên cũ.
- **SC-03** — Cả ba AT-AUTH đạt. Ca đổi mật khẩu hợp lệ từ chối mật khẩu cũ và mọi phiên đã cấp trước khi đổi, kể cả phiên vừa đổi. Mật khẩu mới đăng nhập được. Ca xác minh thất bại giữ nguyên mật khẩu đang dùng. Bộ ca chính sách mật khẩu kiểm chứng đủ bốn mốc 14/15/64/65 ký tự, cụm có khoảng trắng và mật khẩu thuộc danh sách chặn.
- **SC-04** — Dựng và xác minh cả local với PostgreSQL trong Docker và triển khai AUTH đầy đủ bằng Docker Compose. Ở mỗi môi trường, đăng nhập đầu cuối, kiểm tra dữ liệu đã commit sau restart PostgreSQL và phiên còn hợp lệ sau restart backend. Bootstrap CLI lặp giữ nguyên đúng một quản lý và thông tin xác thực hiện tại, kể cả khi thông tin đầu vào lần lặp thay đổi.
- **SC-05** — Các chức năng AUTH chính dùng được ở cả ba chiều rộng của NFR-06 và bằng bàn phím. Toàn bộ ca API đã định về dữ liệu sai và lỗi ngoài dự kiến trả lỗi phù hợp và không lộ chi tiết nội bộ.

- **SC-06** — Có kết quả build riêng cho frontend và backend và kết quả CI theo từng bước bắt buộc. Tất cả ca ghi thiếu/sai CSRF và gọi API trực tiếp sai quyền trong bộ nghiệm thu đều bị từ chối, không làm thay đổi dữ liệu. Kiểm chứng ca hợp lệ thành công.

## Assumptions

- Chưa có feature phụ thuộc trước F01. Constitution 1.0.0, Baseline V1.1 và kiến trúc đã duyệt là đầu vào. F02–F11 dùng lại nền tảng; số liệu và hành vi của từng phân hệ sẽ có tiêu chí riêng.
- BD-03 và Q04 đã xác định số điện thoại là định danh hội viên và không được đổi. Số điện thoại không được coi là đã xác minh. D01 xác lập quản lý đầu tiên và một vai trò mỗi tài khoản. Các chính sách xác thực cụ thể của feature được ghi tại F01-C01–C10.
- Dữ liệu demo do người vận hành chuẩn bị ở môi trường dev, test hoặc demo được cấu hình rõ. Bộ bàn giao có một tài khoản hoạt động đại diện mỗi vai trò và dùng quy tắc bootstrap cho quản lý. Fixture trạng thái khóa và ngoại lệ phục vụ kiểm thử. Chỉ dùng dữ liệu tổng hợp và không commit bí mật bootstrap.

## Ngoài phạm vi

Đăng ký, hồ sơ/địa chỉ hội viên, quản lý nhân viên và giao diện hoặc thao tác quản lý khóa/mở tài khoản thuộc F02. F01 chỉ kiểm tra trạng thái và thực thi hiệu lực phiên theo BR-AUTH-01 khi trạng thái đã thay đổi. Danh mục, sản phẩm, tồn kho, ưu đãi, giỏ, đơn, thanh toán, điểm, giao hàng, POS, ticket, đánh giá và báo cáo thuộc roadmap sau. OTP, quên mật khẩu, đăng nhập xã hội, xác minh quyền sở hữu số điện thoại, Remember Me và giao diện quản lý thiết bị nằm ngoài phạm vi. Trang đích chỉ có danh tính, vai trò và thao tác AUTH đã triển khai. Dashboard, số liệu giả và nút cho chức năng F02–F11 nằm ngoài phạm vi. D07 và D11 để Clarify ở F02 và F07.

## Câu hỏi dành cho Clarify

Hai lượt đã chốt hành vi và tiêu chí nghiệm thu F01. Các chi tiết sau thuộc Plan trong phạm vi F01-C01–C10.

- Định danh, quyền và giao tiếp: schema/ERD, bảng tài khoản, phiên, audit và lần thử, quy tắc chuẩn hóa và ràng buộc duy nhất, route, API/OpenAPI, DTO và validation.
- Phiên và mật khẩu: session store, cookie, CSRF, Argon2id, danh sách mật khẩu chặn. Phân biệt hoạt động của người dùng với truy vấn định kỳ hoặc yêu cầu nền để giữ đúng mốc không hoạt động. Xác định giao dịch, xử lý cạnh tranh và các biên thu hồi phiên.
- Giới hạn đăng nhập: cách tính cửa sổ, phạm vi bộ đếm theo định danh và IP, cách xử lý đạt ngưỡng, điều kiện reset, IP thay đổi hoặc dùng chung, lần thử đồng thời, lưu trạng thái và nhận diện IP an toàn qua reverse proxy. Ngưỡng và thời hạn theo F01-C08.
- Foundation: triển khai CLI/seed, cấu trúc frontend/backend, UML thiết kế, Dockerfile, Compose, Nginx, CI, phiên bản dependency và chiến lược kiểm thử đã nêu. Thiết kế phải phù hợp các tiêu chí SC-01–06.

## Truy vết và mô hình phân tích

| FR | BR | UC | AT | NFR và E2E áp dụng | Clarify F01 |
| --- | --- | --- | --- | --- | --- |
| FR-AUTH-01 | BR-AUTH-01 | UC-AUTH-01 | AT-AUTH-01 | NFR-02/03/06/07/09/11/12. Phần nền tảng từ chối phiên bị khóa hỗ trợ E2E-28. | F01-C01/C02/C06/C07/C08/C09 |
| FR-AUTH-02 | BR-AUTH-01 | UC-AUTH-02 | AT-AUTH-02 | NFR-02/03/06/07/09/11/12. AT kiểm tra phiên cũ, bao gồm ca hết hạn ở UC. | F01-C02/C09 |
| FR-AUTH-03 | BR-AUTH-01 | UC-AUTH-03 | AT-AUTH-03 | NFR-02/03/06/07/09/11/12. E2E-34 kiểm tra mật khẩu cũ và phạm vi OTP/quên mật khẩu. | F01-C03/C05/C09 |
| FND-01–07 | D01 ở FND-03, BR-AUTH-01 ở FND-04/05 | Hỗ trợ UC-AUTH-01–03 | SC-04 và tiêu chí từng FND | NFR-10, NFR-02/03/07/09 khi liên quan. E2E-18 thuộc F02, F01 chỉ kiểm chứng bootstrap quản lý và vai trò demo. | F01-C04/C06/C07/C08/C09/C10 |

E2E-28 đầy đủ thuộc F02 vì cần quản lý khóa hội viên và kiểm tra giữ lịch sử, hoàn tiền. F01 kiểm chứng từ chối xác thực và thu hồi phiên bằng trạng thái có sẵn. E2E-18 đầy đủ thuộc F02 vì cần luồng tạo tài khoản nhân viên. [UC và AT](../../docs/08-use-case-specifications.md) · [Quy tắc](../../docs/04-business-rules.md) · [Phân quyền](../../docs/11-permission-matrix.md) · [Truy vết yêu cầu](../../docs/14-requirements-traceability.md) · [E2E](../../docs/16-review-and-acceptance.md)

Cả ba UC-AUTH dùng cùng nhóm mô hình phân tích theo [truy vết UML](../../docs/uml/traceability.md).

- Use Case định danh [Markdown](../../docs/uml/use-case/identity.md) · [PlantUML](../../docs/uml/use-case/identity.puml)
- Use Case tổng quan [Markdown](../../docs/uml/use-case/system-overview.md) · [PlantUML](../../docs/uml/use-case/system-overview.puml)
- Miền định danh [Markdown](../../docs/uml/domain/identity.md) · [PlantUML](../../docs/uml/domain/identity.puml)
- Miền tổng quan [Markdown](../../docs/uml/domain/overview.md) · [PlantUML](../../docs/uml/domain/overview.puml)
