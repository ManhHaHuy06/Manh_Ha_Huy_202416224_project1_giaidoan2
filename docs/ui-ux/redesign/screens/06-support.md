# Đặc tả UI mới — Nhân viên CSKH

Thiết kế đề xuất. Nguồn dữ liệu: handoff tại `docs/ui-ux/handoff/` (SHA 7cba5b5). Giữ route và hợp đồng, không mở thêm quyền. Các ID API dưới đây là liên hệ theo FR trong ma trận nguồn, không mặc định là lời gọi trực tiếp trên màn hình. Đối chiếu handler, DTO và code trước khi nối UI.

## SCR-SUPPORT-001 — Trang đích CSKH

- **Route giữ nguyên:** `/khu-vuc/SUPPORT_STAFF`. **Quyền:** SUPPORT_STAFF.
- **Vị trí mới:** CSKH > Tổng quan.
- **Chức năng nguồn:** Danh tính, điều hướng hỗ trợ và tra cứu, đăng xuất và đổi mật khẩu.
- **Nguồn UI:** apps/web/src/App.tsx.

### Bố cục desktop
Staff shell với lối tắt Hộp thư hỗ trợ, Tra cứu hội viên, Phản hồi; CTA mở inbox, không KPI giả.

### Responsive fallback (tablet/mobile)
Menu gọn, 3 lối tắt.

### Hành vi và ràng buộc
Dùng route landing hiện có, auth.landing(role) quyết định danh tính. Header/avatar menu Đổi mật khẩu + Đăng xuất, mở dialog 2 trường currentPassword/newPassword (15–64), nút Lưu; logout chỉ phiên hiện tại, đổi mật khẩu thu hồi tất cả. Không đặt các link nghiệp vụ cùng cụm với logout. Chưa xác thực: đúng cổng; sai role: trang từ chối không render dữ liệu.

### Kiểm thử nghiệm thu màn hình
Direct URL sai role, hết phiên, logout phiên hiện tại, đổi mật khẩu thu hồi mọi phiên, reload/back, nav bằng bàn phím; không fake KPI.

### Truy vết nghiệp vụ/API
FR liên quan: FR-AUTH-02, FR-AUTH-03.

| API liên hệ | ID danh mục (nếu khớp) |
|---|---|
| `POST /api/auth/logout` | API-008 |
| `POST /api/auth/password` | API-009 |

**Bằng chứng hiện trạng:** `04-screen-inventory.md` (ID trên), `06-screen-specifications/`, `14-screenshots/screenshot-index.md`. Kiểm thử: `12-testing-inventory.md` và file suite được ghi ở ma trận truy vết. Bắt buộc lưu ảnh sau cải tiến và kết quả chạy theo ID.
