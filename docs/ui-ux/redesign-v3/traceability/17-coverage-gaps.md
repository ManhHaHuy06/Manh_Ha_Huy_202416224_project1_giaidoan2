# Khoảng trống và giới hạn

| ID | Mức | Loại | Bằng chứng và ảnh hưởng | Trạng thái |
| --- | --- | --- | --- | --- |
| GAP-01 | Medium | Contract | OpenAPI runtime có endpoint và nhiều request DTO nhưng thiếu response schema/lỗi. Designer phải đọc kiểu UI và service để biết nullable/trường lọc. [OpenAPI](08-api-contracts/runtime-openapi.json) | Xác nhận tài liệu API; chưa sửa |
| GAP-02 | Low | Backend/Frontend | PATCH /api/inventory/products/:id/price có controller nhưng chưa thấy đường gọi trực tiếp. Form sản phẩm dùng cập nhật chung. GET /api/pos/invoices/:id có lượt gọi trong PointOfSale. [API](07-api-catalog.md) | Khác biệt đường tích hợp, chưa kết luận thiếu FR |
| GAP-03 | Medium | Dữ liệu lịch sử | Một phần hồ sơ cũ không có ngày đăng ký. M01 lịch sử có cận dưới, M02 chỉ có ngày xác định. [M01/M02](11-reporting-metrics.md) | Giới hạn đã biết và có thông báo |
| GAP-04 | Medium | Kiểm thử | 34 E2E baseline và 20 Playwright không có quan hệ một-một; không phải toàn bộ 34 mã gắn tên ca. [Đối chiếu](12-testing-inventory.md) | Coverage thủ công theo artifact cần thêm |
| GAP-05 | Medium | Kiểm chứng | Chưa tái hiện mọi tổ hợp modal, D11/reconciliation, giao lỗi lần hai, hoàn đến muộn, hết hạn 15 phút, mã lỗi, thiết bị/AT trái quyền trong lượt chụp. [Chỉ mục ảnh](14-screenshots/screenshot-index.md) | Giới hạn bằng chứng, không kết luận sai nghiệp vụ |
| GAP-06 | Medium | Trạng thái route | App có route bảo vệ chủ yếu bằng API, ví dụ báo cáo gọi API khi bấm xem. Trang có thể cho thấy vỏ UI trước khi có 401/403. [Router](18-source-documents/apps/web/src/App.tsx) và [Reports UI](18-source-documents/apps/web/src/OperationalReports.tsx) | Đọc mã, không ghi nhận rò rỉ |
| GAP-07 | Low | Sai khác thời điểm tài liệu | Tài liệu acceptance gốc còn ghi D11 chờ Clarify, trong khi quyết định đã ghi trong spec F07 và UI/API được triển khai. [Nguồn](18-source-documents/docs/16-review-and-acceptance.md) · [F07](18-source-documents/specs/007-point-of-sale/spec.md) | Giữ nguyên bản sao và ghi ưu tiên bằng chứng |
| GAP-08 | Medium | Accessibility | Có ảnh hai viewport và test keyboard của AUTH. Chưa audit kỹ theo WCAG/screen reader/contrast trên mọi route. [Audit UI](13-current-ui-audit.md) | Cần kiểm chứng thêm |
| GAP-09 | Medium | Phạm vi nghiệm thu | NFR-01 chưa có bài đo 50 phiên và 10.000 đơn; nghiệm thu cuối và F11 ngoài đợt khảo sát. [NFR](18-source-documents/docs/06-non-functional-requirements.md) | Chờ |

Phạm vi kiểm tra gồm baseline/spec, decorator OpenAPI, component/interaction, ảnh demo và bộ hồi quy hiện có. Một mapping trong CSV ghi quan hệ thiết kế, không chứng minh endpoint đó đã chạy từ mỗi route liên kết. Các khoảng trống về độ sâu chi tiết request/response, xác minh từng hành động và dữ liệu lịch sử phải được kiểm tra trước khi dựa vào các giả định đó để thay giao diện.
