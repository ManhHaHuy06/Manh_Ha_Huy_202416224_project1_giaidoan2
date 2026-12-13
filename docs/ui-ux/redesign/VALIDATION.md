# Kiểm tra bộ tài liệu bàn giao

- Đã đối chiếu 27 mã màn hình duy nhất với danh mục nguồn; 54 FR duy nhất (bỏ ô trống ở 3 dòng API hỗ trợ); 28 metric ID duy nhất.
- 160 dòng ma trận FR–màn hình–API, gồm 3 dòng kỹ thuật không gắn screen; 81 endpoint; 226 khai báo AST; 37 tổ hợp nghiệm thu screen/role (có bổ sung 4 biến thể catalog xác thực); 34 kịch bản E2E baseline. CSV có header, UTF-8 BOM và các đích tài liệu hợp lệ.
- HTML tham chiếu tĩnh gồm 8 ví dụ. Đã nạp nội dung vào Chromium, kiểm tra scrollWidth ở 1440, 1280, 768, 390, 360px: không tràn ngang toàn trang; đã xem ảnh kết xuất đại diện catalog, POS và báo cáo. Đây chỉ là kiểm tra tài liệu thiết kế, không phải kiểm thử ứng dụng Supermarket CRM.
- Không chạy lại API, database, worker hoặc các bài test của ứng dụng trong phiên xây dựng tài liệu. Trạng thái các ledger triển khai/kiểm thử vẫn PENDING. Tài liệu handoff gốc ở mốc 7cba5b5 là căn cứ; Codex phải đối chiếu lại HEAD thực tế, các khoảng trống và điều kiện runtime.
- Source OpenAPI thiếu một số response schema/lỗi, 34 E2E không ánh xạ trực tiếp 1-1 với 20 Playwright, các trạng thái hiếm và accessibility còn cần kiểm chứng. Không tuyên bố phần mềm không còn lỗi hoặc nghiệm thu đã đạt.

## Kiểm tra bản v2 Desktop-first

- Đã mở và chỉnh trực tiếp bộ ZIP v1; giữ 24 file và 8 mẫu HTML. Đối chiếu Delivery.tsx trong handoff: Queued chỉ có orderId/ward/codDue; Assigned và History không có danh sách sản phẩm. Bản desktop không yêu cầu trường ngoài các kiểu nguồn.
- Bốn CSV FR/API/interaction/E2E giữ nguyên từng byte; screen-acceptance giữ nguyên 37 dòng và toàn bộ cột gốc, thêm ba cột bằng chứng desktop PENDING.
- Chromium: nạp nội dung HTML bằng set_content (mở file:// bị chính sách môi trường chặn), kiểm tra documentElement.scrollWidth tại 1920×1080, 1440×900, 1366×768, 1280×800, 768×1024, 390×844 và 360×800. Cả 7 bằng chiều rộng viewport, 8 section tồn tại. Đã quan sát ảnh kết xuất phần giao hàng desktop ở 1440px. Các tab/drawer trong bản mẫu được đặt cạnh nhau/tuần tự để minh họa; ứng dụng thật chỉ hiện tab đang chọn và drawer khi mở.
- Chưa kiểm thử ứng dụng thật, chưa xác minh tất cả tương tác hoặc accessibility. Các ledger vẫn PENDING; Codex phải chạy runtime và kiểm thử hồi quy.
