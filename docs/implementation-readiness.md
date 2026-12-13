# Mức sẵn sàng triển khai và quy trình Spec Kit

Ngày 13/12/2026. Giai đoạn 0.1 đã ghi nhận kiến trúc Full-stack TypeScript được chủ dự án xác nhận và chuẩn bị đầu vào Constitution. Mốc tiếp theo là **phê duyệt cuối trước khi chạy skill Constitution**. D07 và D11 là cổng nghiệp vụ của các feature tương ứng. [Rà soát baseline](agent-baseline-review.md)

## Bản cài đã kiểm tra

- `specify.exe version` chạy từ thư mục người dùng `.local/bin`, hiển thị CLI **1.5.1.dev0**, Python 3.13.7 trên Windows. Lệnh `specify` chưa được tìm thấy qua PATH của shell đã kiểm tra. `.specify/init-options.json` khai báo Codex skills, script PowerShell và đánh số spec tuần tự.
- Đã đối chiếu SHA-256 của 9 file skill với manifest Codex và 13 file script/template với manifest lõi, tất cả khớp. Đã đọc các skill, template, script, cấu hình và YAML workflow. Không thấy cấu hình extension/hook dự án trong cây hiện tại. Constitution đang có placeholder và chưa có thư mục feature.
- `specify workflow list` và `specify workflow info speckit` chạy được. YAML và CLI xác nhận bundled workflow **1.0.2**, chạy Specify → cổng duyệt spec → Plan → cổng duyệt plan → Tasks → Implement. Hai cổng này thiếu các bước Clarify, Checklist, Analyze, Converge và Acceptance mà AGENTS yêu cầu. Tương thích dispatch Codex của workflow chưa được chạy thử. Tài liệu chính thức xác nhận quy ước cài skill và cách gọi trong agent. [Spec Kit cho Codex](https://github.com/github/spec-kit/blob/main/docs/integrations/codex.md)
- `check-prerequisites.ps1 -PathsOnly -Json` báo thiếu feature directory trên main, phù hợp giai đoạn hiện tại. Dùng workflow thủ công theo từng skill sau phê duyệt. Trước Specify kiểm tra nhánh và spec đã tồn tại. Tạo hoặc tái sử dụng một nhánh riêng theo AGENTS, ưu tiên tên `codex/<mã>-<tên>`. Skill Specify có thể nhờ hook tạo nhánh khi được cấu hình, còn spec directory theo số tuần tự và feature pointer riêng của checkout. Xác minh vị trí trước khi chạy bước kế tiếp.

## Trình tự và sản phẩm

| Bước | Sản phẩm hoặc cổng |
|---|---|
| Constitution, một lần sau cổng duyệt cuối Giai đoạn 0.1 | Dùng `$speckit-constitution` và constitution-input. Đưa vào truy vết, phân quyền theo bản ghi, transaction, dữ liệu demo, kiểm thử cạnh tranh, cổng duyệt. Trình chủ dự án duyệt trước feature đầu. |
| Specify | `$speckit-specify` tạo spec theo user story, yêu cầu, các luồng Given–When–Then, ngoại lệ và tiêu chí đo được. Gắn mã FR/BR/UC/AT, NFR, E2E và đường dẫn UML phân tích. |
| Clarify | `$speckit-clarify` hỏi các lựa chọn ảnh hưởng phạm vi, quyền, trạng thái và kết quả. Ghi quyết định vào spec và lập danh sách hồ sơ cần cập nhật sau duyệt. Chốt spec trước Plan. |
| Plan | `$speckit-plan` định nghĩa biên mô-đun, model, giao diện/contract, transaction, migration, quyền, test và recovery theo kiến trúc đã duyệt. Duyệt thiết kế trước triển khai. |
| Checklist | `$speckit-checklist` rà chất lượng câu chữ của yêu cầu, bao phủ luồng chính/ngoại lệ, quyền bản ghi và cách đo. Giải quyết mục còn mở ảnh hưởng tới triển khai. |
| Tasks | `$speckit-tasks` chia việc theo story, dependency và đường dẫn, bổ sung kiểm thử tương ứng. Truy vết task tới yêu cầu và tiêu chí. |
| Analyze | `$speckit-analyze` rà liên tài liệu ở chế độ đọc, đối chiếu Constitution, coverage và mâu thuẫn. Xử lý vấn đề chặn và xác nhận quyền chuyển sang Implement. |
| Implement | `$speckit-implement` thực hiện task đã duyệt theo thứ tự phụ thuộc. Chạy test của từng đơn vị trước khi đánh dấu hoàn tất. |
| Converge | `$speckit-converge` so code với spec/plan/tasks, đề xuất hoặc bổ sung task cho phần còn thiếu trong phạm vi đã duyệt. Chạy lại Implement với task được duyệt rồi rà lại nếu cần. |
| Acceptance | Chạy các AT, test âm theo vai trò/chủ sở hữu, E2E liên quan và NFR đã chốt. Ghi kết quả thực tế, lỗi và commit. Tự động push nhánh feature theo AGENTS.md §7. Tích hợp khi có quyền và đạt Quality Gate, push main sau hồi quy và kiểm tra CI theo commit. |

## Áp dụng cho 11 feature

Các mã miền dưới đây chỉ nhóm FR/UC/AT tương ứng trong [truy vết nghiệp vụ](14-requirements-traceability.md). Lấy BR liên miền, đường dẫn UML và ca E2E đầy đủ khi viết từng spec. [Truy vết UML](uml/traceability.md) · [Roadmap](15-feature-roadmap.md) · [Ca nghiệm thu](16-review-and-acceptance.md)

| Feature | Phụ thuộc | Trọng tâm Clarify, Plan và Acceptance |
|---|---|---|
| 01 Foundation + AUTH | — | AUTH-01–03, monorepo/npm, SPA/API cùng origin, Jest và GitHub Actions, Postgres session/thu hồi, CSRF, giới hạn thử đăng nhập, seed theo D01. Kiểm tra bộ phiên bản bằng build, migration và smoke test worker. NFR-02/03/07/12, E2E-34. |
| 02 MEM + STF | 01 | MEM-01–05, STF-01–03. Chốt D07 và hợp đồng với DLV/SUP. Chuẩn hóa định danh, sở hữu hồ sơ, chỉ bốn nhóm được tạo, giữ lịch sử khi khóa. E2E-18, 28. |
| 03 INV + PRD | 01 | INV-01–05, PRD-01. Quy tắc khóa tồn, mã vạch, public khác dữ liệu kho và kiểm tra điều chỉnh dưới tồn giữ. E2E-15, 27. |
| 04 PRO | 02, 03 | PRO-01–02. Giới hạn hội viên, đối tượng/kênh/thời hạn, sửa ưu đãi đang có giữ. Chuẩn bị dữ liệu để chạy E2E-21 cùng 05, E2E-22 cùng 07. |
| 05 CART + ORD + PAY + LOY | 02, 03, 04 | CART-01, ORD-01–04, PAY-01–03, LOY-01–04. Thanh toán thử lại và thu muộn, snapshot, giữ nguyên tử, nhả khi hết hạn, công thức tiền. E2E-05–07, 11, 17, 19–21, 32. Xác nhận PAY-02 cùng 06. |
| 06 DLV | 05 | DLV-01–06 và PAY-02. Chốt D05, nhất quán báo lỗi và xác nhận thu COD, xử lý cạnh tranh nhận/hủy, trả trước bắt đầu và lỗi hai lần. E2E-01, 02, 08–10, 23, 29. |
| 07 POS | 05 | POS-01–03. Chốt D11, giao dịch chung với tồn/điểm/lượt, ghi lời đồng ý, hóa đơn đúng thu ngân. E2E-03, 04, 22, 31 và test cạnh tranh POS–online. |
| 08 SUP | 02, 05 | SUP-01–07. Chốt điều kiện chuyển giao, hàng chờ FIFO, hòa tải, dữ liệu văn bản, chuyển giao và quyền gửi sau chuyển giao. E2E-12, 13, 24, 25, 30 và phân công đồng thời. |
| 09 REV | 06, 07, 08 | REV-01–03. Chốt phạm vi đọc của CSKH, đánh giá một lần, mốc 30 ngày, tách hai nguồn. E2E-14, 26, 33. |
| 10 RPT | 06, 07, 08, 09 | RPT-01–04 và M01–28. Xác nhận M05/Should, sự kiện theo kỳ và cohort theo trạng thái hiện tại, N/A, đối chiếu sổ và nguồn dữ liệu. E2E-16. |
| 11 Integration + Deployment | 01–10 | Toàn bộ 34 E2E và NFR liên quan, sai quyền, phục hồi, responsive và môi trường đo đã duyệt. Ghi bằng chứng nghiệm thu, triển khai demo sau duyệt. |

Ca tích hợp có phụ thuộc chưa xong được ghi trạng thái chờ và chạy tại feature hoàn tất chuỗi. Mỗi feature vẫn cần kiểm thử unit và tích hợp trong phạm vi đã thực hiện.

## Kết quả kiểm tra Giai đoạn 0 và 0.1

| Kiểm tra | Kết quả |
|---|---|
| Cấu trúc tài liệu và quyền | Script đối chiếu mã, các dòng FR/UC/AT/BR/OBJ, tác nhân giữa danh mục/UC chi tiết/ma trận quyền và đích của các liên kết truy vết UML. Đạt các kiểm tra cấu trúc. |
| UML | 32/32 cặp mã Markdown và PlantUML trùng. PlantUML JAR 1.2026.2, Java và Graphviz kết xuất đủ 32 SVG từ bản sao tạm bằng `-failfast2 -tsvg`. Rà soát ngữ nghĩa ghi tại báo cáo baseline. |
| Spec Kit | CLI, workflow list/info, manifest và hành vi thiếu feature directory đã kiểm tra. Chưa chạy workflow thực thi, chưa tạo Constitution hay spec. |
| Phiên bản Giai đoạn 0.1 | Đối chiếu tài liệu chính thức và metadata npm của các phiên bản đại diện. Tương thích runtime, dependency lock và build được kiểm chứng trong Foundation. |
| Runtime | Chưa kiểm thử ứng dụng, phân quyền khi chạy, cạnh tranh, hiệu năng, backup/restore, tương thích trình duyệt hoặc triển khai vì repository đang ở giai đoạn hồ sơ. |

## Các quyết định cần xác nhận

1. **Cổng cuối trước Constitution**. Xác nhận hồ sơ chính thức hóa kiến trúc và đầu vào Constitution, duyệt bộ dòng phiên bản đề xuất cho Foundation. Chi tiết thư viện và bản vá được xác minh trong Plan. [Kiến trúc](technical-architecture-proposal.md) · [Stack](technology-stack-proposal.md)
2. **Quyết định nghiệp vụ theo feature**. D07 ở 02, D11 ở 07. Các phát hiện ảnh hưởng tiền, dữ liệu và quyền trong báo cáo baseline cần được giải quyết ở Clarify tương ứng trước triển khai phần liên quan.
3. **Điều kiện nghiệm thu**. Duyệt cấu hình đo NFR, dữ liệu demo và mục tiêu định lượng. Quyết định phạm vi chỉ số tùy chọn khi chốt feature 10.

Sau khi chủ dự án xác nhận mục 1, bước kế tiếp là chạy skill Constitution với [đầu vào chuẩn bị](../constitution-input.md) và trình duyệt bản dự thảo. Chỉ đưa Foundation + AUTH vào Specify khi đã qua cổng đó.
