# 03 — Information Architecture & Navigation

## 1. Quy tắc

Giữ các route hiện có trong App.tsx (bao gồm landing param và wildcard); tabs có thể dùng state hoặc query UI không làm đổi API contract. Link có route thật; không thêm dead link hoặc menu role khác. Có thể đưa form đổi mật khẩu vào account menu chung và vẫn giữ khả năng truy cập từ mọi landing. Login/redirect giữ hành vi hiện tại, không tự chuyển portal dựa trên chuỗi URL chưa xác thực. Đọc role từ server và kiểm tra route trước khi render dữ liệu/hành động bảo vệ; client guard là lớp UX, backend vẫn bảo vệ. Hạn chế số lần gọi `auth.me` trùng, activity chỉ theo người dùng tương tác. Guest catalog hợp lệ dù auth.me trả 401.

## 2. Cấu trúc menu theo vai trò

| Vai trò | Menu cấp 1 | Menu cấp 2 / route |
|---|---|---|
| Công khai | Mua sắm | /danh-muc, /danh-muc/:id |
| Công khai | Hội viên | /dang-nhap, /dang-ky; link cổng nội bộ /noi-bo/dang-nhap |
| CUSTOMER | Mua sắm | /danh-muc, chi tiết; /uu-dai kiểm tra dự kiến |
| CUSTOMER | Giỏ hàng | /gio-hang (checkout trong cùng route) |
| CUSTOMER | Tài khoản | /khu-vuc/CUSTOMER; /hoi-vien; /don-hang và :id; /diem; /danh-gia/tai-quay/:id đi từ lịch sử; /ho-tro |
| CASHIER | Tổng quan | /khu-vuc/CASHIER |
| CASHIER | Bán tại quầy | /ban-tai-quay tabs Bán hàng, Lần thu & đối soát, Hóa đơn |
| CASHIER | Tiện ích | /tra-cuu-hoi-vien; /uu-dai; /danh-muc (đọc) |
| INVENTORY_STAFF | Tổng quan | /khu-vuc/INVENTORY_STAFF |
| INVENTORY_STAFF | Kho hàng | /ton-kho tabs Sản phẩm & tồn kho, Danh mục; filter tồn thấp, drawer biến động/lịch sử |
| DELIVERY_STAFF | Tổng quan | /khu-vuc/DELIVERY_STAFF |
| DELIVERY_STAFF | Công việc | /giao-hang: Đang phụ trách, Chờ nhận, Lịch sử (3 tab desktop; sidebar có thể chọn trực tiếp tab, không thêm route/API) |
| SUPPORT_STAFF | Tổng quan | /khu-vuc/SUPPORT_STAFF |
| SUPPORT_STAFF | Hộp thư hỗ trợ | /ho-tro (chỉ phạm vi phụ trách; switch nhận việc) |
| SUPPORT_STAFF | Hội viên / Phản hồi | /tra-cuu-hoi-vien, /phan-hoi |
| SUPPORT_MANAGER | Tổng quan | /khu-vuc/SUPPORT_MANAGER |
| SUPPORT_MANAGER | Báo cáo | /bao-cao (5 nhóm) |
| SUPPORT_MANAGER | Quản trị | /tra-cuu-hoi-vien, /nhan-vien, /khuyen-mai |
| SUPPORT_MANAGER | Dịch vụ khách hàng | /ho-tro (đọc và chuyển giao), /phan-hoi |
| Sáu vai trò | Tài khoản (góc phải) | Đổi mật khẩu, Đăng xuất; không phải menu nghiệp vụ |

Các màn hình shared phải chọn variant từ role thực, không chỉ từ route. Không cho quản lý thao tác gửi tin, tạo đơn, nhận giao, sửa tồn hoặc sử dụng POS. Không cho thu ngân/kho/giao hàng truy cập dashboard quản lý. Public catalog vẫn đọc được theo hợp đồng; không cấp quyền thêm giỏ cho role ngoài CUSTOMER.

## 3. Sơ đồ luồng chính

```mermaid
flowchart LR
  Guest[Khách công khai] --> Catalog[Danh mục và chi tiết]
  Guest --> Login[Đăng ký hoặc đăng nhập hội viên]
  Login --> Customer[Tài khoản khách]
  Catalog --> Cart[Giỏ và checkout]
  Customer --> Cart
  Cart --> Order[Chi tiết đơn online]
  Order --> Pay[Trạng thái thanh toán và giao]
  Order --> Review[Đánh giá nếu đủ điều kiện]
  Customer --> Loyalty[Điểm và lịch sử mua]
  Loyalty --> POSReview[Đánh giá đơn POS]
  Customer --> Ticket[Yêu cầu hỗ trợ]
  Staff[Đăng nhập nội bộ] --> Role[Đích theo role server]
  Role --> POS[Bán hàng / Lần thu / Hóa đơn]
  Role --> Inventory[Sản phẩm và tồn / Danh mục]
  Role --> Delivery[Đang phụ trách / Chờ nhận / Lịch sử]
  Role --> Inbox[Hộp thư CSKH]
  Role --> Manager[Quản lý / Báo cáo]
  Ticket --> Inbox
  Manager --> Transfer[Đọc và chuyển giao]
```

Sơ đồ minh họa các hành trình, không cấp quyền cho mọi role theo mọi nhánh từ node Role. Ma trận 01-role-permission-matrix.md và điều kiện server mới là căn cứ quyền.

## 4. Ánh xạ landing

Không xóa landing; thiết kế lại thành tổng quan/lối tắt. Không dùng các dashboard KPI giả để lấp chỗ trống. Mỗi landing có tên, role được dịch, link chức năng thực và account menu. Trạng thái truy cập sai role, hết phiên, khóa tài khoản có thông báo/điều hướng thích hợp. Mọi route chi tiết cũ truy cập được qua URL trực tiếp đúng quyền. Route shared không bị dùng để chuyển role trái phép.

## 5. Điều hướng desktop

Tất cả role ưu tiên desktop/laptop. Sidebar nghiệp vụ ổn định, menu tài khoản riêng; storefront giữ header thương mại. Không tạo trùng route cho từng tab. Với giao hàng, sidebar Tổng quan/Công việc và tab trong workspace là đủ; nếu dùng lối tắt tab trong sidebar thì đồng bộ active state, không hiển thị hai menu mâu thuẫn.
