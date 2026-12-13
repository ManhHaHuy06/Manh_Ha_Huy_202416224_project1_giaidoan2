# Đối chiếu ban đầu Desktop V3

| Phạm vi | Hiện trạng được xác minh từ mã | Chênh lệch cần xử lý |
| --- | --- | --- |
| Landing và shell | `App.tsx` đọc landing từ server, `WorkspaceShell.tsx` có menu theo role và `ProtectedWorkspace` đọc phiên. | Landing vẫn dựng trang shortcut; menu có Tổng quan; storefront chưa dùng registry theo phiên. |
| Helpdesk | `CustomerSupport.tsx` gọi list/detail, availability, đơn/điểm, recipients, create, message, wait, resolve, close/reopen, transfer và review. | Form tạo trong page, nút riêng trên card, dùng chung form resolve/reply, lịch sử chưa có drawer fallback. |
| POS | `PointOfSale.tsx` ghi cash rồi đọc lại attempt và refresh hai danh sách. Tiêu đề hóa đơn phụ thuộc invoiceId. Handler cash phát hành hóa đơn trong giao dịch khi đủ tiền. | CI #33 thiếu heading, #34 pass. Kết quả #33 chưa đủ để khẳng định nguyên nhân, cần kiểm tra phản hồi POST và detail GET của cùng attempt. |

Đối chiếu này mở các task Phase 0. Các trạng thái runtime trên ledger V3 vẫn chờ kiểm chứng. Cổng Phase 2 còn mở.
