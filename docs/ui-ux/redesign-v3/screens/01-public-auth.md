# Đặc tả màn hình — 01-public-auth

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-AUTH-001 · Đăng nhập hội viên (PUBLIC)

**Route:** `/dang-nhap`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Trang 2 vùng: trái nhận diện thương hiệu 40%, phải form rộng 400–440px căn giữa; nhãn rõ, 1 CTA. Không sidebar nghiệp vụ khi chưa xác thực.

### Luồng hiển thị và thao tác

Nhập định danh và mật khẩu → xác thực đúng portal → landing xác minh role → redirect workspace. Không hiện màn hình card trung gian. Link chuyển cổng nằm dưới form; cổng hội viên có đăng ký và danh mục.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Đăng nhập | Form hợp lệ | API-002 `GET /api/auth/csrf`; API-003 `POST /api/auth/login`; API-005 `GET /api/auth/landing/{role}`; API-004 `GET /api/auth/me`; portal=customer, identifier, password | Đích theo role server; lỗi chung, 429, giữ định danh; không lưu mật khẩu |
| Chuyển cổng / danh mục / đăng ký | Link theo portal | Không gọi API (UI); route | Đúng màn hình |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Kiểm tra sai cổng, khóa, giới hạn thử, 30 phút/8 giờ theo spec.

---

## SCR-AUTH-002 · Đăng nhập nội bộ (PUBLIC)

**Route:** `/noi-bo/dang-nhap`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Trang 2 vùng: trái nhận diện thương hiệu 40%, phải form rộng 400–440px căn giữa; nhãn rõ, 1 CTA. Không sidebar nghiệp vụ khi chưa xác thực.

### Luồng hiển thị và thao tác

Nhập định danh và mật khẩu → xác thực đúng portal → landing xác minh role → redirect workspace. Không hiện màn hình card trung gian. Link chuyển cổng nằm dưới form; cổng hội viên có đăng ký và danh mục.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Đăng nhập | Form hợp lệ | API-002 `GET /api/auth/csrf`; API-003 `POST /api/auth/login`; API-005 `GET /api/auth/landing/{role}`; API-004 `GET /api/auth/me`; portal=staff, identifier, password | Đích theo role server; lỗi chung, 429, giữ định danh; không lưu mật khẩu |
| Chuyển cổng / danh mục / đăng ký | Link theo portal | Không gọi API (UI); route | Đúng màn hình |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Kiểm tra sai cổng, khóa, giới hạn thử, 30 phút/8 giờ theo spec.

---

## SCR-PUBLIC-002 · Đăng ký (PUBLIC)

**Route:** `/dang-ky`. **Nguồn:** [apps/web/src/Membership.tsx](18-source-documents/apps/web/src/Membership.tsx).

### Bố trí cố định trên desktop

Header storefront; form 460px giữa trang; 3 trường theo thứ tự tên, điện thoại, mật khẩu; CTA Tạo tài khoản; link Đăng nhập.

### Luồng hiển thị và thao tác

Không yêu cầu OTP, xác thực số hay email. Thành công quay cổng hội viên, không tự đăng nhập.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tạo tài khoản | Họ tên, điện thoại, mật khẩu hợp lệ | API-022 `POST /api/members/register`; name,mobile,password | Đăng nhập; lỗi số trùng/validation tại form |

### Nghiệm thu riêng

Đăng ký thành công, số trùng, mật khẩu sai chính sách; không thêm trường bắt buộc.

---

## SCR-PUBLIC-001 · Danh mục mua sắm (PUBLIC / CUSTOMER / CASHIER đọc)

**Route:** `/danh-muc`. **Nguồn:** [apps/web/src/Catalog.tsx](18-source-documents/apps/web/src/Catalog.tsx).

### Bố trí cố định trên desktop

Header thương mại: logo, tìm kiếm, tài khoản/giỏ theo role. Thanh lọc ngang: q và danh mục. Lưới 4 cột tại 1440, 3 cột tại 1280; mỗi thẻ tên, giá/đơn vị, khả dụng, SKU/mã vạch có thể vào chi tiết. Không banner lớn chiếm màn hình.

### Luồng hiển thị và thao tác

Khách xem không cần phiên; CUSTOMER thêm giỏ, CASHIER chỉ đọc và giữ đường về POS. Hết hàng không thêm; không dùng số tồn giả. Tìm kiếm giữ bộ lọc khi quay lại danh mục.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải / tìm sản phẩm | Công khai | API-010 `GET /api/catalog/categories`; API-011 `GET /api/catalog/products`; q,categoryId | Chi tiết hoặc kết quả; empty không trùng error |
| Thêm giỏ | CUSTOMER, available >=1 | API-041 `POST /api/sales/cart/items/{productId}`; quantity:1, productId | Thông báo thành công; cập nhật giỏ từ server nếu hiển thị số lượng |
| Xem chi tiết / giỏ | Giỏ chỉ CUSTOMER | Không gọi API (UI); route | Đến chi tiết / giỏ; không mở quyền |

### Nghiệm thu riêng

Guest không thêm; hội viên thêm; hết hàng; tìm tên/SKU/mã vạch; 404; không dùng URL để vượt quyền.

---

## SCR-PUBLIC-003 · Chi tiết sản phẩm (PUBLIC / CUSTOMER / CASHIER đọc)

**Route:** `/danh-muc/:id`. **Nguồn:** [apps/web/src/Catalog.tsx](18-source-documents/apps/web/src/Catalog.tsx).

### Bố trí cố định trên desktop

Header thương mại: logo, tìm kiếm, tài khoản/giỏ theo role. Breadcrumb → vùng minh họa danh mục nhỏ bên trái, tên/giá/đơn vị/khả dụng/SKU/mã vạch và CTA bên phải; không ảnh sản phẩm giả.

### Luồng hiển thị và thao tác

Khách xem không cần phiên; CUSTOMER thêm giỏ, CASHIER chỉ đọc và giữ đường về POS. Hết hàng không thêm; không dùng số tồn giả. Tìm kiếm giữ bộ lọc khi quay lại danh mục.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Tải / tìm sản phẩm | Công khai | API-012 `GET /api/catalog/products/{id}`; id | Chi tiết hoặc kết quả; empty không trùng error |
| Thêm giỏ | CUSTOMER, available >=1 | API-041 `POST /api/sales/cart/items/{productId}`; quantity:1, productId | Thông báo thành công; cập nhật giỏ từ server nếu hiển thị số lượng |
| Xem chi tiết / giỏ | Giỏ chỉ CUSTOMER | Không gọi API (UI); route | Đến chi tiết / giỏ; không mở quyền |

### Nghiệm thu riêng

Guest không thêm; hội viên thêm; hết hàng; tìm tên/SKU/mã vạch; 404; không dùng URL để vượt quyền.

---
