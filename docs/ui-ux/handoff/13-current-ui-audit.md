# Khảo sát UI hiện tại

## Runtime được xác minh

Ngày 2026-12-13, mốc nguồn Git 7cba5b5. Windows 11, Chromium qua Google Chrome, Docker Compose demo ở loopback 8087, PostgreSQL 17. Health trả 200 với status ok; OpenAPI trả 3.0.0. API, web, DB healthy và worker đang chạy theo Compose. Kiểm thử trình duyệt mới nhất của đợt khảo sát đạt 20/20 trong 33,2 giây, gồm đăng nhập sáu vai trò, viewport AUTH, đặt/hủy/hoàn, kho, POS, hỗ trợ, đánh giá và báo cáo. Snapshot image Compose có cùng mã ứng dụng F01–F10 đã nghiệm thu theo hồ sơ, chưa kiểm tra nhãn build SHA trong container. 12 migrations là bằng chứng CI tại mốc Git; không chạy lại migration trên DB demo để khảo sát.

- Dữ liệu ảnh là demo/synthetic sẵn có hoặc được tạo qua UI/API của bộ test. Không truy cập production.
- Ảnh desktop 1440×900 và mobile 390×844 dùng Chrome. Giá trị scrollWidth ở [bằng chứng JSON](14-screenshots/runtime-evidence.json) ghi theo trang lúc chụp. Độ tương phản, screen reader và keyboard cho từng trang chưa được đo hoàn chỉnh. Kiểm thử AUTH có kiểm tra Tab ở ba viewport.
- [Chỉ mục ảnh](14-screenshots/screenshot-index.md) · [Trạng thái Compose](08-api-contracts/runtime-services.json) · [CI trước khảo sát](18-source-documents/docs/development-progress.md).

## Phát hiện có bằng chứng

| ID | Mức | Screen | Loại | Hành vi và ảnh hưởng | Bằng chứng |
| --- | --- | --- | --- | --- | --- |
| UI-01 | High | SCR-CASHIER-002 | Khả dụng | Trang bán, lần thu và hóa đơn dùng cùng luồng cuộn dọc. Mobile có hàng chục nút lần thu và hóa đơn, khiến truy xuất lại giao dịch tốn cuộn. | [POS mobile](14-screenshots/cashier/SCR-CASHIER-002-initial-390.png) · [Component](18-source-documents/apps/web/src/PointOfSale.tsx) |
| UI-02 | Medium | SCR-MANAGER-001 | Điều hướng | Liên kết báo cáo, ưu đãi, tra cứu và thao tác tài khoản cùng cụm liên kết phẳng. Trên mobile nút đăng xuất cùng cụm với link nghiệp vụ. | [Ảnh](14-screenshots/manager/SCR-MANAGER-001-initial-390.png) |
| UI-03 | Medium | SCR-CASHIER-001/002, SCR-DELIVERY-001/002 | Kiến trúc thông tin | Cặp landing/chức năng có cùng tiêu đề nhưng khác mục đích. Tên trang đơn lẻ khó cho biết đang ở bước vận hành hay chọn chức năng. | [Landing giao](14-screenshots/delivery/SCR-DELIVERY-001-initial-390.png) · [Vận hành giao](14-screenshots/delivery/SCR-DELIVERY-002-initial-390.png) |
| UI-04 | Medium | SCR-MANAGER-002 | Mật độ thông tin | M01–M28 dùng nhiều thẻ và các chỉ số đôi có thẻ riêng. Trên mobile phải cuộn qua nhiều nhóm để so sánh, và thiếu ngày của hồ sơ cũ cần giữ chú thích. | [Ảnh](14-screenshots/manager/SCR-MANAGER-002-initial-390.png) · [UI](18-source-documents/apps/web/src/OperationalReports.tsx) |
| UI-05 | Medium | SCR-INVENTORY-002 | Tác vụ lặp | Trang kho đặt điều hướng, danh mục, sản phẩm và tác vụ tồn trong cùng ngữ cảnh cuộn. Kiểm tra tên/giá và thao tác tồn phải phân biệt theo section. | [Ảnh](14-screenshots/inventory/SCR-INVENTORY-002-initial-390.png) |
| UI-06 | Medium | SCR-SHARED-004 | Khả năng tìm thấy | Phản hồi là link trong trang Hỗ trợ, không xuất hiện trực tiếp trong cụm link landing; cần biết điểm vào theo vai trò. | [Hỗ trợ quản lý](14-screenshots/manager/SCR-SHARED-002-initial-390.png) · [App](18-source-documents/apps/web/src/App.tsx) |
| UI-07 | Low | SCR-AUTH-001/002 | Hệ thống trình bày | Hai cổng dùng chung cấu trúc, liên kết chuyển cổng cùng kiểu link chung. Cần bảo toàn khác biệt định danh và lỗi theo cổng khi thay biểu mẫu. | [Hội viên](14-screenshots/public-authentication/SCR-AUTH-001-initial-390.png) · [Nội bộ](14-screenshots/public-authentication/SCR-AUTH-002-initial-390.png) |
| UI-08 | Medium | SCR-SHARED-002 | Phản hồi chậm | CustomerSupport poll mỗi 1,5 giây. Hai tab không cập nhật đồng thời; CI từng hết hạn chờ giao diện dù luồng hiện có chạy đạt trong khảo sát. | [Nguồn](18-source-documents/apps/web/src/CustomerSupport.tsx) · [Test](18-source-documents/tests/e2e/support.spec.ts) |

Phát hiện UI-01 đến UI-07 thuộc khả dụng/thẩm mỹ. UI-08 ghi nhận độ trễ, chưa tái hiện lỗi chức năng trong đợt này. Không phát hiện lỗi Critical trong phạm vi đã thao tác, không suy rộng sang toàn bộ trạng thái hoặc mọi vai trò sai quyền.
