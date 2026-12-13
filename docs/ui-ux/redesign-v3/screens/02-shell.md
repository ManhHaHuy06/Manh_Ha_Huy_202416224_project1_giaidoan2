# Đặc tả màn hình — 02-shell

Quyết định thiết kế V3. API và quyền lấy từ handoff; API trong bảng là thao tác trực tiếp hoặc hỗ trợ ghi rõ. `PENDING` cho đến khi Codex chạy xác minh.

## SCR-CUSTOMER-001 · Route xác minh tài khoản (không phải dashboard) (CUSTOMER)

**Route:** `/khu-vuc/CUSTOMER`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Chỉ skeleton hoặc thông báo lỗi trong lúc xác minh; không render trang chứa card lối tắt. Shell đích có tên người dùng duy nhất trong menu tài khoản.

### Luồng hiển thị và thao tác

Giữ route legacy, gọi auth.landing(role) để kiểm quyền rồi replace sang `/danh-muc`. Không redirect trước khi server xác nhận; direct URL role sai bị từ chối. Đổi mật khẩu/đăng xuất chuyển vào menu tài khoản trên mọi màn hình xác thực.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xác minh landing | Phiên đúng role | API-005 `GET /api/auth/landing/{role}`; role | replace /danh-muc |
| Menu → Đổi mật khẩu | Đã xác thực | API-009 `POST /api/auth/password`; currentPassword,newPassword (15–64) | Thành công về đúng cổng, thu hồi tất cả phiên; lỗi giữ form |
| Menu → Đăng xuất | Đã xác thực | API-008 `POST /api/auth/logout`; Không payload nghiệp vụ | Đúng cổng, chỉ hủy phiên hiện tại |
| Hoạt động phiên | Tương tác thật | API-007 `POST /api/auth/activity`; Theo client hiện có | Không dùng polling để kéo dài idle |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Không còn trang landing rỗng; mở trực tiếp route legacy vẫn kiểm quyền; đổi mật khẩu trên workspace; đăng xuất đúng cổng.

---

## SCR-CASHIER-001 · Route xác minh tài khoản (không phải dashboard) (CASHIER)

**Route:** `/khu-vuc/CASHIER`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Chỉ skeleton hoặc thông báo lỗi trong lúc xác minh; không render trang chứa card lối tắt. Shell đích có tên người dùng duy nhất trong menu tài khoản.

### Luồng hiển thị và thao tác

Giữ route legacy, gọi auth.landing(role) để kiểm quyền rồi replace sang `/ban-tai-quay`. Không redirect trước khi server xác nhận; direct URL role sai bị từ chối. Đổi mật khẩu/đăng xuất chuyển vào menu tài khoản trên mọi màn hình xác thực.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xác minh landing | Phiên đúng role | API-005 `GET /api/auth/landing/{role}`; role | replace /ban-tai-quay |
| Menu → Đổi mật khẩu | Đã xác thực | API-009 `POST /api/auth/password`; currentPassword,newPassword (15–64) | Thành công về đúng cổng, thu hồi tất cả phiên; lỗi giữ form |
| Menu → Đăng xuất | Đã xác thực | API-008 `POST /api/auth/logout`; Không payload nghiệp vụ | Đúng cổng, chỉ hủy phiên hiện tại |
| Hoạt động phiên | Tương tác thật | API-007 `POST /api/auth/activity`; Theo client hiện có | Không dùng polling để kéo dài idle |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Không còn trang landing rỗng; mở trực tiếp route legacy vẫn kiểm quyền; đổi mật khẩu trên workspace; đăng xuất đúng cổng.

---

## SCR-INVENTORY-001 · Route xác minh tài khoản (không phải dashboard) (INVENTORY_STAFF)

**Route:** `/khu-vuc/INVENTORY_STAFF`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Chỉ skeleton hoặc thông báo lỗi trong lúc xác minh; không render trang chứa card lối tắt. Shell đích có tên người dùng duy nhất trong menu tài khoản.

### Luồng hiển thị và thao tác

Giữ route legacy, gọi auth.landing(role) để kiểm quyền rồi replace sang `/ton-kho`. Không redirect trước khi server xác nhận; direct URL role sai bị từ chối. Đổi mật khẩu/đăng xuất chuyển vào menu tài khoản trên mọi màn hình xác thực.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xác minh landing | Phiên đúng role | API-005 `GET /api/auth/landing/{role}`; role | replace /ton-kho |
| Menu → Đổi mật khẩu | Đã xác thực | API-009 `POST /api/auth/password`; currentPassword,newPassword (15–64) | Thành công về đúng cổng, thu hồi tất cả phiên; lỗi giữ form |
| Menu → Đăng xuất | Đã xác thực | API-008 `POST /api/auth/logout`; Không payload nghiệp vụ | Đúng cổng, chỉ hủy phiên hiện tại |
| Hoạt động phiên | Tương tác thật | API-007 `POST /api/auth/activity`; Theo client hiện có | Không dùng polling để kéo dài idle |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Không còn trang landing rỗng; mở trực tiếp route legacy vẫn kiểm quyền; đổi mật khẩu trên workspace; đăng xuất đúng cổng.

---

## SCR-DELIVERY-001 · Route xác minh tài khoản (không phải dashboard) (DELIVERY_STAFF)

**Route:** `/khu-vuc/DELIVERY_STAFF`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Chỉ skeleton hoặc thông báo lỗi trong lúc xác minh; không render trang chứa card lối tắt. Shell đích có tên người dùng duy nhất trong menu tài khoản.

### Luồng hiển thị và thao tác

Giữ route legacy, gọi auth.landing(role) để kiểm quyền rồi replace sang `/giao-hang`. Không redirect trước khi server xác nhận; direct URL role sai bị từ chối. Đổi mật khẩu/đăng xuất chuyển vào menu tài khoản trên mọi màn hình xác thực.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xác minh landing | Phiên đúng role | API-005 `GET /api/auth/landing/{role}`; role | replace /giao-hang |
| Menu → Đổi mật khẩu | Đã xác thực | API-009 `POST /api/auth/password`; currentPassword,newPassword (15–64) | Thành công về đúng cổng, thu hồi tất cả phiên; lỗi giữ form |
| Menu → Đăng xuất | Đã xác thực | API-008 `POST /api/auth/logout`; Không payload nghiệp vụ | Đúng cổng, chỉ hủy phiên hiện tại |
| Hoạt động phiên | Tương tác thật | API-007 `POST /api/auth/activity`; Theo client hiện có | Không dùng polling để kéo dài idle |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Không còn trang landing rỗng; mở trực tiếp route legacy vẫn kiểm quyền; đổi mật khẩu trên workspace; đăng xuất đúng cổng.

---

## SCR-SUPPORT-001 · Route xác minh tài khoản (không phải dashboard) (SUPPORT_STAFF)

**Route:** `/khu-vuc/SUPPORT_STAFF`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Chỉ skeleton hoặc thông báo lỗi trong lúc xác minh; không render trang chứa card lối tắt. Shell đích có tên người dùng duy nhất trong menu tài khoản.

### Luồng hiển thị và thao tác

Giữ route legacy, gọi auth.landing(role) để kiểm quyền rồi replace sang `/ho-tro`. Không redirect trước khi server xác nhận; direct URL role sai bị từ chối. Đổi mật khẩu/đăng xuất chuyển vào menu tài khoản trên mọi màn hình xác thực.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xác minh landing | Phiên đúng role | API-005 `GET /api/auth/landing/{role}`; role | replace /ho-tro |
| Menu → Đổi mật khẩu | Đã xác thực | API-009 `POST /api/auth/password`; currentPassword,newPassword (15–64) | Thành công về đúng cổng, thu hồi tất cả phiên; lỗi giữ form |
| Menu → Đăng xuất | Đã xác thực | API-008 `POST /api/auth/logout`; Không payload nghiệp vụ | Đúng cổng, chỉ hủy phiên hiện tại |
| Hoạt động phiên | Tương tác thật | API-007 `POST /api/auth/activity`; Theo client hiện có | Không dùng polling để kéo dài idle |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Không còn trang landing rỗng; mở trực tiếp route legacy vẫn kiểm quyền; đổi mật khẩu trên workspace; đăng xuất đúng cổng.

---

## SCR-MANAGER-001 · Route xác minh tài khoản (không phải dashboard) (SUPPORT_MANAGER)

**Route:** `/khu-vuc/SUPPORT_MANAGER`. **Nguồn:** [apps/web/src/App.tsx](18-source-documents/apps/web/src/App.tsx).

### Bố trí cố định trên desktop

Chỉ skeleton hoặc thông báo lỗi trong lúc xác minh; không render trang chứa card lối tắt. Shell đích có tên người dùng duy nhất trong menu tài khoản.

### Luồng hiển thị và thao tác

Giữ route legacy, gọi auth.landing(role) để kiểm quyền rồi replace sang `/bao-cao`. Không redirect trước khi server xác nhận; direct URL role sai bị từ chối. Đổi mật khẩu/đăng xuất chuyển vào menu tài khoản trên mọi màn hình xác thực.

### Bảng hợp đồng thao tác

| Vị trí / thao tác | Điều kiện | API thực tế / dữ liệu | Kết quả hiển thị và đồng bộ |
|---|---|---|---|
| Xác minh landing | Phiên đúng role | API-005 `GET /api/auth/landing/{role}`; role | replace /bao-cao |
| Menu → Đổi mật khẩu | Đã xác thực | API-009 `POST /api/auth/password`; currentPassword,newPassword (15–64) | Thành công về đúng cổng, thu hồi tất cả phiên; lỗi giữ form |
| Menu → Đăng xuất | Đã xác thực | API-008 `POST /api/auth/logout`; Không payload nghiệp vụ | Đúng cổng, chỉ hủy phiên hiện tại |
| Hoạt động phiên | Tương tác thật | API-007 `POST /api/auth/activity`; Theo client hiện có | Không dùng polling để kéo dài idle |

### Nghiệm thu riêng

Toàn bộ shell: chờ xác thực, menu đúng role, focus rõ, lỗi 401 về đúng cổng, 403/404 không render dữ liệu, không đổi quyền khi reload/back. Không còn trang landing rỗng; mở trực tiếp route legacy vẫn kiểm quyền; đổi mật khẩu trên workspace; đăng xuất đúng cổng.

---
