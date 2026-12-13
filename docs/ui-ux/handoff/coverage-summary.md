# Kiểm tra chéo độ bao phủ

| Feature sở hữu FR | FR | Endpoint thuộc module | Màn hình liên quan | Bộ kiểm thử theo feature |
| --- | --- | --- | --- | --- |
| F01 | 3 | 9 | 8 | [Jest/Supertest](18-source-documents/apps/api/test/auth.test.ts) · [Playwright](18-source-documents/tests/e2e/auth.spec.ts) |
| F02 | 8 | 13 | 4 | [Jest/Supertest](18-source-documents/apps/api/test/membership.test.ts) · [Playwright](18-source-documents/tests/e2e/membership.spec.ts) |
| F03 | 6 | 12 | 3 | [Jest/Supertest](18-source-documents/apps/api/test/inventory.test.ts) · [Playwright](18-source-documents/tests/e2e/inventory.spec.ts) |
| F04 | 2 | 4 | 4 | [Jest/Supertest](18-source-documents/apps/api/test/promotion.test.ts) · [Playwright](18-source-documents/tests/e2e/promotion.spec.ts) |
| F05 | 12 | 11 | 8 | [Jest/Supertest](18-source-documents/apps/api/test/sales.test.ts) · [Playwright](18-source-documents/tests/e2e/sales.spec.ts) |
| F06 | 6 | 8 | 1 | [Jest/Supertest](18-source-documents/apps/api/test/delivery.test.ts) · [Playwright](18-source-documents/tests/e2e/delivery.spec.ts) |
| F07 | 3 | 7 | 2 | [Jest/Supertest](18-source-documents/apps/api/test/pos.test.ts) · [Playwright](18-source-documents/tests/e2e/pos.spec.ts) |
| F08 | 7 | 12 | 1 | [Jest/Supertest](18-source-documents/apps/api/test/support.test.ts) · [Playwright](18-source-documents/tests/e2e/support.spec.ts) |
| F09 | 3 | 4 | 5 | [Jest/Supertest](18-source-documents/apps/api/test/reviews.test.ts) · [Playwright](18-source-documents/tests/e2e/reviews.spec.ts) |
| F10 | 4 | 1 | 1 | [Jest/Supertest](18-source-documents/apps/api/test/reports.test.ts) · [Playwright](18-source-documents/tests/e2e/reports.spec.ts) |

| Vai trò/trạng thái | Biến thể màn hình khai báo | Screenshot |
| --- | --- | --- |
| CUSTOMER | 9 | 40 |
| CASHIER | 4 | 12 |
| INVENTORY_STAFF | 2 | 6 |
| DELIVERY_STAFF | 2 | 10 |
| SUPPORT_STAFF | 4 | 10 |
| SUPPORT_MANAGER | 7 | 16 |
| Công khai | 5 | 10 |

Ranh giới thống kê: 23 khai báo route gồm wildcard, 27 biến thể màn hình trang, 3 xác nhận Popconfirm, 81 cặp method–path nghiệp vụ/kỹ thuật trong OpenAPI, 2 kỹ thuật trực tiếp, 3 chưa tìm thấy lượt gọi frontend trực tiếp, 78 phục vụ UI hoặc phụ trợ theo đối chiếu mã. Swagger docs JSON là endpoint tài liệu của framework ngoài tập decorator. API trong ảnh gồm 41 cặp method–path quan sát đã chuẩn hóa UUID; route tham số khác nhau có thể trùng mặt chức năng. Có 108 vị trí điều khiển hành động theo quét JSX theo dòng, index AST gồm cả form/select/link. Phân biệt khai báo và các biến thể điều kiện thực tế.

54/54 FR có màn hình liên quan (tác vụ nền ánh xạ đến nơi người dùng thấy kết quả), 54/54 có liên hệ API, 0/54 FR có mã FR xuất hiện trực tiếp trong source test. Các test còn lại có thể dùng mã E2E hoặc mô tả hành vi. Ánh xạ theo suite có 54/54, không chứng minh đủ assertion. 34 E2E baseline, 69 khai báo test phát hiện tĩnh, 20 Playwright chạy đạt trong khảo sát. Có 104 ảnh, 8 phát hiện UI và 9 khoảng trống ghi nhận.

[Nguồn số liệu](coverage-counts.json) · [Ma trận CSV](09-screen-function-api-matrix.csv) · [Kiểm thử](12-testing-inventory.md) · [Khoảng trống](17-coverage-gaps.md).
