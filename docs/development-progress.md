# Tiến độ phát triển Supermarket CRM

Ngày cập nhật 2026-12-13. Phạm vi được ủy quyền F01–F10, dừng trước F11.

## Trạng thái tiếp tục

| Hạng mục | Trạng thái |
| --- | --- |
| Nhánh tích hợp | Main cục bộ và origin/main đã đồng bộ F01–F10, gồm mốc tích hợp 591ac6e, quy tắc Git ae008a0 và bản sửa test 3e2aa82. |
| Task đang thực hiện | F10 T001–T004 đã hoàn tất, đạt Quality Gate và đã tích hợp vào main. Đã đồng bộ F01–F10 và xác minh CI cho main cùng 10 nhánh feature. Không có task đang triển khai. |
| Thay đổi chưa commit | Không còn sau commit bàn giao đồng bộ GitHub. |
| Kết quả kiểm thử gần nhất | Sau tích hợp main, build, Jest 64/64, Vitest 2/2 và Chrome Compose 20/20 đạt. Lint, migration Compose và Edge 20/20 đạt trên cùng mã trước tích hợp. |
| Bước tiếp theo | Dừng trước F11. NFR-01 và nghiệm thu cuối của chủ dự án vẫn chờ. |
| GitHub | Đã push main và 10 nhánh feature, xác minh SHA và upstream. CRM checks đạt trên main tại 3e2aa82 và trên đầu cả 10 nhánh feature. |

## Mốc thực hiện và bằng chứng

| Feature | Task và commit đã hoàn thành | Kết quả |
| --- | --- | --- |
| F01 Foundation & Authentication | T001–T003 workspace/migration `ba5d20e`; T004–T009 AUTH `d1ef2b6`; T010–T013 Compose và Converge `d3cb715`; Acceptance Verification `9d100a4`. | Build/typecheck, PostgreSQL 17 migration/seed, Jest 10/10, Vitest 2/2, Edge local 10/10, Chrome Compose 10/10. Xác minh bootstrap lặp, khởi động lại API/DB, test corpus và hồi quy sau tích hợp. |
| F02 Membership & Staff | Specify tại `19a2ba3`, chủ dự án đã chốt D07-A. | T001–T008 hoàn tất. D07-A và Plan e815c7c, API 62cb16a, UI 491c095. Migration, build/typecheck, Jest 19/19, Vitest 2/2, Edge Compose 13/13. E2E-18 đạt; E2E-28 phần phiên đạt. Main 3899ef7 đã qua hồi quy build, Jest 19/19, Vitest 2/2 và Chrome Compose 13/13. |
| F03 Inventory & Catalog | Spec/Plan/Analyze `34aab4c`; T001–T003 và API/PG `294e67d`; UI/E2E `d436c2a`; Converge T010 và Acceptance Verification `0b8714c`. | Build/typecheck, Jest 14/14 gồm F01 và F03, Vitest 2/2, Chrome và Edge Compose 11/11. Đã xác minh quyền, tra cứu, tồn và hai cập nhật cạnh tranh trên PostgreSQL. Hồi quy sau fast-forward main: build, Jest 14/14, Vitest 2/2 và Chrome Compose 11/11 đều đạt. |

Bằng chứng chi tiết và giới hạn xem [F01](../specs/001-foundation-auth/quickstart.md) và [F03](../specs/003-inventory-catalog/quickstart.md). Cấu hình demo ở `.env` bị Git ignore. Compose dùng volume riêng theo project, PostgreSQL dev bind loopback. Node 24.24.0 dùng bản phân phối chính thức, trong phiên này giải nén vào thư mục TEMP `supermarket-node-24.24.0`. Lệnh vận hành và định danh demo xem [README](../README.md#chạy-f01).

## Cổng kỹ thuật

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Approval Status: Approved under delegated authority for F01–F10 local integration.
- Nghiệm thu cuối thuộc chủ dự án. Các ca phụ thuộc chưa chạy và CI từ xa vẫn chờ.

## Quyết định và dependency

F04-A từ chối hạ giới hạn dưới lượt đã cam kết, được ghi trong [spec F04](../specs/004-promotion/spec.md). F01-C01–C10 đã chốt trong [spec F01](../specs/001-foundation-auth/spec.md). D07-A đã được chủ dự án xác nhận tại F02. D11 đã chốt tại F07. Giữ nguyên Baseline V1.1 và [kiến trúc đã duyệt](architecture-decisions.md).

| Feature còn lại | Phụ thuộc | Việc tiếp tục |
| --- | --- | --- |
| F02 | F01 | Đã qua cổng kỹ thuật. E2E-28 đã kiểm chứng trên API/PostgreSQL tại F05. |
| F04 | F02, F03 | F04-A đã chốt, đạt cổng kỹ thuật. |
| F05 | F02, F03, F04 | F02–F04 đã tích hợp. Đạt cổng kỹ thuật. F05-PAY-A và F05-CART-A đã chốt. Checklist đặc tả 9/9 và thiết kế 6/6. |
| F06 | F05 | D05-A đã chốt. Đạt cổng kỹ thuật, checklist đặc tả 9/9 và thiết kế 6/6. |
| F07 | F05 | Đã chốt đủ D11, hoàn thành F07 và tích hợp. |
| F08 | F02, F05 | Đã qua cổng kỹ thuật và tích hợp trên main cục bộ. |
| F09 | F06, F07, F08 | Đã qua cổng kỹ thuật và tích hợp trên main cục bộ. |
| F10 | F06, F07, F08, F09 | M05, M24 và M25 đã triển khai và kiểm chứng. Đạt Quality Gate. |

**Bằng chứng 34 kịch bản:** E2E-34 chạy trên Playwright. E2E-01/02/03/04/05/06/07/08/09/10/11/12/13/14/15/17/18/21/22/23/24/25/26/27/28/29/30/31/33 được kiểm chứng qua HTTP/PostgreSQL hoặc luồng trình duyệt phù hợp. E2E-15 gồm fixture giữ hàng. E2E-16 đạt trên Chrome và Edge, có đối chiếu API/PostgreSQL. Các kịch bản còn lại tiếp tục theo feature sở hữu luồng đầy đủ. [Danh sách E2E](16-review-and-acceptance.md) · [Roadmap](15-feature-roadmap.md)

Sau mỗi nhóm Implement quan trọng, cập nhật bảng trạng thái với task đang làm, thay đổi chưa commit, lần kiểm tra gần nhất và bước kế tiếp. Commit cục bộ theo nhóm nhất quán, kiểm tra Git trước khi tiếp tục từ bất kỳ mốc nào.

## Mốc Implement F04

- Migration PostgreSQL 17 đã chạy. Build và typecheck đạt, Jest 23/23, Vitest 2/2. Các ca F04 kiểm tra giá server, quyền, ngoại lệ, snapshot và cập nhật giới hạn cạnh tranh với giữ lượt. Chưa ghi E2E-21/22 đầy đủ, các luồng checkout thật vẫn chờ F05/F07.

- UI tại 6c4d12a. Converge T008 và Acceptance Verification đã qua build, lint, Jest 23/23, Vitest 2/2 và Edge Compose 14/14. Xem [F04](../specs/004-promotion/quickstart.md).

- Hồi quy mã tại main c9222ce sau fast-forward đã chạy build, Jest 23/23, Vitest 2/2 và Chrome Compose 14/14. Playwright chạy tuần tự trong thư mục kết quả riêng sau một lần hai tiến trình trùng kết quả. API/DB healthy, web đang chạy. Vite có cảnh báo kích thước bundle, build đạt.

## Mốc Specify và Clarify F05

- [Đặc tả](../specs/005-cart-order-payment-loyalty/spec.md) và [checklist](../specs/005-cart-order-payment-loyalty/checklists/requirements.md) đã đối chiếu Baseline V1.1 và UML. Liên kết nội bộ hợp lệ. Tại mốc Specify chưa có mã, migration hoặc thay đổi Compose F05. Đã qua cổng Clarify nghiệp vụ. GitHub Actions vẫn chờ chạy từ xa.

## Mốc Implement F05

- Migration Sales đã được áp dụng, rollback và áp dụng lại trên PostgreSQL test. Build và lint đạt. Jest 26/26, Vitest 2/2. Kiểm tra giữ giỏ rỗng, giá tính từ catalog, CSRF, sai vai trò, hai checkout cùng giỏ và lỗi điểm. T003 còn bằng chứng cạnh tranh riêng cho từng tài nguyên và tính bất biến snapshot. Compose vẫn phục vụ F04. F05 chưa chạy trên Compose.

- Bộ riêng F05 đạt 6/6 trên PostgreSQL. Bao gồm tồn cuối cạnh tranh giữa hai hội viên, điểm/lượt cuối theo hội viên, từ chối địa chỉ của người khác và snapshot tồn tại sau khi đổi dữ liệu nguồn.

- Build/lint, Jest 32/32, Vitest 2/2 sau nhóm API theo dõi, hết hạn, thanh toán và sổ điểm. Ca F05 chạy retry, PAID khi hoàn khoản dư, hủy lặp, thu đến muộn, quyết toán một lần. T004–T006 còn kiểm chứng tích hợp Compose và giao quyền cho luồng giao hàng F06.

- Converge phát hiện lỗi thứ tự khóa AUTH giữa đăng xuất và cập nhật hoạt động, đã sửa và chạy Jest 36/36 gồm ca cạnh tranh, Vitest 2/2 và lint. Kiểm tra trình duyệt đang xác minh lại trên bản Compose mới.

- F05 qua Converge và Acceptance Verification. Build/lint, Jest 36/36, Vitest 2/2, Edge Compose 15/15, Chrome Compose 15/15. Hoàn tiền tiếp tục sau khởi động lại sales-worker. E2E-05/06/07/11/17/21/28 có bằng chứng trên API/PostgreSQL. [Bằng chứng F05](../specs/005-cart-order-payment-loyalty/quickstart.md)

- Hồi quy sau fast-forward main tại 177cc68 đã đạt build, Jest 36/36, Vitest 2/2 và Chrome Compose 15/15. Kiểm chứng Edge Compose 15/15 trên cùng mã trước tích hợp.

## Mốc Specify và Clarify F06

- [Bản nháp F06](../specs/006-delivery-cod/spec.md) và [checklist](../specs/006-delivery-cod/checklists/requirements.md) có truy vết DLV-01–06, PAY-02, quyền và kịch bản giao/COD liên quan. Đã kiểm tra liên kết. Chủ dự án chốt D05-A. Chỉ xác nhận sự cố sau khi hàng đã về kho. Chưa có mã hoặc migration F06. D11 chờ F07.

## Mốc Implement F06

- Migration Delivery đã áp dụng và kiểm tra down/up trong giao dịch PostgreSQL test. Build, lint, Jest 43/43 và Vitest 2/2 đạt. Đã kiểm tra nhận độc quyền, quyền sai vai trò/chủ thể, D07 khi còn việc, trả đơn, COD thiếu và đủ, quyết toán lặp, D05-A trước/sau khi hàng về, khách hủy sau lỗi lần đầu và hoàn sau lỗi cuối. Compose vẫn chạy mã F05 tại mốc API.

- Compose đã áp dụng migration và browser Chrome F06 đạt 1/1. Ca kiểm tra hàng chờ, thông tin sau nhận, COD thiếu/đủ, xác nhận hàng về kho và kích thước 360/768/1280 px.

- F06 qua Converge và Acceptance Verification. Build/lint, Jest 44/44, Vitest 2/2, Chrome/Edge Compose 16/16 mỗi trình duyệt. Đã kiểm chứng E2E-01/02/08/09/10/23/29 ở HTTP/PostgreSQL. PlantUML render activity, trạng thái đơn và trình tự giao. [Bằng chứng F06](../specs/006-delivery-cod/quickstart.md)

- Hồi quy sau fast-forward main tại c31ba9f đạt build, Jest 44/44, Vitest 2/2 và Chrome Compose 16/16. Edge Compose 16/16 trên cùng mã trước tích hợp.

## Mốc Specify và Clarify F07

- [Bản nháp F07](../specs/007-point-of-sale/spec.md) và [checklist](../specs/007-point-of-sale/checklists/requirements.md) có truy vết POS-01–03, LOY-01–04, D11 và quyền thu ngân. Đã kiểm tra liên kết. Chủ dự án đã chốt timeout 15 phút và căn cứ xác nhận đã thu hoặc chưa thu. Chủ dự án xác nhận chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt. Chủ dự án chọn nhả giữ ngay khi xác nhận chưa thu. Chủ dự án chốt tự động hoàn đủ khoản chuyển khoản mô phỏng thành công đến muộn theo lần thu đã đóng. Checklist đặc tả 9/9. Chưa có mã, migration hay thay đổi Compose F07.

## Mốc Implement F07

- Migration POS và API đã chạy PostgreSQL test. Build đạt, hồi quy trước ca POS 44/44 Jest và 2/2 Vitest. Suite riêng POS đạt 7/7 với khách vãng lai, quyền chủ hóa đơn, đồng ý dùng điểm, quyết toán 0 VNĐ, D11, hoàn khoản cũ và cạnh tranh tồn/điểm/lượt với online. T005 còn bằng chứng worker sau restart, T006 còn UI.
- Compose chạy migration POS. Chrome ca POS 1/1 đạt với worker stop/start, thanh toán tiền mặt và chuyển khoản mô phỏng, hóa đơn và kiểm tra 360/768/1280 px. Tiếp theo Converge.

- F07 qua Converge và Acceptance Verification. Build/lint, Jest 52/52, Vitest 2/2, Chrome/Edge Compose 17/17 mỗi trình duyệt. Worker xử lý sự kiện chuyển khoản chờ sau stop/start. Hoàn đủ khoản thu muộn và không tác động lần thu mới. [Bằng chứng F07](../specs/007-point-of-sale/quickstart.md)

- Hồi quy sau fast-forward main tại 93d9c85 đạt build, Jest 52/52, Vitest 2/2 và Chrome Compose 17/17. Edge Compose 17/17 trên cùng mã trước tích hợp.

## Mốc Specify và Clarify F08

- [Đặc tả F08](../specs/008-customer-support/spec.md) và [checklist](../specs/008-customer-support/checklists/requirements.md) đã có truy vết SUP-01–07, C13/C14, D06, D07-A và UML. Liên kết hợp lệ. Chủ dự án xác nhận quản lý chỉ chuyển ticket đã phân công và giữ nguyên trạng thái. Đã chốt người nhận phải đang hoạt động và bật nhận việc. Chủ dự án xác nhận phải tự bật nhận việc sau mở khóa. Chưa viết mã hoặc migration F08.

## Mốc Implement F08

- Migration Support đã áp dụng trên PostgreSQL test. Build/lint, hồi quy trước bổ sung ca F08 đạt 52/52 Jest và 2/2 Vitest. Bộ riêng F08 đạt 4/4 với FIFO/Least Workload, quyền chủ ticket/đơn, chuyển giao, khóa/mở khóa, chỉ văn bản và chủ ticket đóng. UI đang triển khai.

- Chrome ca F08 trên Compose đạt 1/1. Worker tự phân công, hội viên/nhân viên trao đổi, nhân viên giải quyết và chủ ticket đóng. Kiểm tra viewport 360/768/1280 px.

- F08 đã qua Converge và Acceptance Verification. Build/lint, Jest 57/57, Vitest 2/2, Chrome và Edge Compose 18/18. Ca PostgreSQL đối chiếu hai lần chuyển giao, khóa/mở khóa, FIFO/Least Workload và thời gian RESOLVED. [Bằng chứng F08](../specs/008-customer-support/quickstart.md)

- Hồi quy sau fast-forward main tại 005f3ef đạt build, Jest 57/57, Vitest 2/2 và Chrome Compose 18/18. Edge Compose đạt 18/18 trên cùng mã trước tích hợp.

## Mốc Specify và Clarify F09

- [Đặc tả F09](../specs/009-customer-reviews/spec.md) và [checklist](../specs/009-customer-reviews/checklists/requirements.md) đã đối chiếu REV-01–03, C16/C17, D13 và UML. Liên kết hợp lệ. Chủ dự án chốt người phụ trách tại thời điểm đóng ticket được xem đánh giá hỗ trợ. Chủ dự án chốt xem đánh giá của đúng đơn liên kết với ticket thuộc phạm vi phụ trách. Chưa có mã hoặc migration F09.

## Mốc Implement F09

- Migration Reviews đã áp dụng PostgreSQL test và Compose. Bộ riêng F09 đạt 3/3, kiểm tra tránh đánh giá trùng, mốc 30 ngày, quyền xem trên cùng đơn, khách vãng lai, POS, ticket đã đóng và trước/sau chuyển giao.

- Chrome ca F09 đạt 1/1 trên Compose, khách gửi đánh giá ticket CLOSED và quản lý tra cứu đúng loại. Các viewport 360/768/1280 px đạt. Tiếp theo Converge.

- F09 qua Converge và Acceptance Verification. Build/lint, Jest 60/60, Vitest 2/2, Chrome và Edge Compose 19/19 mỗi trình duyệt. [Bằng chứng F09](../specs/009-customer-reviews/quickstart.md)

- Hồi quy sau fast-forward main tại a06e4d0 đạt build, Jest 60/60, Vitest 2/2 và Chrome Compose 19/19. Edge Compose 19/19 trên cùng mã trước tích hợp.

## Mốc Specify và Clarify F10

- [Bản nháp F10](../specs/010-operational-reports/spec.md) và [checklist](../specs/010-operational-reports/checklists/requirements.md) đã đối chiếu FR-RPT-01–04, M01–M28, E2E-16 và UML. Chủ dự án duyệt M05 với ngưỡng 90 ngày. Chủ dự án duyệt FR-RPT-04 cho Quality Gate. Chưa có mã hoặc migration F10. Giữ giới hạn dừng trước F11.
- F10 Plan đã ghi nguồn chỉ số, báo cáo nhất quán và giới hạn ngày đăng ký cũ.
- Checklist thiết kế F10 đạt 4/4.
- Tasks T001–T004 đã lập.

## Mốc Implement F10

- T001–T002 đã triển khai API chỉ dành cho quản lý, migration lưu thời điểm đăng ký và phép tính M01–M28. PostgreSQL chuyên biệt đạt 4/4 ca, gồm phân quyền, kỳ trống, đối chiếu công thức và biên ngày Việt Nam.
- Mốc này commit toàn bộ mã API và kiểm thử. Tiếp tục T003 để hoàn thành giao diện, chạy Compose và kiểm thử trình duyệt.

- T003 đã triển khai trang báo cáo tiếng Việt dành cho quản lý. Build/lint và migration Compose đạt. Chrome E2E-16 đạt 1/1, xác minh kỳ trống, bộ lọc và viewport 360/768/1280 px. Mốc này commit mã giao diện và ca browser. Tiếp tục Converge và hồi quy toàn bộ.

- Converge đã đối chiếu 4 FR, 5 tiêu chí đo được và T001–T004 với mã hiện có. API áp dụng quyền quản lý, tính trong một câu truy vấn và giao diện hiển thị toàn bộ M01–M28. Chênh lệch số liệu lịch sử do hồ sơ cũ được công bố trong báo cáo. Không phát sinh task triển khai mới. T004 đang chạy hồi quy đầy đủ.

- Testing F10 và hồi quy F01–F10 đạt build/lint, PostgreSQL migration, Jest 64/64, Vitest 2/2, Chrome và Edge Compose 20/20 mỗi trình duyệt.
- Acceptance Verification F10 đã chốt T004, truy vết FR/UC/AT-RPT-01–04, NFR và E2E-16. Quality Gate được thông qua theo ủy quyền, đủ điều kiện tích hợp main cục bộ. [Bằng chứng F10](../specs/010-operational-reports/quickstart.md)

- Main fast-forward tới 591ac6e. Hồi quy sau tích hợp đạt build, Jest 64/64, Vitest 2/2, Chrome Compose 20/20. Dừng trước F11. GitHub Actions từ xa và bài đo NFR-01 theo cấu hình nghiệm thu F11 vẫn chờ.

## Đồng bộ GitHub F01–F10

- Chủ dự án cấp quyền Git lâu dài ngày 2026-12-13. Commit quản trị ae008a0 ban hành Constitution 3.0.0 và đồng bộ AGENTS.md. Nghiệm thu kỹ thuật F01–F10 tiếp tục truy về hồ sơ tại từng mốc.
- Đã rà soát lịch sử và đường dẫn thay đổi trên 92 commit tính năng đã bàn giao, cùng diff commit quản trị. Các mẫu khớp được xác định là fixture hoặc cấu hình CI tổng hợp và metadata dependency. Không phát hiện khóa, token thật, .env chứa bí mật, dữ liệu khách hàng thật hoặc artifact dung lượng lớn dư thừa.
- Push thường main từ 5263352 đến ae008a0 và tạo upstream cho 10 nhánh feature. Đối chiếu trực tiếp refs GitHub khớp toàn bộ SHA cục bộ. Không thay lịch sử.

| Nhánh | SHA đã đồng bộ | GitHub Actions run |
| --- | --- | --- |
| main | ae008a0 | 49117999633 |
| codex/001-foundation-auth | 9d100a4 | 49118012582 |
| codex/002-membership-staff | 3899ef7 | 49118013281 |
| codex/003-inventory-catalog | 0b8714c | 49118013179 |
| codex/004-promotion | c9222ce | 49118012399 |
| codex/005-cart-order-payment-loyalty | 177cc68 | 49118013126 |
| codex/006-delivery-cod | c31ba9f | 49118012453 |
| codex/007-point-of-sale | 93d9c85 | 49118012669 |
| codex/008-customer-support | 005f3ef | 49118013480 |
| codex/009-customer-reviews | a06e4d0 | 49118012335 |
| codex/010-operational-reports | 591ac6e | 49118013149 |

- CI ban đầu tại ae008a0 và các nhánh feature phát hiện lỗi đăng nhập browser do dùng cùng cơ sở dữ liệu với Jest. Seed không thay đổi thông tin xác thực của tài khoản đã tồn tại. Bản sửa đang kiểm tra tách cơ sở dữ liệu browser, đồng thời khởi động worker cho các nhánh có worker để kiểm chứng luồng xử lý nền.

### Lần chạy sau sửa CI

- Commit e11bfd3 và các cherry-pick tương ứng chỉ thay đổi workflow. Browser dùng PostgreSQL riêng và chạy worker khi có. Các mốc F01–F10 ban đầu vẫn nằm trong lịch sử.
- Hồi quy trước push đạt build/lint, Jest 64/64, Vitest 2/2 và Chrome 20/20 với API, Vite và worker trên cơ sở dữ liệu browser riêng. Push đã xác minh SHA và upstream cho main và cả 10 nhánh.

| Nhánh | SHA sau sửa CI | GitHub Actions run | Kết quả |
| --- | --- | --- | --- |
| main | e11bfd3 | 49118580548 | Build, lint và test đạt. Chromium 19/20, F08 hết hạn chờ giao diện. |
| codex/001-foundation-auth | 60a2016 | 49118585220 | Thành công |
| codex/002-membership-staff | de9a149 | 49118647708 | Thành công |
| codex/003-inventory-catalog | 0b48e06 | 49119024741 | Thành công |
| codex/004-promotion | abee6a7 | 49118648389 | Thành công |
| codex/005-cart-order-payment-loyalty | abb99ba | 49118648878 | Thành công |
| codex/006-delivery-cod | 6df1c6a | 49118648994 | Thành công |
| codex/007-point-of-sale | acc40ba | 49118647791 | Thành công |
| codex/008-customer-support | 91baade | 49118648715 | Thành công |
| codex/009-customer-reviews | 3e64204 | 49118649120 | Thành công |
| codex/010-operational-reports | 9acad6b | 49118650222 | Thành công |

- Riêng nhánh F03, lần chạy 49118648072 ghi nhận deadlock giữa đăng xuất và cập nhật phiên. Nhánh đã nhận bản sửa và ca hồi quy từ 465372f, vốn đã có trên main. Commit 0b48e06 đạt build/lint, Jest 15/15, Vitest 2/2 và Chrome 11/11 trước push. SHA F03 cũ vẫn nằm trong lịch sử.

- Trên main, run 49118580548 đạt lint, build, Jest/Vitest và 19/20 Chromium. Ca F08 hết hạn chờ trạng thái ở cửa sổ khách hàng. Đã tăng giới hạn chờ cập nhật qua polling sau khi xác nhận phản hồi thành công của thao tác lưu kết quả. Bước này giữ nguyên kiểm tra hiển thị trên hai vai trò và đóng ticket.

- Sau sửa ca F08 tại 3e2aa82, hồi quy Chrome local đạt 20/20. GitHub Actions [run 49119756190](https://github.com/ManhHaHuy06/Manh_Ha_Huy_202416224_project1_giaidoan2/actions/runs/49119756190) thành công trên main với build, lint, Jest 64/64, Vitest 2/2, 12 migration và Chromium 20/20. Cả 10 nhánh feature đạt theo bảng. Mốc tích hợp và hồ sơ nghiệm thu ban đầu vẫn nằm trong lịch sử. Bài đo NFR-01 và nghiệm thu cuối thuộc bước sau.

## Desktop-first redesign V2 — 2026-12-14

- Nhánh codex/ui-ux-redesign tạo từ 7cba5b5. Handoff giữ trên nhánh codex/ui-ux-handoff. Tài liệu V2 và change spec đã có commit riêng.
- Baseline build, lint, Jest 64/64 và Vitest 2/2. Bản triển khai có shell vai trò và route UX gate từ phiên server, storefront, checkout hai vùng, POS và các tab kho/giao, helpdesk ba vùng, bảng nhân viên và báo cáo.
- Đã quan sát mẫu HTML bằng Chrome, chụp 114 ảnh ứng dụng trên desktop và fallback. Đã chỉnh khả năng tìm kiếm danh sách nhân viên, mục trống giao hàng và nhãn trường POS từ kết quả chạy thử. Ảnh local tại D:/UI_UX_Redesign_V2_Preview.
- Đang chạy Chrome/Edge cho bản chỉnh sửa. Việc tiếp theo là hoàn tất màn hình, ledger, các ca biên và Quality Gate. Tích hợp main và nghiệm thu trực quan thuộc chủ dự án.

### Checkpoint triển khai và kiểm chứng V2

- Code và test tại 2f74fd9. 81/81 operation OpenAPI khớp handoff, 226 điều khiển nguồn đã đối chiếu, 160 liên hệ FR trong ledger và 37/37 biến thể route-vai trò có ảnh. Hồi quy lint/build, Jest 67/67, Vitest 2/2, Chrome và Edge 21/21.
- Sau khi xem ảnh thực, đã chuyển hàng chờ/lịch sử giao sang bảng, thao tác giao và hóa đơn sang drawer, gom điều hướng tài khoản và thêm phân bố M09 từ số liệu server. Đã xử lý tràn topbar ở viewport 360px và đồng bộ thao tác test khuyến mãi với lúc form đóng.
- Ảnh local tại D:/UI_UX_Redesign_V2_Preview/index.html. [Converge](../specs/ui-ux-redesign/convergence.md) · [34 tình huống](ui-ux/redesign/traceability/baseline-E2E.csv). Chưa đo NFR-01 và chưa xác minh trực quan mọi tổ hợp trạng thái hiếm. Chờ nghiệm thu trực tiếp trước tích hợp; F11 chưa bắt đầu.

## Desktop V3 — checkpoint Phase 0

- Nhánh `codex/ui-ux-redesign`. Nguồn V3 và handoff đã push tại `5522ac3`. [Danh mục loại trừ](ui-ux/handoff/MANIFEST.md) dẫn tới ảnh và mã snapshot từ mốc handoff.
- [Artifact Phase 0–2](../specs/ui-ux-redesign-v3/spec.md) ghi phạm vi, Clarify của chủ dự án, plan, checklist, task và đối chiếu ban đầu. Task đang xử lý là T002/T003. Còn phải đối chiếu các dòng action và kiểm chứng runtime trước khi đánh dấu Phase 0 hoàn tất.
- CI #33 lỗi heading hóa đơn sau xác nhận tiền mặt, CI #34 thành công ở commit chỉ thay tài liệu. Ca POS trên Compose local pass 3/3 baseline. Sau khi bổ sung assertion, local pass 1/1 với POST cash trả 201 và invoiceId, GET cùng lần thu trả COMPLETED/PAID cùng invoiceId, heading hóa đơn và trạng thái hiển thị đúng. Trace ngoài Git tại `%TEMP%/crm-v3-pos-verification`. Nguyên nhân lần #33 chưa tái hiện. Không coi phép thử thành công là bản sửa.
- Tiếp tục hoàn tất T002/T003 và giữ thứ tự Phase 1 shell, Phase 2 Helpdesk. Cổng chủ dự án nghiệm thu trực tiếp vẫn áp dụng. Backend, main và F11 ngoài phạm vi.

### Checkpoint mã nguồn Phase 1–2

- Shell đã dùng các workspace thực sau xác minh landing. Sidebar trắng 216px, menu theo vai trò, storefront và điều hướng tài khoản. Playwright đã kiểm tra sáu điểm đến, URL landing cũ, từ chối route sai quyền, đổi mật khẩu và đăng xuất. Ảnh shell ở `%TEMP%/crm-v3-shell-screenshots` tại 1440/1366/1280.
- Helpdesk đã triển khai workspace theo ba vai trò với vùng cuộn riêng, drawer chi tiết, modal tạo/resolve/transfer và dọn lựa chọn/draft khi mất quyền qua polling. Ảnh tại `%TEMP%/crm-v3-helpdesk-screenshots`. Giữ các bảng hiện có cho tra cứu/phản hồi.
- Lint toàn repo, Compose build web và Jest 67/67, Vitest 2/2 đã chạy. Đợt Chromium đầu sau sửa Helpdesk pass 20/21, phát hiện hai form dùng trùng ID khiến label kết quả mơ hồ, đã đặt tên form riêng. Đang chạy lại suite trên bản Compose mới. CI #36 ở SHA `1191969` đã thành công với assertion POS bổ sung.
- Dữ liệu ảnh là demo. Không có thay đổi backend, schema hay API trong nhóm này. Bước tiếp theo là chốt kết quả suite, kiểm tra thao tác chuyển giao, cập nhật Converge và bằng chứng, rồi dừng trước Phase 3 để chủ dự án rà soát.

### Bàn giao Phase 0–2

- Mã triển khai `d898fc5`, hoàn thiện tìm kiếm storefront và selector kiểm thử tại `30b1b4b`, đã push. Sau tinh chỉnh, build/lint đạt và Chromium 21/21 trên Compose local. Suite workspace gần nhất Jest 67/67, Vitest 2/2. [Converge và ảnh desktop](../specs/ui-ux-redesign-v3/convergence.md).
- Đã kiểm trực tiếp chuyển giao trên trình duyệt, trạng thái ticket giữ nguyên, người cũ mất quyền và draft được dọn, người mới có thao tác đúng quyền. Đã kiểm drawer Escape, empty thật với tài khoản mới, loading và lỗi mạng có kiểm soát. Fixture nhân viên dùng khi kiểm chuyển giao đã được bàn giao lại và khóa.
- POS #33 không có artifact trace từ GitHub. #34 và #36 thành công. Local lặp baseline và các lượt hồi quy có thêm assertion POST/GET đều qua. Chưa xác định nguyên nhân #33 và giữ task điều tra mở nếu tái xuất hiện.
- Không có thay đổi mã chưa commit trong bản bàn giao. Các ảnh handoff và snapshot đã loại trừ tiếp tục nằm cục bộ theo MANIFEST. Khi cần chạy script Spec Kit, dùng `SPECIFY_FEATURE_DIRECTORY=specs/ui-ux-redesign-v3`. Bước tiếp theo thuộc chủ dự án: mở Compose tại `http://127.0.0.1:8087` và xác nhận shell/Helpdesk. Phase 3, merge main và F11 chưa bắt đầu.
