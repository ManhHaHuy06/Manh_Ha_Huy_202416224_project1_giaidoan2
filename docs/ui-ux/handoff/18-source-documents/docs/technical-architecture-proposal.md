# Kiến trúc kỹ thuật đã xác nhận

Chủ dự án xác nhận định hướng Full-stack TypeScript tại Giai đoạn 0.1. Tài liệu mô tả cách áp dụng cho một siêu thị và sáu vai trò. [Quyết định kiến trúc](architecture-decisions.md) · [Phạm vi](01-vision-and-scope.md) · [Quy tắc](04-business-rules.md)

## Kiến trúc tổng thể

- **Trình duyệt** chạy một SPA React/Vite với Ant Design, layout và route theo công việc của sáu vai trò. React Router quản lý điều hướng. TanStack Query quản lý dữ liệu server và làm mới sau thao tác ghi. Axios gọi REST qua đường dẫn tương đối. Sau khi đăng xuất hoặc đổi tài khoản, xóa dữ liệu query của phiên trước.
- **API NestJS** kiểm tra session, vai trò, quyền bản ghi và DTO qua ValidationPipe. Controllers tiếp nhận HTTP, Services điều phối nghiệp vụ, Repositories/TypeORM quản lý truy cập dữ liệu. Swagger/OpenAPI mô tả hợp đồng tại biên HTTP. UI hiển thị kết quả tính tiền và quyết định nghiệp vụ từ server.
- **PostgreSQL 17** là nguồn dữ liệu giao dịch dùng chung. **Worker Node.js** chạy tiến trình riêng từ cùng backend codebase và dùng lại dịch vụ nghiệp vụ, lưu trạng thái bền trong PostgreSQL. Báo cáo đọc dữ liệu giao dịch bằng truy vấn tổng hợp và chỉ mục theo kết quả đo.
- **Đường truy cập cùng origin**. Vite proxy chuyển `/api` tới NestJS watch ở dev. Nginx phục vụ static SPA và proxy `/api` tới backend trong Docker khi triển khai. Nginx trả trang SPA cho đường dẫn giao diện, giữ nguyên phản hồi của API. Worker và DB nằm trong Docker Network nội bộ. [Môi trường và thư viện](technology-stack-proposal.md)

## Ranh giới mô-đun

| Mô-đun | Sở hữu hoặc điều phối |
|---|---|
| AUTH, MEM, STF | Tài khoản, hồ sơ, địa chỉ, một vai trò, phiên, trạng thái hoạt động, kiểm tra công việc trước khóa. Bootstrap quản lý đầu tiên ngoài luồng đăng ký công khai. |
| INV, PRD | Danh mục, sản phẩm, giá, tồn, biến động và hàng giữ. Tra cứu công khai chỉ trả trường danh mục. |
| PRO, LOY | Điều kiện và lượt ưu đãi theo hội viên, sổ và lượng điểm giữ. Cung cấp thao tác giữ, nhả, quyết toán cho dịch vụ bán hàng. |
| CART, ORD, POS | Giỏ, đơn, bản nháp POS, công thức tiền, snapshot và các giao dịch điều phối tạo/hủy/hoàn thành. Dùng chung tính tiền và bất biến giữ với hai kênh. |
| PAY, DLV | Lần thử thanh toán, khoản thu, nghĩa vụ hoàn, lần giao và lịch sử nhận/trả. Gọi điều phối đơn khi trạng thái giao hoặc thanh toán ảnh hưởng tài nguyên. |
| SUP, REV, RPT | Ticket, hội thoại, phân công, đánh giá theo đối tượng và truy vấn chỉ số. Báo cáo chỉ đọc, dùng định nghĩa sự kiện/kỳ của tài liệu 13. |

Mô-đun sở hữu quy tắc ghi dữ liệu của mình. Dịch vụ điều phối mở giao dịch ngoài và gọi các thao tác công khai của từng mô-đun trên cùng transactional EntityManager hoặc QueryRunner. Repository và truy vấn bên trong giao dịch lấy từ manager đó, kể cả khi gọi qua mô-đun khác. Controllers gọi dịch vụ qua biên ứng dụng và chuyển kết quả thành DTO phản hồi. Biên mô-đun, tên bảng và khóa cụ thể sẽ được xác định trong Plan từ [mô hình miền](09-domain-model.md) và [truy vết UML](uml/traceability.md).

## Giao dịch và cạnh tranh

Đề xuất PostgreSQL READ COMMITTED, khóa hàng có chủ đích và cập nhật có điều kiện. Phương án SERIALIZABLE giảm một số lỗi đọc cạnh tranh nhưng đòi xử lý retry ở mọi giao dịch liên quan. Dùng mức mặc định với hàng khóa ổn định cho khóa định danh, tồn từng SKU, ví và hạn mức hội viên. Xác định thứ tự khóa chung trong Plan, sắp SKU theo ID và kiểm tra lại điều kiện sau khi có khóa. Với khóa chưa có bản ghi, dùng khóa duy nhất và tạo hàng an toàn hoặc khóa bản ghi cha. Ràng buộc DB bảo vệ giá trị không âm, khóa duy nhất và quan hệ tham chiếu. Retry giới hạn toàn giao dịch khi deadlock hoặc lỗi serialization, giữ nguyên mã yêu cầu. [Giao dịch TypeORM](https://typeorm.io/docs/advanced-topics/transactions/) · [Khóa PostgreSQL](https://www.postgresql.org/docs/17/explicit-locking.html)

| Tác vụ | Biên giao dịch đề xuất |
|---|---|
| Tạo đơn online hoặc bắt đầu thanh toán POS | Khóa bản ghi liên quan, đọc lại phiên bản giá và trạng thái, tính VNĐ nguyên bằng server, giữ đủ ba loại tài nguyên và lưu snapshot trong một commit. Nếu một kiểm tra thất bại, rollback toàn bộ. Giỏ không giữ. |
| Hủy, hết hạn, nhận đơn, kết quả thanh toán | Tuần tự hóa theo đơn, so trạng thái/cột người phụ trách sau khi khóa. Dùng thời điểm xác nhận server với hạn nghiêm ngặt < 15 phút kể từ tạo đơn trả trước. Hủy/hết hạn nhả một lần và tạo nghĩa vụ hoàn trong cùng commit khi đã biết có khoản thu. Nhận đơn thắng một lần qua cập nhật có điều kiện. |
| Bắt đầu giao, trả, hoàn thành, báo lỗi | Kiểm tra chủ thể và lần giao. Hoàn thành gộp kết quả giao, xác nhận đủ COD khi áp dụng, xuất bán, chuyển lượt, ghi EARN/SPEND và đóng các giữ. Lỗi đầu giữ nguyên, lỗi cuối tạo nghĩa vụ hoàn khi có thu. D05 cần xác nhận điều kiện hàng đã về. |
| POS | Khóa bản nháp và lần xử lý. Khi xác định thành công, quyết toán một lần và ghi hóa đơn. Khi chưa rõ kết quả, giữ trạng thái chờ đối soát. Cổng D11 quyết định thời hạn và điều kiện nhả. |
| Phân công ticket | Với quy mô một siêu thị, dùng một hàng khóa cho điều phối ticket. Trong cùng giao dịch chọn hàng chờ FIFO và xếp nhân viên theo tải hiện tại, mốc phân công và mã. Các thao tác đổi khả dụng, chuyển giao, đóng và thay đổi điều kiện nhận dùng chung biên tuần tự hóa hoặc quy tắc đồng bộ tương đương. Cập nhật phân công và lịch sử cùng commit. |

## Chống xử lý lặp và tác vụ nền

Dùng mã yêu cầu duy nhất theo chủ thể/thao tác cho thao tác có thể gửi lại, liên kết với đầu vào và kết quả. Lặp cùng dữ liệu trả lại kết quả đã ghi. Cùng mã với dữ liệu khác bị từ chối. Dùng định danh nghiệp vụ riêng cho lần thanh toán, sự kiện mô phỏng, khoản thu, nghĩa vụ hoàn theo khoản thu và hiệu ứng sổ theo đơn/loại. Một đơn chấp nhận tối đa một khoản thu hợp lệ. Khoản thu ngoại lệ sinh nghĩa vụ hoàn riêng, đơn cuối không mở lại. Sổ điểm và tồn, lượt ưu đãi có ràng buộc chống ghi trùng và chuyển HELD đúng một lần.

Lưu trạng thái tác vụ bền trong PostgreSQL tại cùng commit với thay đổi nghiệp vụ. Một tiến trình cùng codebase quét đơn đến hạn, nghĩa vụ hoàn và việc cần thử lại. Lấy việc trong giao dịch ngắn, xử lý mô phỏng ngoài khóa đơn rồi ghi kết quả trên biên giao dịch nghiệp vụ. Cho phép nối tiếp sau khi tiến trình dừng bằng mốc nhận việc hết hạn và cùng định danh nghiệp vụ. Nếu kết quả chưa rõ, đối soát trước khi thử lại hoặc nhả giữ. Với MVP, ưu tiên bản ghi nghĩa vụ/lần thử và truy vấn đến hạn. Hàng đợi riêng chỉ có căn cứ khi đo cho thấy cần mở rộng.

## Xác thực, quyền và bảo vệ dữ liệu

Đề xuất NestJS Express với express-session và store PostgreSQL, ví dụ connect-pg-simple. Cookie chỉ mang mã phiên, dùng HttpOnly, SameSite=Lax và Secure trên HTTPS. Proxy chỉ được tin cậy theo hop đã kiểm soát. Regenerate mã phiên khi đăng nhập, hủy phiên khi đăng xuất, xác thực trạng thái tài khoản ở mỗi yêu cầu. Khi khóa, tăng phiên bản xác thực hoặc vô hiệu hóa phiên theo tài khoản trong cùng giao dịch khóa. Kiểm tra lại trạng thái chủ thể tại biên ghi khi thao tác cạnh tranh với khóa. Các tác vụ nội bộ tiếp tục xử lý nghĩa vụ cũ theo D09. [Phiên NestJS](https://docs.nestjs.com/techniques/session)

Ưu tiên không bật CORS vì cùng origin. Nếu tách origin trong môi trường được duyệt, allowlist origin cụ thể và chỉ bật credentials cho origin đó. Với thao tác ghi, kể cả đăng nhập, đề xuất CSRF token gắn phiên gửi qua header và đối chiếu Origin theo cấu hình; SameSite là lớp bổ sung. Hash mật khẩu với Argon2id. Giới hạn thử đăng nhập theo định danh chuẩn hóa và IP với bộ đếm bền vững, phản hồi chung tránh lộ tài khoản. Dùng DTO allowlist, kiểm tra quyền mặc định từ chối và lọc trường phản hồi. Audit chủ thể, đối tượng, thời điểm, loại thao tác và lý do, bỏ cookie, token và bí mật khỏi log. [OWASP CSRF](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html) · [OWASP lưu mật khẩu](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)

## Kiến trúc kiểm thử và tích hợp

- Jest unit cho công thức tiền/điểm, chuyển trạng thái, ranh giới thời gian và phân loại lỗi. Ví dụ 49.999/50.000 VNĐ và đúng hạn 15 phút, đúng mốc +30 ngày.
- Jest và Supertest cho API integration. Chạy migration và integration giao dịch trên PostgreSQL cùng major với demo, mỗi bên cạnh tranh dùng kết nối và giao dịch riêng. Đồng bộ thời điểm bắt đầu và kiểm tra dữ liệu bền sau cả hai commit. Bao phủ tồn, điểm, lượt, nhận/hủy đơn, callback lặp hoặc muộn, worker dừng giữa chừng, phân công đồng thời và khóa phiên.
- Kiểm thử HTTP cho danh sách/chi tiết/thao tác, sai vai trò, sai chủ hoặc người phụ trách cũ, trường riêng tư và lỗi tiếng Việt. Vitest và React Testing Library kiểm tra hành vi UI. Playwright chạy các luồng tích hợp với dữ liệu seed riêng theo docs/16.
- Gắn mỗi ca test vào FR/BR/UC/AT và E2E thích hợp, kèm đường dẫn UML. Đối chiếu UI và sổ dữ liệu. Nghiệm thu thêm Chrome/Edge, các chiều rộng 360/768/1280, bàn phím, sao lưu/phục hồi, p95 theo môi trường đã duyệt. [NFR](06-non-functional-requirements.md) · [Nghiệm thu](16-review-and-acceptance.md)

Mỗi nhánh tích hợp chạy hồi quy của các feature phụ thuộc. Feature 05 hình thành hợp đồng giữ/quyết toán, 06 và 07 dùng chung các dịch vụ bán hàng. Feature 08 dùng hồ sơ và đơn tùy chọn, 09 dựa trên điểm kết thúc hợp lệ, 10 đọc sự kiện đã tích hợp. Feature 11 chạy trọn 34 kịch bản và diễn tập triển khai demo. [Roadmap](15-feature-roadmap.md)
