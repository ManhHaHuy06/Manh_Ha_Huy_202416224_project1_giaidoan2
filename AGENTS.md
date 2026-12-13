# AGENTS.md — Supermarket CRM

## 1. Project Context

- Tên đề tài: Hệ thống quản lý và chăm sóc khách hàng cho siêu thị.
- Phạm vi: Một siêu thị, ứng dụng Web Responsive, sáu vai trò nghiệp vụ.
- Business Baseline: V1.1.
- Phương pháp phát triển: Spec-Driven Development.
- Công cụ quản lý đặc tả: GitHub Spec Kit.
- Coding Agent: OpenAI Codex.
- Hệ điều hành phát triển: Windows 11.
- Shell ưu tiên: PowerShell 7 trở lên.
- Kiến trúc đã xác nhận tại Giai đoạn 0.1: monorepo Full-stack TypeScript, một SPA React/Vite, REST API NestJS theo Modular Monolith, PostgreSQL 17 dùng chung và Docker Compose. Xem [quyết định kiến trúc](docs/architecture-decisions.md).
- Dùng Node.js LTS/npm, TypeORM migrations và transactional EntityManager hoặc QueryRunner cho thao tác trong transaction. Worker dùng cùng backend codebase, lưu trạng thái tác vụ trên PostgreSQL. Thay đổi kiến trúc hoặc bổ sung broker cần chủ dự án phê duyệt.
- Frontend phân quyền phục vụ điều hướng. Backend thực thi RBAC và quyền theo bản ghi, dùng session server-side bền vững, cookie bảo mật, CSRF và DTO validation. Ưu tiên cùng origin qua Vite proxy ở dev và Nginx khi triển khai.
- Dev chạy Vite và NestJS watch local, PostgreSQL qua Docker Compose. Kiểm thử dùng Jest, Supertest, PostgreSQL thật, Vitest, React Testing Library và Playwright. CI dùng GitHub Actions. Dòng phiên bản đề xuất và chi tiết môi trường xem [stack](docs/technology-stack-proposal.md).

## 2. Mandatory Reading

Trước khi bắt đầu công việc, Agent phải đọc:

- `AGENTS.md`
- `README.md`
- `HANDOFF.md`
- `constitution-input.md`
- `docs/01-vision-and-scope.md`
- `docs/12-business-decisions.md`
- `docs/17-change-log.md`
- `docs/18-analysis-review.md`
- `docs/15-feature-roadmap.md`
- `docs/uml/README.md`
- `docs/uml/traceability.md`

Trong quá trình tiếp nhận dự án lần đầu, phải rà soát đầy đủ tài liệu nghiệp vụ và UML.

Trước mỗi feature, phải đọc thêm các yêu cầu chức năng, quy tắc nghiệp vụ, Use Case, mô hình miền, mô hình trạng thái, ma trận phân quyền và UML liên quan.

Không được chỉ dựa vào README hoặc nội dung prompt để triển khai.

## 3. Business Requirements Compliance

- Business Baseline V1.1 là nguồn yêu cầu nghiệp vụ chính thức.
- Quyết định C mới nhất được ưu tiên hơn Q và BD khi có mâu thuẫn.
- Các đề xuất Axx thuộc V1.0 không còn là nguồn yêu cầu độc lập.
- Dxx là các quy ước phân tích cần được phân biệt với quyết định trực tiếp của chủ dự án.
- D07 và D11 phải được Clarify trước khi triển khai nghiệp vụ liên quan.
- Không tự ý bổ sung, loại bỏ hoặc thay đổi yêu cầu đã được phê duyệt.
- Không mở rộng sáu vai trò hoặc biến hệ thống thành ERP.
- Không triển khai OTP, quên mật khẩu, QR thanh toán, trung tâm thông báo, RFM, cá nhân hóa khuyến mãi, đổi trả sau hoàn thành, bàn giao tiền COD hoặc thanh toán tiền thật.
- Nếu phát hiện mâu thuẫn hoặc thiếu yêu cầu ảnh hưởng đến triển khai, phải báo cáo và xin quyết định trước khi thực hiện phần bị ảnh hưởng.
- Mọi thay đổi nghiệp vụ được phê duyệt phải được cập nhật đồng bộ trong tài liệu, UML, đặc tả feature và kiểm thử.

## 4. UML Compliance and Traceability

- Đọc các file Markdown và PlantUML liên quan trước Specify và Plan.
- Không sử dụng sơ đồ Use Case tổng quan như nguồn cấp quyền truy cập.
- Ma trận phân quyền và quy tắc nghiệp vụ là căn cứ kiểm soát quyền hạn.
- Mọi feature phải tham chiếu các mã FR, BR, UC, AT và đường dẫn UML tương ứng.
- Không tự suy diễn UML phân tích thành thiết kế database hoặc cấu trúc lớp triển khai.
- UML thiết kế kỹ thuật chỉ được xây dựng sau khi stack, kiến trúc và đặc tả liên quan được phê duyệt.
- Khi sửa UML, phải đồng bộ mã PlantUML trong Markdown và file `.puml`.
- Kiểm tra cấu trúc và render sơ đồ khi có công cụ hỗ trợ.
- Không tuyên bố sơ đồ hợp lệ về cú pháp nếu chưa được kiểm tra bằng công cụ phù hợp.

## 5. Critical Business Invariants

Các nguyên tắc sau phải được duy trì trong mọi thiết kế và triển khai:

- Tính toán tiền, phí giao hàng, khuyến mãi và điểm tại server.
- Không tin tưởng giá trị tổng tiền do client cung cấp.
- Không bán vượt tồn kho khả dụng.
- Không sử dụng vượt số điểm khả dụng.
- Không vượt giới hạn lượt sử dụng khuyến mãi.
- Giữ và quyết toán hàng hóa, điểm, lượt khuyến mãi một cách nguyên tử khi nghiệp vụ yêu cầu.
- Lưu snapshot giá, ưu đãi và thông tin nhận hàng tại thời điểm xác nhận đơn.
- Ngăn xử lý lặp đối với thanh toán, hoàn tiền, tích điểm và hoàn thành đơn.
- Không cho phép nhiều nhân viên cùng nhận một đơn giao hàng.
- Kiểm tra quyền truy cập theo vai trò và quyền sở hữu dữ liệu.
- Duy trì tính nhất quán giữa trạng thái đơn hàng, thanh toán, vận chuyển và các tài nguyên đang giữ.
- Ticket chỉ đóng khi khách hàng xác nhận.
- Phân công ticket theo Least Workload và các quy tắc đã xác định trong baseline.
- Xác nhận sử dụng điểm tại quầy bằng lời nói là giới hạn được chấp nhận của MVP, không phải xác minh danh tính.

Các nghiệp vụ cạnh tranh tài nguyên và xử lý đồng thời phải có kiểm thử phù hợp.

## 6. Spec-Driven Development Workflow

Sử dụng GitHub Spec Kit làm quy trình phát triển chính thức.

Constitution được xây dựng ở cấp toàn dự án sau khi chủ dự án duyệt hồ sơ kiến trúc cuối Giai đoạn 0.1. Dùng constitution-input.md và trình duyệt Constitution trước feature đầu.

Đối với từng feature, thực hiện theo thứ tự:

1. `$speckit-specify`
2. `$speckit-clarify`
3. `$speckit-plan`
4. `$speckit-checklist`
5. `$speckit-tasks`
6. `$speckit-analyze`
7. `$speckit-implement`
8. `$speckit-converge`
9. Testing.
10. Acceptance Verification và rà soát thay đổi.
11. Commit và tích hợp theo quyền hạn được cấp.

Quy định:

- Tuân thủ Constitution đã được phê duyệt.
- Đọc hướng dẫn SKILL.md tương ứng trước khi thực hiện từng giai đoạn.
- Mỗi feature phải có đặc tả, tiêu chí nghiệm thu, kế hoạch kỹ thuật và nhiệm vụ triển khai.
- Phải giải quyết các mâu thuẫn quan trọng trước Implement.
- Không thực hiện Implement khi đặc tả và thiết kế liên quan chưa được phê duyệt.
- Không tự ý triển khai feature ngoài roadmap.
- Không chỉnh sửa các skill hoặc template mặc định của Spec Kit nếu chưa được phép.
- Không sử dụng Converge để tự mở rộng phạm vi feature.

### Skill UI/UX

- Bắt buộc đọc [DESIGN.md](DESIGN.md) tại gốc repository trước mọi công việc thiết kế, triển khai, sửa lỗi hoặc kiểm thử giao diện. Đối chiếu đặc tả [Desktop V3](docs/ui-ux/redesign-v3/), màn hình và vai trò liên quan, hồ sơ [handoff](docs/ui-ux/handoff/) và mã hiện hành.
- Khi thiết kế, triển khai hoặc sửa lỗi giao diện, đọc và áp dụng [supermarket-ui-ux](.agents/skills/supermarket-ui-ux/SKILL.md).
- Khi kiểm thử giao diện hoặc xác minh thay đổi giao diện, đọc và áp dụng [supermarket-visual-qa](.agents/skills/supermarket-visual-qa/SKILL.md). Áp dụng cả hai skill khi công việc có thay đổi giao diện và cần kiểm chứng trên trình duyệt.
- Hai skill trong repo áp dụng qua các phiên Codex và bổ sung cho các giai đoạn Spec Kit tại §6. Dùng `frontend-app-builder` cho phần đối chiếu thiết kế và `frontend-testing-debugging` cho phần kiểm chứng trên trình duyệt khi có và phù hợp.
- Dùng `DESIGN.md` cho quy chuẩn chung và Desktop V3 cho hành vi, bố cục và tiêu chí của màn hình cụ thể. Ưu tiên các nguồn này hơn chỉ dẫn frontend chung. Dùng V3 làm hướng thiết kế hiện hành và dùng handoff để truy vết nghiệp vụ, API và hành vi gốc.
- Tuân thủ Constitution, Business Baseline và quyết định nghiệp vụ đã duyệt. Giữ kiến trúc thông tin V3, React, Vite và Ant Design. Nếu thiếu tài liệu bắt buộc hoặc các nguồn chính thức mâu thuẫn, ghi rõ phần bị ảnh hưởng và xử lý theo §3 trước khi tiếp tục phần đó.

## 7. Git and Version Control

### Branch Management

- Nhánh `main` chứa phiên bản tích hợp ổn định.
- Mỗi feature được triển khai trên một nhánh riêng theo quy trình Spec Kit.
- Không trực tiếp triển khai chức năng mới trên `main`.
- Không tạo nhánh trùng lặp với feature đang tồn tại.
- Trước khi thay đổi file, kiểm tra nhánh hiện tại và trạng thái working tree.
- Không ghi đè hoặc hoàn tác thay đổi của người dùng ngoài phạm vi công việc.

### Commit Management

- Sử dụng Conventional Commits: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`, `style`.
- Mỗi commit phải có mục đích rõ ràng và phản ánh đúng nội dung thay đổi.
- Tách commit tài liệu, chức năng, kiểm thử và sửa lỗi khi phù hợp.
- Commit sau mỗi giai đoạn Spec Kit hoặc nhóm task nhất quán, theo trình tự thực tế.
- Không tạo commit giả hoặc chia nhỏ commit chỉ để tăng số lượng.
- Không tự ý sửa lịch sử commit.

### Remote Repository

- Chủ dự án cấp quyền lâu dài tự động commit và push trong phạm vi phát triển, kiểm thử, sửa lỗi và bảo trì được giao. Quyền có hiệu lực qua các phiên đến khi được thay đổi hoặc thu hồi.
- Rà soát lịch sử chuẩn bị push để phát hiện bí mật, dữ liệu thật và artifact dư thừa. Sau mỗi commit hợp lệ trên nhánh feature, tự động push và thiết lập upstream khi cần.
- Không force push, reset hard, xóa nhánh hoặc thực hiện thao tác phá hủy lịch sử khi chưa được phép.
- Chỉ tích hợp feature vào `main` cục bộ khi đạt Quality Gate và có quyền tương ứng. Chạy hồi quy sau tích hợp. Tự động push main khi hồi quy đạt, kiểm tra GitHub Actions nếu có workflow và ghi commit, push cùng kết quả CI thực tế.

## 8. Agent Autonomy and Approval Gates

Agent được phép:

- Đọc, phân tích và rà soát tài liệu.
- Phát hiện mâu thuẫn và đề xuất phương án xử lý.
- Đề xuất thiết kế kỹ thuật.
- Tạo tài liệu feature trong phạm vi được giao.
- Triển khai các nhiệm vụ đã được phê duyệt.
- Viết và chạy kiểm thử.
- Sửa lỗi và tái cấu trúc trong phạm vi feature.
- Tự động commit và push thường lệ theo §7 trong phạm vi công việc được giao.

Agent phải xin xác nhận trước khi:

- Thay đổi nghiệp vụ hoặc phạm vi hệ thống.
- Chốt các quyết định nghiệp vụ chưa được phê duyệt.
- Lựa chọn hoặc thay đổi stack công nghệ.
- Thay đổi kiến trúc kỹ thuật đã thống nhất.
- Thực hiện thay đổi phá vỡ tính tương thích dữ liệu hoặc API.
- Chuyển từ thiết kế sang triển khai khi chưa được duyệt.
- Merge trực tiếp trên GitHub hoặc thay đổi từ xa ngoài quyền push tại §7.
- Thực hiện thao tác có nguy cơ gây mất dữ liệu hoặc lịch sử Git.

Không cần xin xác nhận cho từng chi tiết lập trình nhỏ nếu đã nằm trong thiết kế và nhiệm vụ được phê duyệt.

### Ủy quyền kỹ thuật F01–F10

- Chủ dự án phê duyệt đề xuất tại commit 14347b5 theo Constitution 2.0.0. Agent tự điều phối đủ các giai đoạn Spec Kit và xác nhận cổng kỹ thuật khi có bằng chứng. Các cổng phê duyệt kỹ thuật ở các mục trên áp dụng cơ chế ủy quyền này trong F01–F10.
- Agent xác nhận Quality Gate trước tích hợp main cục bộ và chạy hồi quy sau tích hợp. Quality Gate gồm truy vết, build, migration, unit, integration, phân quyền, cạnh tranh và E2E khi áp dụng, Converge, tài liệu và commit. Ca còn thiếu dependency phải có trạng thái chờ, feature sở hữu và mốc chạy.
- Hồ sơ từng cổng ghi Approval Authority: Project Owner, Approval Mechanism: Delegated Approval, Technical Verification: Codex Agent, Approval Basis: phiên bản Constitution có hiệu lực lúc đánh giá và Quality Gate. Chỉ ghi Approval Status: Approved under delegated authority khi đủ bằng chứng.
- Chủ dự án giữ quyết định nghiệp vụ, quyền, phạm vi, kiến trúc, stack, tiêu chí nghiệm thu, Constitution, nghiệm thu cuối và quyền merge trực tiếp trên GitHub. D07/D11 phải do chủ dự án quyết định. Dừng sau F10, trước F11.
- Cập nhật docs/development-progress.md sau mỗi nhóm task Implement quan trọng và mỗi giai đoạn. Ghi task đang làm, thay đổi chưa commit, kết quả kiểm thử gần nhất và bước tiếp theo. Ghi commit, upstream, lần push, trạng thái CI theo SHA và bước tiếp tục để khôi phục từ nhật ký và Git nếu phiên bị gián đoạn.

## 9. Security and Data Protection

- Chỉ sử dụng dữ liệu demo hoặc dữ liệu tổng hợp.
- Không commit thông tin khách hàng thực tế.
- Không commit mật khẩu, token, API key hoặc thông tin xác thực.
- Không ghi bí mật vào log.
- Không đưa file môi trường chứa bí mật lên GitHub.
- Kiểm tra các file được tạo trong `.agents/` trước khi commit.
- Sử dụng kiểm tra dữ liệu đầu vào tại server.
- Tuân thủ nguyên tắc cấp quyền tối thiểu.
- Không vô hiệu hóa cơ chế phân quyền để vượt qua lỗi kiểm thử.
- Không mô tả các cơ chế thanh toán mô phỏng như thanh toán thực tế.
- Không mô tả số điện thoại đăng ký là đã được xác minh quyền sở hữu.

## 10. Code Quality and Testing

- Ưu tiên giải pháp đơn giản, dễ hiểu, dễ bảo trì và phù hợp quy mô bài tập lớn.
- Không thiết kế quá mức cần thiết.
- Tuân thủ kiến trúc đã được phê duyệt.
- Không sửa mã nguồn ngoài phạm vi feature nếu không cần thiết.
- Viết kiểm thử tương ứng với yêu cầu và quy tắc nghiệp vụ.
- Kiểm thử luồng chính, luồng thay thế, ngoại lệ và phân quyền.
- Kiểm thử tích hợp đối với nghiệp vụ liên phân hệ.
- Kiểm thử xử lý đồng thời đối với tồn kho, điểm, khuyến mãi, thanh toán và nhận đơn.
- Chạy kiểm thử trước khi đánh dấu task hoàn thành.
- Không xóa hoặc làm yếu kiểm thử chỉ để đạt kết quả pass.
- Báo rõ kiểm thử chưa chạy, kiểm thử thất bại và nguyên nhân.

## 11. Definition of Done

Một feature chỉ được coi là hoàn thành khi:

- Đáp ứng đầy đủ yêu cầu chức năng thuộc phạm vi feature.
- Tuân thủ Business Rules và ma trận phân quyền.
- Đáp ứng các yêu cầu phi chức năng liên quan.
- Có truy vết từ yêu cầu đến thiết kế, mã nguồn và kiểm thử.
- Các tiêu chí nghiệm thu đã được kiểm chứng.
- Các kiểm thử liên quan đã được thực hiện và ghi nhận kết quả.
- Không còn lỗi nghiêm trọng đã biết trong phạm vi feature.
- Không làm hỏng các chức năng đã hoàn thành.
- Tài liệu liên quan đã được cập nhật.
- Các quyết định và giới hạn còn tồn tại được báo cáo rõ ràng.
- Đã tạo commit cục bộ phù hợp.

Không tuyên bố hoàn thành hoặc kiểm thử thành công nếu chưa có bằng chứng tương ứng.

## 12. Progress Reporting

Sau mỗi giai đoạn quan trọng hoặc feature, báo cáo:

1. Công việc đã thực hiện.
2. File đã tạo hoặc thay đổi.
3. Yêu cầu nghiệp vụ đã đáp ứng.
4. Quyết định thiết kế và lý do lựa chọn.
5. Kết quả kiểm thử thực tế.
6. Vấn đề, giới hạn và rủi ro còn tồn tại.
7. Quyết định cần chủ dự án xác nhận.
8. Commit đã tạo và trạng thái Git.
9. Bước thực hiện tiếp theo.

Ưu tiên báo cáo bằng tiếng Việt, rõ ràng, chính xác và không dài dòng không cần thiết.

## 13. Initial Handoff Gate

Khi tiếp nhận repository lần đầu:

- Đọc và rà soát toàn bộ Business Baseline V1.1.
- Kiểm tra sự nhất quán của 54 FR, 54 UC, quy tắc nghiệp vụ, UML và ma trận phân quyền.
- Rà soát những quyết định chưa hoàn tất trong tài liệu phân tích.
- Đề xuất công nghệ, kiến trúc, chiến lược giao dịch và kiểm thử.
- Tạo tài liệu rà soát và đề xuất thiết kế.
- Kiểm tra phiên bản, cấu hình và workflow Spec Kit hiện có.
- Không khởi tạo lại Spec Kit nếu đã được cài đặt đúng.
- Không viết mã nguồn chức năng trong giai đoạn tiếp nhận.
- Không tự chuyển sang Implement.

Chỉ bắt đầu phát triển sau khi hoàn thành cổng bàn giao và nhận được phê duyệt cần thiết từ chủ dự án.
