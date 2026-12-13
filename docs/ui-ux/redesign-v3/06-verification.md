# 06 — Verification plan & Visual Quality Gate

## 1. Baseline và phương pháp

Hồ sơ nguồn ghi 20 Playwright pass trong khảo sát, 69 khai báo test tĩnh, CI main trước khảo sát thành công; 34 E2E baseline không tương ứng 1-1 với 20 ca trình duyệt. Không lấy số test pass làm bằng chứng đủ chức năng. Trước sửa, chạy suite hiện tại theo README/package scripts/CI thực tế, ghi HEAD, môi trường, DB/worker, lệnh, số ca, kết quả, lỗi đã có. Không thay dữ liệu production; sử dụng DB demo/test cách ly với PostgreSQL thực. Không reset DB người dùng.

Mỗi màn hình mới: đối chiếu `screens/` + nguồn + CSV, viết/giữ test với assertion nghiệp vụ, chạy trình duyệt, chụp screenshot, kiểm tra lỗi console/network, responsive, accessibility. Giữ nguyên API assertions và ý nghĩa test. Nếu selector thay đổi, cập nhật getByRole/getByLabel hoặc stable test ID khi cần, không xóa assertions hoặc skip để pass. Không tăng timeout vô cớ để che lỗi.

## 2. Các lớp kiểm tra

| Lớp | Phạm vi | Bằng chứng |
|---|---|---|
| Build/lint/typecheck | Web và toàn repo theo CI | Command, exit code, SHA |
| Backend hồi quy | Toàn bộ Jest/Supertest trên PostgreSQL thật | Giữ 64/64 baseline làm mốc so sánh; số mới có thể tăng; không giả lập DB cho transaction |
| Component | Vitest/React Testing Library nếu đã có | Form, status, shell, null/0, role gating, keyboard, error; bảo toàn 2 test baseline, bổ sung theo rủi ro |
| API contract | So sánh 81 method/path và DTO/guard/response; network thực từ UI | Không sửa backend; xác nhận contract gốc, 401/403/404/409/429, CSRF; ghi direct/indirect/internal |
| UI functional | Từng screen-role/action | Screenshot + assertion request payload, response, UI sau thành công/thất bại; kiểm tra persistence bằng GET/server read sau ghi |
| E2E liên phân hệ | 34 kịch bản baseline, không nhất thiết mỗi case = một Playwright | `baseline-E2E.csv`, suite và assertion cụ thể; nếu thiếu, bổ sung test thực |
| Responsive | Desktop chính: 1440×900, 1366×768, 1280×800, 1920×1080; fallback 768×1024, 390×844; 360px smoke | Body scrollWidth <= viewport + 1px, không clipped control, local table scroll hợp lệ; screenshot theo role |
| Accessibility | Keyboard, focus, dialog, heading, label, contrast | Manual + công cụ có sẵn, không tuyên bố full WCAG nếu chỉ partial |
| Visual | Bố cục theo 02-desktop-layouts.md + screen spec | Before/after cùng viewport và trạng thái; quan sát ảnh thực nếu tool hỗ trợ; chủ dự án duyệt |
| Browser | Chrome/Chromium và Edge theo config có sẵn | Ghi browser/channel chính xác; không gọi Chromium là Edge nếu chưa chạy |
| CI từ xa | Nhánh redesign | Workflow theo SHA thực, không claim trước result |

## 3. Test bổ sung theo rủi ro

Các test sau là mục tiêu cần tạo hoặc ánh xạ assertion đã có. Không ghi pass nếu chưa chạy. Đối chiếu `handoff/12-testing-inventory.md`, `handoff/18-source-documents/tests/e2e/` và `apps/api/test/`.

| ID | Kịch bản | Kết quả bắt buộc |
|---|---|---|
| UX-AUTH-01 | Sáu role login, direct URL đúng/sai, session revoke, logout/đổi mật khẩu từ mọi shell | Menu đúng quyền, không render dữ liệu trước auth; sai quyền bị từ chối cả UI/API |
| UX-AUTH-02 | Poll support/order/POS khi không tương tác; activity keyboard/pointer; timeout | Poll không kéo dài idle, không gửi activity trùng; 401 dọn dữ liệu |
| UX-CAT-01 | Catalog guest, customer, cashier; q/categoryId, hết hàng, lỗi detail | Guest/cashier đọc, chỉ customer thêm giỏ; không có dữ liệu fake |
| UX-CART-01 | Cart thay đổi sau chọn ưu đãi/điểm, địa chỉ thiếu, inactive line | Reset offer/point đúng, chặn submit, link hồ sơ/return, tổng dự kiến |
| UX-CART-02 | 49.999 vs 50.000 sau promo, 100 điểm, stock/points/offer race | Server từ chối giới hạn sai, không oversell, refresh UI |
| UX-ORD-01 | Prepaid pending/failure/retry/timeout, COD, cancel READY, late/excess receipts | Snapshot đúng, trạng thái riêng, không tự ghi hoàn, không phục hồi đơn |
| UX-POS-01 | Vãng lai vs hội viên, barcode, consent, cash/transfer, requestId retry | Dùng đúng payload, không thu/giữ trùng, invoice thật, tab không mất draft |
| UX-POS-02 | D11 timeout, owner active/locked/other, exact cash/0/partial, late receipt | Chờ đối soát giữ tài nguyên; không thu lại cùng sale; chưa thu giải phóng, hoàn ngoại lệ một lần |
| UX-INV-01 | Category create/edit, active constraint, product price, threshold, movement/history | SKU/barcode validation, ghi sổ/giữ/khả dụng đúng, lịch sử đủ, không giảm dưới giữ |
| UX-DLV-01 | Queue minimal fields, hai người claim, return trước start | Một người nhận, bảo mật dữ liệu, không tăng lần khi return |
| UX-DLV-02 | COD đủ/thiếu, fail chưa trả hàng, fail 1/2, khách hủy sau lần 1 | Chỉ transition hợp lệ, không giao lần ba, giữ/hoàn theo server |
| UX-MEM-01 | Profile/address CRUD, default, staff/member status, D07 | Phone readonly, đúng phường, reason, session revoked, unlock login lại |
| UX-PRO-01 | FIXED/PERCENT, basis points/trần, kênh, thời gian, limit thấp hơn cam kết | Payload đúng, lỗi không đổi dữ liệu, snapshot cũ giữ nguyên |
| UX-SUP-01 | Customer create, link own order, auto assign, availability, wait/resolve/reopen/close | Chỉ khách đóng, RESOLVED vẫn tồn đọng, lịch sử đúng |
| UX-SUP-02 | Manager transfer eligible, old staff revoke, OPEN, CLOSED, manager composer | Không gán đầu tiên, không gửi/đóng, không leak; draft không mất do polling |
| UX-REV-01 | Online/POS/ticket review, hết hạn, duplicate, scope staff | 1–5, optional text, 1 lần trong hạn, quyền đúng, offset 50 |
| UX-RPT-01 | M01–M28 + nested fields, kỳ không dữ liệu, ALL/POS/ONLINE, null/0 | Đúng 28 ID, subfields, N/A, BigInt, snapshot, ngày cuối inclusive UI |
| UX-RPT-02 | Hồ sơ thiếu ngày, M05 90d, M09 không lọc kênh, M24/M25/M28 | Chú thích không mất, không biểu đồ giả, filter state không stale |
| UX-VIS-01 | Tất cả shell và 27 mã màn hình, role variants, populated và empty | Không body overflow, H1 và CTA rõ, không lỗi console mới |
| UX-VIS-02 | Modal/drawer, long strings, keyboard navigation, desktop POS/delivery/chat và fallback responsive | Focus restore, label, no clipping, controls không bị sticky che |

## 4. Checklist 34 baseline cases

`traceability/legacy-baseline-E2E.csv` giữ nguyên điều kiện, thao tác, kết quả kỳ vọng và ghi chú ánh xạ test từ hồ sơ nguồn. Với từng E2E-01..34, ghi file/test name + assertion + SHA/lệnh + kết quả. Có thể dùng một ca backend concurrency và một ca UI liên quan để phủ cùng E2E; không cần tạo 34 browser tests trùng nhau. Nếu chưa có assertion đầy đủ, thêm test. Các ca chờ F11/NFR phải ghi rõ, không đánh dấu đã đạt. D11 và các Clarify mới bổ sung theo UX-POS-02 và các test liên quan, không vì không nằm trong tên E2E mà bỏ.

## 5. Visual review protocol

- Dùng screenshot nguồn trong `handoff/14-screenshots` theo ID; chụp bản mới cùng kích thước, cùng role, trạng thái dữ liệu tương đương. Lưu `artifacts/ui-ux/after/<role>/<screen-id>-<state>-<viewport>.png` hoặc thư mục bằng chứng phù hợp quy tắc Git; screenshot demo không bí mật. Không commit file khổng lồ không cần thiết.
- Chụp cả modal, form, empty, error, pending và các trạng thái hiếm được nêu trong GAP-05. Không cần mỗi tổ hợp ở mọi viewport, nhưng mỗi route-role có desktop 1440 và 1366 đại diện, 1280 cho workspace dày dữ liệu; mobile fallback đại diện và trạng thái trọng yếu ở viewport sử dụng. Với screenshot full page cực dài, thêm viewport screenshot vùng làm việc để đánh giá fold.
- Quan sát bằng công cụ thực sự hỗ trợ ảnh. Kiểm tra grid, khoảng trắng, độ đọc, màu, tiêu đề, focus, CTA, trạng thái, scroll. Nếu Agent không nhìn được ảnh, ghi rõ, cung cấp ảnh cho chủ dự án, không tự pass visual.
- Đo body overflow tự động; kiểm tra scroll containers có thể tương tác, input và nút visible, không có lỗi JS mới. Network error expected (401 guest auth.me, 400/409 negative test) phân biệt lỗi bất ngờ.
- Kiểm tra thao tác không cần quay landing: catalog→cart, POS→attempt→invoice, kho→history, giao→action, inbox→chat, reports→group. Ghi nhận nếu cần thêm bước; không hy sinh nghiệp vụ để giảm click.

## 6. Quality Gate bắt buộc

| Điều kiện | Mục tiêu | Trạng thái ban đầu |
|---|---|---|
| FR ledger | 54/54 FR được bảo toàn hoặc liên hệ đúng tác vụ nền; 160 dòng được rà soát | PENDING |
| API ledger | 81/81 endpoint contract giữ; tất cả call UI cần thiết hoạt động; API kỹ thuật không tạo UI giả | PENDING |
| Interaction ledger | 226/226 khai báo nguồn được rà soát; giữ/di chuyển/gộp tương đương có căn cứ, không bỏ action | PENDING |
| Screen ledger | 27/27 ID + role variants, screenshot và test phù hợp | PENDING |
| E2E | 34/34 baseline được đối chiếu assertion; ca chưa chạy ghi chờ/blocker, không claim pass | PENDING |
| M01–M28 | Tất cả 28 chỉ số + nested field đúng | PENDING |
| Authorization | Sáu role, owner, state, direct API, CSRF không regress | PENDING |
| Functional regression | Build/lint/migration nếu áp dụng, Jest, Vitest, Playwright Chrome/Edge, CI | PENDING |
| Visual | Không lỗi nghiêm trọng về layout; kiểm tra ảnh thực và chủ dự án duyệt | PENDING |
| Business integrity | 0 thay đổi nghiệp vụ/contract trái phép; 0 lỗi Critical/High đã biết chưa giải quyết | PENDING |

Không hứa không còn lỗi tuyệt đối. Nếu thiếu tool, dữ liệu test, CI, Edge hoặc không thể xác minh trạng thái, báo blocker, không tích hợp main. Chủ dự án nghiệm thu trực quan là điều kiện riêng, không thay thế bằng delegated approval kỹ thuật F01–F10.

## 7. Desktop Quality Gate bổ sung (bắt buộc)

- Cả 37 tổ hợp screen/role: ảnh desktop 1440×900 và 1366×768; kiểm tra route/role, navigation, vùng nội dung chính và hành động trọng tâm. Kiểm tra 1280×800 cho POS, kho, giao hàng, Helpdesk, báo cáo; 1920×1080 kiểm tra shell và tỷ lệ cột.
- Giao hàng: chụp từng tab và drawer, kiểm tra privacy queue, ID thật, lỗi claim, return/fail/complete, COD sai, refresh và trạng thái lịch sử. Không yêu cầu field ngoài Queued/Assigned/History.
- Kiểm tra thao tác bằng chuột và bàn phím, tên/địa chỉ dài, bảng nhiều bản ghi, trạng thái empty/loading/error, dialog pending, vùng cuộn và focus. Không có body overflow; table overflow cục bộ có thể chấp nhận nếu thông tin chính và thao tác vẫn truy cập được.
- So sánh trước/sau tại cùng desktop viewport: người dùng tìm được chức năng qua menu, thao tác chính không bị chôn dưới danh sách, không tăng bước không cần thiết. Ghi nhận số bước cho mua hàng, POS, điều chỉnh tồn, nhận/giao đơn, xử lý ticket và xem báo cáo; không đặt số liệu cải thiện giả.
- Không đánh dấu PASS visual khi chưa quan sát ảnh thực; wireframe tài liệu chỉ là tham chiếu. Responsive fallback không thay cho nghiệm thu desktop.

## 8. Gate điều hướng và thiết kế trước triển khai hàng loạt
- Từ login mỗi role phải tới đúng workspace trong một redirect kiểm quyền; route legacy không có card hub. Kiểm tra trực tiếp 6 điểm đến, tất cả menu trên từng route thuộc role, không sidebar chỉ Tổng quan. Không duplicate navigation/account control trong body.
- Ở 1366×768: Helpdesk list + conversation full height, composer và CTA trong viewport, không cuộn body; POS tổng và CTA nhìn thấy khi pane cuộn; bảng thao tác theo dòng, không form ở dưới 100 record; delivery không card dọc; report chỉ một tab active. Kiểm tra 1280 panel chi tiết chuyển drawer đúng, không chồng lấn.
- Với mỗi nhóm action trong `action-layout-api.csv`, ghi UI selector, test, network method/path/payload (redact), response/GET xác minh, điều kiện quyền và ảnh. Với 226 khai báo nguồn, cập nhật disposition giữ/di chuyển/gộp tương đương; không yêu cầu 226 API. Với 160 quan hệ, kiểm đủ FR và tác vụ nền; 81 endpoint phân loại đầy đủ, không gọi endpoint nội bộ bằng nút giả. `screen-review-v3.csv` chứa 37 tổ hợp kiểm kê; status ban đầu PENDING.
- Nếu một ca chỉ có code review, trạng thái STATIC; nếu chưa có dữ liệu/công cụ, BLOCKED/PENDING; chỉ PASS sau assertion chạy thật. Gate kỹ thuật không thay thế phê duyệt visual của chủ dự án. Không tuyên bố UI hoàn thành khi chỉ screenshot đẹp.
