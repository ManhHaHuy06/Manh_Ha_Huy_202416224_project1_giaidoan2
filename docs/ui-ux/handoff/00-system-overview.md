# Tổng quan Supermarket CRM

Một siêu thị, sáu vai trò, web responsive tiếng Việt. Hội viên mua online/COD, dùng điểm, yêu cầu hỗ trợ và gửi đánh giá. Thu ngân phục vụ tại quầy, kho quản lý giá/tồn, nhân viên giao thực hiện lần giao, CSKH xử lý ticket và quản lý điều phối nhân sự/hỗ trợ, ưu đãi và báo cáo. Khách chưa xác thực xem danh mục, đăng ký và đăng nhập.

React/TypeScript, Vite, Ant Design và Axios qua Nginx cùng origin đến REST NestJS modular monolith. PostgreSQL 17/TypeORM migrations giữ dữ liệu và phiên. Worker Node riêng dùng cùng image với API để xử lý thanh toán/hoàn mô phỏng, hết hạn, POS và phân công ticket. F01 cung cấp phiên cho cả hệ thống; F02 tài khoản; F03 sản phẩm/tồn; F04 ưu đãi; F05/F07 giữ tài nguyên chung; F06 quyết toán giao; F08/F09 hỗ trợ/đánh giá; F10 đọc tổng hợp.

| Feature | Spec | Backend |
| --- | --- | --- |
| F01 | [specs/001-foundation-auth/spec.md](18-source-documents/specs/001-foundation-auth/spec.md) | [app.module.ts](18-source-documents/apps/api/src/app.module.ts), [auth.controller.ts](18-source-documents/apps/api/src/auth/auth.controller.ts) |
| F02 | [specs/002-membership-staff/spec.md](18-source-documents/specs/002-membership-staff/spec.md) | [membership.controller.ts](18-source-documents/apps/api/src/membership/membership.controller.ts) |
| F03 | [specs/003-inventory-catalog/spec.md](18-source-documents/specs/003-inventory-catalog/spec.md) | [inventory.controller.ts](18-source-documents/apps/api/src/inventory/inventory.controller.ts) |
| F04 | [specs/004-promotion/spec.md](18-source-documents/specs/004-promotion/spec.md) | [promotion.controller.ts](18-source-documents/apps/api/src/promotion/promotion.controller.ts) |
| F05 | [specs/005-cart-order-payment-loyalty/spec.md](18-source-documents/specs/005-cart-order-payment-loyalty/spec.md) | [sales.controller.ts](18-source-documents/apps/api/src/sales/sales.controller.ts), [orders.controller.ts](18-source-documents/apps/api/src/sales/orders.controller.ts), [loyalty.controller.ts](18-source-documents/apps/api/src/sales/loyalty.controller.ts) |
| F06 | [specs/006-delivery-cod/spec.md](18-source-documents/specs/006-delivery-cod/spec.md) | [delivery.controller.ts](18-source-documents/apps/api/src/delivery/delivery.controller.ts) |
| F07 | [specs/007-point-of-sale/spec.md](18-source-documents/specs/007-point-of-sale/spec.md) | [pos.controller.ts](18-source-documents/apps/api/src/pos/pos.controller.ts) |
| F08 | [specs/008-customer-support/spec.md](18-source-documents/specs/008-customer-support/spec.md) | [support.controller.ts](18-source-documents/apps/api/src/support/support.controller.ts) |
| F09 | [specs/009-customer-reviews/spec.md](18-source-documents/specs/009-customer-reviews/spec.md) | [review.controller.ts](18-source-documents/apps/api/src/reviews/review.controller.ts) |
| F10 | [specs/010-operational-reports/spec.md](18-source-documents/specs/010-operational-reports/spec.md) | [reports.module.ts](18-source-documents/apps/api/src/reports/reports.module.ts) |

Ngoài phạm vi: OTP/khôi phục, QR, tiền thật, bàn giao tiền COD, đổi trả sau hoàn thành, thông báo tập trung, RFM/cá nhân hóa, F11. [Phạm vi](18-source-documents/docs/01-vision-and-scope.md) · [Kiến trúc](18-source-documents/docs/architecture-decisions.md) · [Compose](18-source-documents/compose.yaml)
