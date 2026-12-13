# Đặc tả UI mới — Công khai và xác thực

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-AUTH-001 — Đăng nhập hội viên

- **Route giữ nguyên:** `/dang-nhap`. **Quyền:** Công khai.
- **Vị trí mới:** Cổng hội viên.
- **Chức năng nguồn:** Điện thoại và mật khẩu. Sai định danh, sai cổng, giới hạn thử hoặc phiên bị thu hồi; liên kết đăng ký/cổng nội bộ/danh mục.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Header cửa hàng nhỏ + khối 2 cột 45/55: mảng thương hiệu xanh nhạt và form trắng tối đa 420px. H1 Đăng nhập hội viên, mô tả ngắn, form, nút chính, link đăng ký/danh mục, link nội bộ ở cuối. Không quảng cáo giả.

### Responsive fallback (tablet/mobile)
Một cột, logo trên, form 100% (padding 20), trường cao 48; không ép chia màn hình.

### Hành vi và ràng buộc
Số điện thoại (identifier, inputMode tel), mật khẩu, đăng nhập. Giữ portal customer và lỗi chung; không OTP/quên mật khẩu. 401/429 hiển thị cạnh form, Retry-After theo server nếu có; không phân biệt tài khoản tồn tại. Điều hướng theo role đã xác thực.

### Kiểm thử nghiệm thu màn hình
Sai cổng, sai mật khẩu, khóa, 5 lần lỗi/giới hạn, tab/Enter, phiên hết hạn; link đăng ký/công khai/nội bộ.

### Truy vết nghiệp vụ/API
FR liên quan: FR-AUTH-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/auth/csrf` | API-002 |
| `GET /api/auth/landing/{role}` | API-005 |
| `GET /api/auth/me` | API-004 |
| `POST /api/auth/login` | API-003 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-AUTH-002 — Đăng nhập nội bộ

- **Route giữ nguyên:** `/noi-bo/dang-nhap`. **Quyền:** Công khai.
- **Vị trí mới:** Cổng nội bộ.
- **Chức năng nguồn:** Username và mật khẩu. Điều hướng theo vai trò đã xác thực.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Khối form tối đa 420, nhận diện “Cổng nhân viên”; cùng theme nhưng bỏ trang trí mua sắm, đường dẫn về hội viên rõ.

### Responsive fallback (tablet/mobile)
Một cột, nhãn Tên đăng nhập, không hiển thị điện thoại.

### Hành vi và ràng buộc
Username và mật khẩu, portal staff; giữ case-insensitive và login error chung; không tự chọn vai trò. Không có đăng ký nhân viên công khai.

### Kiểm thử nghiệm thu màn hình
Sai cổng và cả 5 nhóm nội bộ; redirect đúng role, 429, session lock; keyboard.

### Truy vết nghiệp vụ/API
FR liên quan: FR-AUTH-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `GET /api/auth/csrf` | API-002 |
| `GET /api/auth/landing/{role}` | API-005 |
| `GET /api/auth/me` | API-004 |
| `POST /api/auth/login` | API-003 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-PUBLIC-001 — Danh mục

- **Route giữ nguyên:** `/danh-muc`. **Quyền:** Công khai.
- **Vị trí mới:** Header > Mua sắm.
- **Chức năng nguồn:** Tìm tên/SKU/mã vạch và chọn danh mục; xem giá và khả dụng; hội viên thêm giỏ.
- **Nguồn UI:** apps/web/src/Catalog.tsx.

### Bố cục desktop
Header 2 hàng: logo + tìm tên/SKU/mã vạch + tài khoản/giỏ theo role; hàng danh mục. Content max 1360; bộ lọc danh mục 220px bên trái, grid 3–4 cột. Card: placeholder danh mục, tên, đơn vị, giá nổi bật, khả dụng, thêm giỏ. Không banner sale giả.

### Responsive fallback (tablet/mobile)
Tìm kiếm trên đầu, danh mục dạng select/chip cuộn, grid 2 cột nếu đủ rộng, 1 cột nếu chữ dài; không cuộn ngang body.

### Hành vi và ràng buộc
GET danh mục/sản phẩm theo q, categoryId; submit tìm, bỏ lọc; click tên vào chi tiết. Guest chỉ đọc, CTA đăng nhập; CUSTOMER được thêm 1 qua POST và cập nhật giỏ. CASHIER catalog chỉ đọc. Hết hàng disable, không suy diễn số tồn giữ. Không thêm ảnh URL vào schema.

### Kiểm thử nghiệm thu màn hình
Tìm theo tên/SKU/barcode, lọc, rỗng/lỗi/tải; thêm vào giỏ, khách không ghi, giá/khả dụng đúng, sản phẩm ngừng không bán mới.

### Truy vết nghiệp vụ/API
FR liên quan: FR-CART-01, FR-PRD-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `DELETE /api/sales/cart/items/{productId}` | API-043 |
| `GET /api/catalog/categories` | API-010 |
| `GET /api/catalog/products` | API-011 |
| `GET /api/catalog/products/{id}` | API-012 |
| `GET /api/sales/cart` | API-039 |
| `GET /api/sales/cart/offers` | API-040 |
| `POST /api/sales/cart/items/{productId}` | API-041 |
| `PUT /api/sales/cart/items/{productId}` | API-042 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-PUBLIC-002 — Đăng ký

- **Route giữ nguyên:** `/dang-ky`. **Quyền:** Công khai.
- **Vị trí mới:** Cổng hội viên > Đăng ký.
- **Chức năng nguồn:** Họ tên, số điện thoại, mật khẩu bắt buộc. Số trùng bị từ chối; thành công về cổng hội viên.
- **Nguồn UI:** apps/web/src/Membership.tsx.

### Bố cục desktop
Card form 440px với lời dẫn hội viên, breadcrumb về mua sắm. 3 trường có label rõ và nút Tạo tài khoản; link đăng nhập.

### Responsive fallback (tablet/mobile)
Form full width, bàn phím tel/password, không footer che nút.

### Hành vi và ràng buộc
name, mobile, password 15–64; chuẩn hóa theo API, trùng số lỗi; không yêu cầu email/ngày sinh lúc đăng ký, không tuyên bố số đã xác minh. Thành công về /dang-nhap, không tự đăng nhập nếu backend không làm.

### Kiểm thử nghiệm thu màn hình
Trùng số, sai format, password yếu/ngắn, thành công ví 0 và login; không tạo role nhân viên.

### Truy vết nghiệp vụ/API
FR liên quan: FR-MEM-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `POST /api/members/register` | API-022 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.

## SCR-PUBLIC-003 — Chi tiết sản phẩm

- **Route giữ nguyên:** `/danh-muc/:id`. **Quyền:** Công khai.
- **Vị trí mới:** Danh mục > Chi tiết sản phẩm.
- **Chức năng nguồn:** SKU, mã vạch, đơn vị, giá, khả dụng. Chỉ khách đã xác thực có thêm giỏ.
- **Nguồn UI:** apps/web/src/Catalog.tsx.

### Bố cục desktop
Breadcrumb, khối minh họa danh mục 35% và thông tin 65%: tên, giá, đơn vị, SKU, mã vạch, khả dụng. CTA phù hợp role; link về danh mục.

### Responsive fallback (tablet/mobile)
Placeholder nhỏ trên, nội dung trước, CTA dưới có chừa safe area.

### Hành vi và ràng buộc
GET /catalog/products/{id}; CUSTOMER thêm 1 đúng item; guest đăng nhập, cashier chỉ tra cứu. ID không tồn tại/ngừng bán hiển thị lỗi và lối về. Không thêm ảnh/khuyến mãi/tồn kho suy đoán.

### Kiểm thử nghiệm thu màn hình
Deep link đúng ID, lỗi 404, hết hàng, guest và hội viên, thêm đúng sản phẩm.

### Truy vết nghiệp vụ/API
FR liên quan: FR-CART-01, FR-PRD-01.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `DELETE /api/sales/cart/items/{productId}` | API-043 |
| `GET /api/catalog/categories` | API-010 |
| `GET /api/catalog/products` | API-011 |
| `GET /api/catalog/products/{id}` | API-012 |
| `GET /api/sales/cart` | API-039 |
| `GET /api/sales/cart/offers` | API-040 |
| `POST /api/sales/cart/items/{productId}` | API-041 |
| `PUT /api/sales/cart/items/{productId}` | API-042 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
