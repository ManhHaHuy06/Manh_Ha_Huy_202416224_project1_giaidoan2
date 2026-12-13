# 07 — Kế hoạch triển khai có mốc cố định (không sửa tùy hứng)

## Phase 0 — Đối chiếu và chốt thiết kế
Kiểm tra git status, branch, HEAD, diff với main và handoff 7cba5b5. Nếu đang có nhánh redesign, giữ nguyên thay đổi hợp lệ, tạo checkpoint; không reset. Chạy baseline theo scripts, xác định lỗi có sẵn; ghi inventory và route/menu map. Đọc từng bảng action V3 đối chiếu source thật (đặc biệt 4 endpoint không có control trực tiếp), kiểm danh mục 54 FR, 27 ID/37 biến thể, 81 endpoint, 226 declarations, 34 E2E, M01–28. Lập change spec/plan/tasks/analyze theo Constitution và Spec Kit hiện hành; không khởi tạo lại F01–F10. Đặc tả V3 là input đã đề xuất, chỉ có hiệu lực khi chủ dự án chấp thuận. Nếu xung đột nguồn, dừng phần liên quan. Không thay API để dễ làm UI.

## Phase 1 — Shell và auth (nền tảng, không sửa domain)
1. Registry role/menu duy nhất, layout staff + storefront + account, auth guard và legacy landing redirect; menu account. 2. Chuyển các page sang shell nhưng giữ handler. 3. Test 6 điểm đến, direct URL sai quyền, logout/password, session activity, menu stable. Chụp ảnh các shell tại 1440/1366. Chặn Phase 2 nếu menu/auth sai.

## Phase 2 — Workspace mẫu: SUPPORT_STAFF + shared variants
Triển khai L05 đầy đủ cho staff; directory và reviews bảng L01. Sau đó biến thể CUSTOMER/manager của /ho-tro giữ đúng quyền. Kiểm test SUP/REV, trạng thái chưa đóng/đã đóng, 3 role, poll selection, chuyển giao và auth. Chụp populated, empty, selected, resolve, manager transfer và 1280 fallback. **Cổng trực quan duy nhất trước nhân rộng:** chủ dự án xem workspace thật và xác nhận shell/bố cục L05; nếu không đạt, sửa đúng tiêu chí V3, không đổi chiến lược toàn hệ thống. Không tự tuyên bố chủ dự án đã duyệt. Sau xác nhận khóa theme/layout; thay đổi sau đó chỉ bug hoặc yêu cầu có căn cứ.

## Phase 3 — Storefront và CUSTOMER
Thực hiện catalog/detail/auth/register, account/profile/address, cart/checkout, order list/detail, loyalty/POS review, preview. Tận dụng shared support đã làm. Kiểm online COD/PREPAID, hủy/timeout/late receipt, promo+points, review, hồ sơ. Không đưa thêm ảnh sản phẩm hoặc field mới.

## Phase 4 — CASHIER
L04 và tabs lịch sử/đối soát/hóa đơn; tái sử dụng preview/directory variant. Giữ requestId/attempt, kiểm D11/consent/guest, không double-charge. Chụp desktop cả bán và attempt drawer.

## Phase 5 — INVENTORY_STAFF + DELIVERY_STAFF
L01, tabs/drawer đúng spec. Kho có 3 số tồn, history 2 loại; giao hàng 3 tabs, queue privacy và state action. Kiểm stock race, claim, return, COD/fail 1/2. Không add sản phẩm vào detail giao nếu response thiếu.

## Phase 6 — SUPPORT_MANAGER
Báo cáo 5 nhóm, M01–28; quản trị hội viên/nhân viên/khuyến mãi, shared hỗ trợ giám sát/feedback. Chạy D07, F04, RPT, transfer scope; không cấp quyền vận hành trực tiếp.

## Phase 7 — Converge, regression, acceptance
Chạy toàn bộ tests theo 06, kiểm từng ledger, API/role, desktop visual, console/network, Chrome/Edge và CI. Lập ảnh before/after theo ID, checklist 37 tổ hợp; ghi test evidence theo SHA. Không sửa test để che lỗi; sửa selector giữ assertion. Dừng nếu blocker nghiệp vụ hoặc lỗi Critical/High. Không F11, không tự merge main.

## Checkpoint/gate sau từng phase
- Phạm vi cụ thể và source diff; bảng action/screen đã đối chiếu, số test thực; ảnh desktop có trạng thái; vấn đề còn mở và bước tiếp theo.
- Commit/push theo Constitution hiện hành; không force push; không thay main cho đến nghiệm thu UI. Cập nhật development-progress.md hoặc hồ sơ tiến độ redesign hiện có, không tạo hệ thống quản trị mới.
- Gate kỹ thuật tự kiểm trong quyền được giao; gate visual Phase 2 và cuối do chủ dự án thực sự xác nhận. Nếu hết token, đọc V3 và checkpoint; không quay lại thiết kế từ đầu.
