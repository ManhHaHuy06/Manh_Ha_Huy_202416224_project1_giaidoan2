# Supermarket CRM Constitution

## Core Principles

**MUST** là bắt buộc. **SHOULD** là mặc định khuyến nghị. Khi chọn cách khác với một SHOULD,
ghi lý do và cách kiểm chứng trong Plan. Chi tiết được giao cho Plan có thể thay đổi trong phạm vi
đã duyệt và phải đáp ứng các MUST.

### I. Tuân thủ Business Baseline

- **MUST** lấy Business Baseline V1.1 làm nguồn yêu cầu chính thức cho một siêu thị và sáu vai trò.
  Khi có mâu thuẫn, áp dụng quyết định C mới nhất trước Q và BD. Giữ chính sách A04 đã xác nhận
  và phân biệt Dxx với quyết định của chủ dự án.
- **MUST** trình chủ dự án quyết định khi cần thêm, bỏ hoặc đổi nghiệp vụ. Ghi quyết định trong
  Clarify và đồng bộ hồ sơ, UML, đặc tả và kiểm thử sau khi được duyệt.
  D07 về khóa khẩn cấp nhân viên và D11 về timeout/đối soát POS phải được làm rõ trước khi
  Implement phần liên quan của feature 02 và 07.
- **Lý do.** Phạm vi và tiêu chí nghiệm thu cần dựa trên cùng một quyết định nghiệp vụ.

### II. Kiến trúc mô-đun

- **MUST** duy trì Modular Monolith với mô-đun theo trách nhiệm nghiệp vụ. Controller tiếp nhận
  yêu cầu, service điều phối nghiệp vụ, repository hoặc ORM truy cập dữ liệu.
- **MUST** dùng giao diện công khai của mô-đun sở hữu nghiệp vụ khi gọi xuyên mô-đun.
  Thiết kế phải tránh phụ thuộc vòng và tập trung đặt quy tắc nghiệp vụ tại service hoặc lớp miền.
- **Lý do.** Ranh giới rõ giúp thay đổi và kiểm thử từng nghiệp vụ trong khi vẫn dùng chung giao dịch.

### III. Tách frontend và backend

- **MUST** dùng SPA cho hiển thị, điều hướng và tương tác. Backend xác định giá, phí, tổng tiền,
  điểm, khuyến mãi, tồn khả dụng, trạng thái và quyền. Server kiểm tra lại dữ liệu client trước
  thao tác ghi, kể cả khi UI đã kiểm tra hoặc tính tạm.
- **MUST** định nghĩa hợp đồng REST/OpenAPI, DTO được kiểm tra và lỗi nhất quán. UI phải hỗ trợ
  tiếng Việt, responsive và hiển thị lỗi phù hợp NFR. Điều hướng theo vai trò phục vụ trải nghiệm.
- **Lý do.** Online và POS phải áp dụng cùng quy tắc ở nơi có dữ liệu và quyền thực tế.

### IV. Toàn vẹn dữ liệu giao dịch

- **MUST** giữ, nhả và quyết toán hàng, điểm, lượt ưu đãi cùng trạng thái liên quan một cách
  nguyên tử khi baseline yêu cầu. Mọi thao tác trong transaction phải dùng đúng transactional
  EntityManager hoặc QueryRunner. Giữ thứ tự khóa nhất quán, kiểm tra lại điều kiện sau khóa
  và dùng row-level lock, cập nhật có điều kiện hoặc ràng buộc DB theo thiết kế.
- **MUST** lưu snapshot khi xác nhận đơn. Duy trì nhất quán giữa đơn, thanh toán, vận chuyển và
  tài nguyên giữ. Bảo đảm tồn, điểm và lượt không vượt giới hạn. Nhận đơn phải độc quyền.
  Dùng định danh nghiệp vụ và idempotency để chống lặp thanh toán, hoàn tiền, cộng điểm và
  hoàn thành đơn, kể cả khi tác vụ được thử lại.
- **MUST** kiểm thử cạnh tranh trên PostgreSQL thật bằng kết nối và giao dịch độc lập,
  rồi đối chiếu cả kết quả yêu cầu lẫn dữ liệu đã commit.
- **Lý do.** Tranh chấp tài nguyên hoặc sự cố giữa chừng có thể ghi thiếu hoặc lặp hiệu ứng.

### V. Bảo mật và phân quyền

- **MUST** mặc định từ chối. Backend kiểm tra vai trò, phạm vi bản ghi, chủ sở hữu,
  trạng thái tài khoản và người phụ trách khi áp dụng. Trả đúng các trường được phép xem.
- **MUST** dùng phiên server-side bền vững trên PostgreSQL, cookie bảo mật, CSRF, kiểm tra DTO
  và Argon2id. Kiểm chứng thu hồi phiên khi khóa tài khoản và giới hạn thử đăng nhập.
  Chi tiết cookie theo môi trường, TTL, CSRF và rate limit được xác định trong Plan.
- **MUST** chỉ sử dụng dữ liệu demo hoặc tổng hợp. Repository và log phải loại trừ bí mật,
  thông tin xác thực và dữ liệu khách hàng thực tế.
- **Lý do.** Quyền thao tác thay đổi theo trạng thái và bản ghi, kể cả khi người dùng đã đăng nhập.

### VI. Kiểm thử và truy vết

- **MUST** truy vết từng feature tới FR, BR, UC, AT, NFR, UML và E2E liên quan, từ spec đến thiết kế,
  nhiệm vụ và ca kiểm thử. Ghi bằng chứng tại điểm nghiệm thu.
- **MUST** kiểm tra luồng chính, ngoại lệ, sai vai trò hoặc bản ghi, xử lý lặp và cạnh tranh
  khi có áp dụng. Test cạnh tranh tuân theo nguyên tắc IV. Dùng Jest/Supertest, Vitest và
  React Testing Library, Playwright theo tầng kiểm thử phù hợp.
- **MUST** chạy các ca bắt buộc trước khi đánh dấu task hoàn thành. Báo ca chưa chạy hoặc thất bại
  cùng nguyên nhân. Mọi kết luận đạt phải có kết quả chạy thực tế.
- **Lý do.** Truy vết và kết quả chạy là căn cứ kiểm tra thay đổi liên feature.

### VII. Môi trường và triển khai tái lập

- **MUST** dùng Docker cho PostgreSQL ở dev và Docker Compose cho triển khai đầy đủ.
  Dùng npm lockfile và đồng bộ dòng Node.js LTS, PostgreSQL 17 giữa dev, CI và demo.
- **MUST** quản lý schema qua TypeORM migrations và tắt đồng bộ tự động trong triển khai.
  Hồ sơ triển khai phải có cấu hình mẫu, healthcheck, persistent volume, seed demo và quy trình
  backup/restore đã kiểm chứng trong phạm vi nghiệm thu liên quan.
- **MUST** kiểm chứng phiên bản cụ thể đã chọn cho Foundation bằng cài đặt, build, migration và
  kiểm thử. Chạy các kiểm tra CI đã quy định bằng GitHub Actions.
- **Lý do.** Một môi trường tái lập giúp so sánh kết quả và phục hồi dữ liệu khi triển khai.

### VIII. Đơn giản và dễ bảo trì

- **MUST** giới hạn thay đổi trong feature đã duyệt. Mô-đun, abstraction, framework nội bộ
  hoặc dependency mới phải có nhu cầu cụ thể và khả năng kiểm thử.
  Thay đổi stack hoặc kiến trúc phải được chủ dự án duyệt.
- **SHOULD** ưu tiên giải pháp dễ đọc, phù hợp quy mô dự án và tái sử dụng quy tắc nghiệp vụ chung
  của online và POS khi bảo toàn hành vi. Plan xác định cấu trúc và thư viện chi tiết.
- **Lý do.** Mỗi lớp bổ sung đều làm tăng khối lượng phối hợp, kiểm thử và bảo trì.

### IX. Phát triển theo đặc tả

- **MUST** áp dụng Constitution cho cả 11 feature. Theo thứ tự Specify, Clarify, Plan, Checklist,
  Tasks, Analyze, Implement, Converge, Testing và Acceptance Verification, cùng các cổng trong AGENTS.md.
- **MUST** hoàn tất các bước đến Analyze, giải quyết mâu thuẫn chặn và có phê duyệt
  đặc tả, thiết kế trước Implement. Converge chỉ xử lý phần còn thiếu trong phạm vi đã duyệt.
- **Lý do.** Xác nhận yêu cầu và thiết kế trước khi viết mã giúp tránh hợp thức hóa sai khác về sau.

### X. Quản trị Git và nghiệm thu

- **MUST** dùng nhánh riêng cho từng feature, bảo vệ thay đổi của người dùng và lịch sử Git.
  Dùng Conventional Commits sau mỗi giai đoạn Spec Kit hoặc nhóm task nhất quán.
- **MUST** rà soát lịch sử chuẩn bị push để loại bí mật, dữ liệu thật và artifact dư thừa.
  Tự động push commit hợp lệ lên nhánh feature và thiết lập upstream khi cần.
  Chỉ tích hợp main cục bộ khi đạt Quality Gate và có quyền tích hợp. Tự động push main
  sau hồi quy thành công. Kiểm tra GitHub Actions nếu có workflow và ghi commit, push, CI.
  Merge trực tiếp trên GitHub và thao tác phá hủy lịch sử cần quyền riêng.
- **MUST** nghiệm thu theo tiêu chí đã duyệt và kết quả test thực tế. Kiểm tra hồi quy,
  truy vết, tài liệu, vấn đề còn mở và commit trước khi đóng feature.
- **Lý do.** Lịch sử rõ ràng và bằng chứng nghiệm thu giúp kiểm soát thay đổi trên nhánh tích hợp.

## Ràng buộc nền tảng kỹ thuật

- **MUST** giữ monorepo Full-stack TypeScript, SPA React/Vite, Node.js LTS/NestJS,
  RESTful API, một PostgreSQL 17 và TypeORM migrations. Worker chạy tiến trình Node.js riêng
  từ cùng backend codebase, lưu trạng thái bền vững trên PostgreSQL. MVP dùng Modular Monolith.
  Microservices, Kubernetes, Redis hoặc Kafka chỉ được đưa vào sau khi có quyết định thay đổi
  được phê duyệt.
- **MUST** chạy frontend và backend local ở dev, PostgreSQL trong Docker và dùng Vite proxy
  cho API cùng origin. Khi triển khai, dùng Docker Compose, Nginx phục vụ SPA và reverse proxy
  API cùng origin, API và worker chạy riêng với cùng backend image.
- **MUST** dùng bộ dòng phiên bản đã duyệt làm cơ sở Foundation. Đề xuất bản vá và cấu hình
  trong Plan từ dữ liệu tương thích. Xác nhận lựa chọn bằng kết quả chạy tại Foundation.
  Các tài liệu [quyết định kiến trúc](../../docs/architecture-decisions.md) và
  [stack](../../docs/technology-stack-proposal.md) cung cấp căn cứ triển khai.

## Quy trình và cổng phê duyệt

- **Trước Plan**: đối chiếu baseline, roadmap và UML, ghi mã truy vết và kết quả Clarify.
  Cổng duyệt đặc tả phải xử lý các câu hỏi làm thay đổi quyền, trạng thái hoặc kết quả nghiệp vụ.
- **Trong Plan**: điền Constitution Check theo các nguyên tắc áp dụng trước nghiên cứu và
  kiểm tra lại sau thiết kế. Ghi bằng chứng dự kiến trong Plan hoặc Tasks. Nêu căn cứ với các
  nguyên tắc không áp dụng. Checklist và Analyze kiểm tra độ đầy đủ, nhất quán và điểm chặn.
- **Trước Implement**: có đặc tả và thiết kế đã duyệt, nhiệm vụ truy vết được và
  kết quả rà soát các điểm chặn. Mâu thuẫn với MUST chặn phần bị ảnh hưởng.
- **Trước nghiệm thu**: đối chiếu kết quả Converge, FR/BR/UC/AT/NFR/UML/E2E liên quan và
  kết quả test, gồm ngoại lệ và cạnh tranh khi áp dụng. Tuân thủ Definition of Done trong
  [AGENTS.md](../../AGENTS.md). Ghi giới hạn còn lại và quyết định phê duyệt.

## Governance

- Chủ dự án phê duyệt cơ chế ủy quyền tại commit 14347b5 ngày 2026-12-13. Trong F01–F10,
  Codex Agent xác nhận các cổng kỹ thuật khi có đủ bằng chứng, giữ đủ các bước Spec Kit
  và chỉ tích hợp main cục bộ sau Quality Gate, rồi chạy hồi quy. F11 nằm ngoài đợt ủy quyền.
- Ngày 2026-12-13, chủ dự án phê duyệt quyền commit và push thường lệ lâu dài cho
  phát triển, kiểm thử, sửa lỗi và bảo trì được giao. Quyền có hiệu lực qua các phiên
  đến khi chủ dự án thay đổi hoặc thu hồi. Quyền tích hợp và phạm vi feature tiếp tục
  theo phê duyệt tương ứng.
- Hồ sơ mỗi cổng ghi Approval Authority: Project Owner, Approval Mechanism: Delegated Approval,
  Technical Verification: Codex Agent, Approval Basis: phiên bản Constitution có hiệu lực lúc đánh giá và Quality Gate.
  Chỉ ghi Approval Status: Approved under delegated authority khi đủ tiêu chí.
- Chủ dự án giữ quyền quyết định nghiệp vụ, quyền truy cập, phạm vi, kiến trúc, stack,
  tiêu chí nghiệm thu, Constitution và nghiệm thu cuối. Chuyển chủ dự án các quyết định
  chưa có căn cứ hoặc lỗi chặn không thể xử lý an toàn. D07 và D11 cần quyết định riêng.

- Constitution quy định nguyên tắc quản trị và kỹ thuật của dự án.
  Business Baseline và các quyết định đã phê duyệt là nguồn nghiệp vụ.
  Khi mâu thuẫn, dừng phần việc liên quan và trình chủ dự án xử lý theo phạm vi quyết định.
- Sửa đổi phải ghi nguyên tắc bị ảnh hưởng, lý do, tác động, phương án chuyển đổi và tài liệu,
  đặc tả hoặc kiểm thử cần đồng bộ. Chủ dự án phê duyệt trước khi bản sửa đổi có hiệu lực.
  Không miễn trừ MUST qua feature Plan. Trường hợp cần đổi nguyên tắc phải sửa Constitution
  qua quy trình phê duyệt.
- Phiên bản dùng SemVer. **MAJOR** cho bỏ hoặc định nghĩa lại quy tắc không tương thích.
  **MINOR** cho nguyên tắc hoặc nội dung quản trị bổ sung. **PATCH** cho sửa câu chữ hoặc
  làm rõ không đổi nghĩa. Giữ ngày phê chuẩn ban đầu, cập nhật ngày sửa đổi khi thay đổi nội dung.
- Mỗi feature lưu kết quả Constitution Check, bằng chứng nghiệm thu và điểm chưa xử lý.

**Version**: 3.0.0 | **Ratified**: 2026-12-13 | **Last Amended**: 2026-12-13
