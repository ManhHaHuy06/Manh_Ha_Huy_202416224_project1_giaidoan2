# Feature Specification: F03 — Inventory & Catalog

**Feature Branch**: codex/003-inventory-catalog
**Created**: 2026-12-13
**Status**: Draft
**Input**: Baseline V1.1, F03 V1.1 roadmap and F01 already integrated.

## Clarifications

### Session 2026-12-13

- Q: Danh mục có sản phẩm đang bán xử lý thế nào khi được yêu cầu ngừng? → A: Theo UC-INV-01, từ chối yêu cầu và yêu cầu ngừng các sản phẩm đang bán trước. Giữ lịch sử sản phẩm và biến động.
- Q: F03 kiểm chứng xuất bán tự động và snapshot đơn hàng khi nào? → A: F03 thực thi các bất biến tồn kho và quyền thao tác. Xuất bán từ hoàn thành đơn và snapshot giá đơn cần dependency F05/F06/F07. Không đánh dấu các ca phụ thuộc là đã chạy ở F03.

Hai kết luận trên lấy từ UC-INV-01, BR-INV-01, BR-PRD-01 và roadmap. Không có mâu thuẫn nghiệp vụ cần hỏi thêm cho F03. F02 đang Clarify D07 và không phải phụ thuộc của F03.

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Quản lý danh mục, hàng hóa và giá (P1)

- Given nhân viên kho hợp lệ, when tạo hoặc sửa tên/trạng thái danh mục, then lưu đúng thay đổi. Trùng mã hoặc ngừng khi còn sản phẩm đang bán bị từ chối. AT-INV-01.
- Given danh mục hợp lệ, when tạo hoặc chỉnh sửa sản phẩm với SKU, mã vạch, tên, đơn vị nguyên, giá VNĐ nguyên, trạng thái và ngưỡng riêng, then lưu và từ chối mã đã dùng, ngưỡng âm, đơn vị không hợp lệ. AT-INV-02.
- Given sản phẩm tồn tại, when nhập giá hợp lệ, then giá mới áp dụng cho tra cứu và có mốc thay đổi. Các đơn cũ giữ snapshot, kiểm chứng khi có đơn thật. AT-INV-03.

### User Story 2 — Kiểm soát tồn (P1)

- Given sản phẩm có tồn ghi sổ và lượng giữ, when bổ sung hoặc điều chỉnh tăng/giảm với lý do, then cập nhật số nguyên và ghi người, thời điểm, lượng và lý do. Số còn lại dưới lượng giữ hoặc thiếu lý do bị từ chối mà không ghi biến động. AT-INV-04, E2E-15.
- Given tồn khả dụng bằng tồn ghi sổ trừ tồn giữ, when xem tồn hoặc lịch sử, then hiển thị đúng ba số và cảnh báo tại trang khi khả dụng bằng hoặc dưới ngưỡng. AT-INV-05, E2E-27.
- Given hai nhân viên điều chỉnh đồng thời, when hai chỉ thị riêng lẻ hợp lệ nhưng tổng cộng vượt số khả dụng, then tối đa các thay đổi còn trong giới hạn được commit.

### User Story 3 — Tìm sản phẩm đang bán (P1)

- Given danh sách có sản phẩm đang bán và sản phẩm ngừng bán, when công chúng hoặc thu ngân tìm theo tên, SKU, mã vạch hoặc lọc danh mục, then chỉ trả mục đang bán phù hợp, gồm thông tin công khai và tồn khả dụng. Xem chi tiết một sản phẩm ngừng bán qua đường dẫn trực tiếp bị từ chối. AT-PRD-01.
- Given người không có vai trò INVENTORY_STAFF, when gọi trực tiếp API quản lý danh mục, giá, tồn hoặc lịch sử, then bị từ chối dù có thể xem dữ liệu công khai.

### Edge Cases

Số âm, số thập phân, mã trùng, danh mục đã ngừng, lý do trống, ngưỡng bằng tồn và cạnh tranh cập nhật. Lịch sử không có biến động hiển thị rỗng. Danh sách công khai không trả tồn ghi sổ, tồn giữ, audit hoặc thông tin nội bộ.

## Requirements *(mandatory)*

| FR | Phạm vi | BR | UC | AT |
| --- | --- | --- | --- | --- |
| FR-INV-01 | Tạo/sửa danh mục và trạng thái | BR-INV-01 | UC-INV-01 | AT-INV-01 |
| FR-INV-02 | Tạo/sửa dữ liệu sản phẩm, SKU và mã vạch duy nhất | BR-INV-01 | UC-INV-02 | AT-INV-02 |
| FR-INV-03 | Cập nhật giá hợp lệ và ghi thời điểm | BR-INV-01 | UC-INV-03 | AT-INV-03 |
| FR-INV-04 | Bổ sung/điều chỉnh nguyên tử có lý do, xuất bán do hệ thống hoàn thành đơn | BR-INV-01 | UC-INV-04 | AT-INV-04 |
| FR-INV-05 | Tồn ghi sổ, giữ, khả dụng, biến động và cảnh báo | BR-INV-01 | UC-INV-05 | AT-INV-05 |
| FR-PRD-01 | Tìm kiếm và chi tiết sản phẩm đang bán | BR-PRD-01 | UC-PRD-01 | AT-PRD-01 |

NFR-03/04/06/07/09/11/12 áp dụng. NFR-01 cho phép xác minh mục tiêu tra cứu khi môi trường đo và dữ liệu theo Baseline được thống nhất.

### Key Entities

Danh mục, sản phẩm, tồn ghi sổ, lượng giữ, biến động tồn và lịch sử giá. Tồn ghi sổ ≥ giữ ≥ 0. Khi ngừng bán, lịch sử vẫn truy vết được.

## Success Criteria *(mandatory)*

- SC-01: Chạy AT-INV-01–03, xác minh sai vai trò, trùng định danh, và giá chính xác. Ca snapshot đơn cũ có mốc kiểm chứng F05.
- SC-02: Chạy AT-INV-04/05, E2E-15, E2E-27 trên nền PostgreSQL thật và thêm ca hai cập nhật cạnh tranh.
- SC-03: Chạy AT-PRD-01 cho tìm tên/SKU/mã vạch, lọc danh mục, chi tiết và từ chối hàng ngừng bán.
- SC-04: Build, phân quyền và hồi quy AUTH đạt. Trang công khai và kho không chứa nút nghiệp vụ bán hàng chưa triển khai.

## Assumptions

F01 đã tích hợp. Báo cáo, giao dịch mua, nhà cung cấp và kho nhiều chi nhánh không thuộc F03. Bất biến tồn áp dụng ngay và giữ hàng thật/tiêu thụ hàng được nối khi feature bán hàng thực hiện transaction tương ứng.

[Quy tắc](../../docs/04-business-rules.md) · [Ma trận quyền](../../docs/11-permission-matrix.md) · [Mô hình và truy vết UML](../../docs/uml/traceability.md) · [E2E](../../docs/16-review-and-acceptance.md)
