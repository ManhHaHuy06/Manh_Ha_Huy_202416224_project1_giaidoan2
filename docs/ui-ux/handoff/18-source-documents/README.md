# Supermarket CRM — Business Baseline V1.1

CRM cho một siêu thị với sáu vai trò, 54 FR/UC/AT, 12 NFR, 28 chỉ số và 34 kịch bản tích hợp. BD/Q/C và A04 là quyết định đã xác nhận. Dxx là quy ước phân tích. D07 và D11 cần Clarify trước khi triển khai phần nghiệp vụ tương ứng.

## Kiến trúc và hiện trạng

Giai đoạn 0.1 xác nhận monorepo Full-stack TypeScript, một SPA React/Vite, REST API NestJS theo Modular Monolith, PostgreSQL 17 dùng chung và worker Node.js cùng codebase. Dev chạy Vite/NestJS local và PostgreSQL trong Docker Compose. Mục tiêu triển khai dùng Nginx, API, worker và DB trong các container. [Quyết định kiến trúc](docs/architecture-decisions.md) · [Stack và phiên bản đề xuất](docs/technology-stack-proposal.md)

Constitution 2.0.0 quy định cơ chế ủy quyền kỹ thuật cho F01–F10. Xem nhật ký để biết feature hiện hành và bằng chứng đã có. [Constitution](.specify/memory/constitution.md) · [Tiến độ](docs/development-progress.md)

## Hồ sơ và quy trình

1. Đọc [AGENTS](AGENTS.md), [HANDOFF](HANDOFF.md), [phạm vi](docs/01-vision-and-scope.md), [quyết định nghiệp vụ](docs/12-business-decisions.md), [UML](docs/uml/README.md) và [báo cáo rà soát](docs/agent-baseline-review.md).
2. Đối chiếu Constitution hiện hành và cơ chế ủy quyền trước khi xác nhận các cổng kỹ thuật.
3. Theo [roadmap](docs/15-feature-roadmap.md) và [mức sẵn sàng](docs/implementation-readiness.md), dùng [feature prompt](feature-prompt.md) cho từng feature và truy vết FR/BR/UC/AT cùng test.

## Chạy F01

Cài Node.js theo `.nvmrc` và Docker Compose. Sao chép `.env.example` thành `.env`. Đặt mật khẩu PostgreSQL, URL của ứng dụng, khóa phiên ít nhất 32 ký tự và thông tin bootstrap hoặc mật khẩu demo. Dùng chuỗi an toàn cho URL trong cấu hình DB. Bí mật chỉ lưu ở môi trường cục bộ.

### Phát triển local

```powershell
npm ci
docker compose up -d --wait db
npm run build
npm run migrate
npm run seed
```

Bật `ENABLE_DEMO_SEED=true` khi cần dữ liệu demo. Mở hai terminal, chạy `npm run dev:api` và `npm run dev:web`. Truy cập [Vite local](http://127.0.0.1:5173). Tạo riêng DB kiểm thử bằng `docker compose exec -T db createdb -U crm crm_test` một lần, đặt `TEST_DATABASE_URL` trỏ tới DB đó và chạy `npm test`. Bộ integration xóa dữ liệu fixture trong DB có hậu tố `_test`.

### Bản AUTH bằng Docker Compose

```powershell
docker compose up -d --build --wait
docker compose exec -T api node apps/api/dist/bootstrap.js seed
```

Mở [trang Docker Compose](http://127.0.0.1:8087). PostgreSQL giữ dữ liệu trong named volume, cổng trên host giới hạn loopback. Compose tự chạy migration trước API. Để bootstrap ngoài demo, cung cấp ba biến `BOOTSTRAP_MANAGER_NAME`, `BOOTSTRAP_MANAGER_USERNAME` và `BOOTSTRAP_MANAGER_PASSWORD` từ môi trường operator và chạy `npm run bootstrap` với `DATABASE_URL` thích hợp, hoặc truyền ba biến qua `docker compose exec -e` cho CLI trong container. Dùng PASSWORD_BLOCKLIST_FILE ở local hoặc PASSWORD_BLOCKLIST_HOST_FILE với Compose để cung cấp corpus SHA-1 offline. Compose gắn tệp chỉ đọc. Corpus mẫu nhỏ dành cho demo và cần thay bằng danh sách phù hợp trước khi chạy ngoài môi trường demo. Bản loopback HTTP dùng cho demo. Khi triển khai qua HTTPS, đặt origin và proxy tương ứng với địa chỉ công khai.

| Vai trò demo | Định danh | Cổng |
| --- | --- | --- |
| Hội viên | 0300000001 | Hội viên |
| Nhân viên CSKH | support.demo | Nội bộ |
| Quản lý | manager.demo | Nội bộ |
| Giao hàng | delivery.demo | Nội bộ |
| Thu ngân | cashier.demo | Nội bộ |
| Hàng hóa | inventory.demo | Nội bộ |

Mật khẩu demo là giá trị `DEMO_PASSWORD` khi nạp dữ liệu lần đầu. Seed lặp giữ nguyên thông tin xác thực. Chỉ dùng dữ liệu tổng hợp.

### Kiểm chứng

Chạy `npm run lint`, `npm test`, `npm run build` và `npm run test:e2e`. Playwright mặc định dùng Chromium cài qua `npx playwright install chromium`. Có thể đặt `PLAYWRIGHT_CHANNEL=chrome` hoặc `msedge` cho browser đã cài và dùng `E2E_BASE_URL` để trỏ bản Compose. Xem [quickstart F01](specs/001-foundation-auth/quickstart.md) và [nhật ký](docs/development-progress.md) để đối chiếu kết quả.

## Chạy bán hàng online F05

Compose khởi động sales-worker sau migration. Worker xử lý lần thanh toán mô phỏng đang chờ, hết hạn đơn và hoàn tiền. Với API local, sau khi build và migrate, mở terminal riêng và chạy node apps/api/dist/sales-worker.js từ thư mục gốc với cùng cấu hình DATABASE_URL. Dùng tài khoản hội viên, địa chỉ hợp lệ và sản phẩm có tồn để thử qua Danh mục → Giỏ hàng → Đơn hàng. [Các bước kiểm chứng F05](specs/005-cart-order-payment-loyalty/quickstart.md)
