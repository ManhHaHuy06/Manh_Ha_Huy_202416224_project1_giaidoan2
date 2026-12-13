# Kiểm tra bộ đặc tả V3
Nguồn đã đọc: UI_UX_Design_Handoff.zip SHA256 `09893ad003665f716e0d9b8a714482eb395fa3680b4a0456c4fbd18de54f6ac6`; danh mục màn hình, API, user flows, permission, metrics, gaps và source frontend (App, Catalog, Membership, Sales, PointOfSale, Inventory, Delivery, CustomerSupport, Promotion, Reviews, OperationalReports, api.ts); đối chiếu support service. Mốc handoff 7cba5b5, chưa kiểm tra mã nhánh redesign mới nhất.

- 27/27 ID màn hình có đặc tả V3, 33 khối đặc tả (một số khối dùng chung guest/customer/cashier); 37 dòng kiểm kê screen-role giữ trong screen-review-v3.
- 109 nhóm hành động thiết kế (không tương đương 226 khai báo JSX); 77 endpoint liên hệ trực tiếp/hỗ trợ trong bảng hành động; 4 endpoint có disposition riêng: API-001 health, API-006 accounts, API-019 price và API-080 internal review detail. 81/81 endpoint có dòng disposition. Không có nghĩa mọi endpoint đã được gọi runtime.
- Giữ nguyên ma trận nguồn 160 dòng, 54 FR, 34 E2E, 226 declarations và ma trận V2 legacy để nghiệm thu. Ma trận mới dùng API ID đúng catalog. Tất cả status triển khai PENDING.
- 28 mã M01–M28 được bố trí theo 5 tab; fields nested có chỉ dẫn riêng. Không có series dữ liệu giả.
- V3 không chứa mock HTML có dữ liệu giả; wireframe text và quy tắc kích thước là đặc tả, Codex phải kiểm ứng dụng thực. Chưa chạy ứng dụng, chưa nghiệm thu UI, chưa thực thi test. Không thể bảo đảm tuyệt đối không lỗi. GAP-01..09 vẫn cần xác minh.
- Chủ dự án chưa xác nhận V3 trong phiên này; prompt chỉ dùng khi chấp thuận. Cổng Phase 2 và cuối phải có phê duyệt thật.
