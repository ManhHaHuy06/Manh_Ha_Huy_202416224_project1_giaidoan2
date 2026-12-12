# Quyết định kiến trúc Giai đoạn 0.1

Ngày 13/12/2026. Chủ dự án xác nhận chuyển từ đề xuất Python/Django của Giai đoạn 0 sang Full-stack TypeScript. Quyết định áp dụng cho kỹ thuật và môi trường triển khai. Business Baseline V1.1 và các quyết định nghiệp vụ tiếp tục là căn cứ. [Rà soát nghiệp vụ](agent-baseline-review.md)

## Quyết định đã xác nhận

| Quyết định | Lý do và đánh đổi |
|---|---|
| Một SPA React/Vite, tách biên REST khỏi NestJS | Tổ chức các màn hình, layout và trạng thái UI cho sáu vai trò trong một frontend. TypeScript dùng xuyên dự án, REST/OpenAPI cho phép kiểm tra hợp đồng. Cần giữ DTO phản hồi và client đồng bộ, quản lý hai quy trình build và kiểm thử API riêng. |
| Backend Modular Monolith với PostgreSQL 17 chung | Tồn, điểm, ưu đãi, đơn và thanh toán có thể lưu trong một giao dịch. Ranh giới mô-đun giúp phân công và kiểm thử. Cần quy tắc ghi dữ liệu xuyên mô-đun và kiểm soát thứ tự khóa. Kiến trúc chạy một backend với worker cùng codebase. |
| Monorepo và Docker | Theo dõi thay đổi API, UI, đặc tả và triển khai trong cùng lịch sử. Compose tái lập môi trường demo và DB kiểm thử. Cần quản lý phiên bản image, migration, volume, backup và healthcheck. |
| Phiên server, PostgreSQL và Argon2id | Cho phép thu hồi phiên khi khóa tài khoản. Phiên bền qua lần khởi động lại backend. Cookie cùng origin giảm cấu hình liên miền. Cần bảo vệ CSRF, quản lý vòng đời phiên và dọn bản ghi hết hạn. |
| Worker bền vững trên PostgreSQL | Xử lý hết hạn, hoàn tiền mô phỏng, retry và phục hồi công việc gián đoạn. Dùng PostgreSQL cho trạng thái tác vụ với chi phí vận hành thấp. Bổ sung broker cần chứng minh nhu cầu và phê duyệt riêng. |

Django render phía server từng giảm số quy trình build. Với định hướng mới, nhóm ưu tiên SPA có bố cục nhất quán và tương tác tại quầy, module TypeScript và biên REST rõ. PostgreSQL và Modular Monolith tiếp tục đáp ứng giao dịch liên mô-đun. SPA, API và worker triển khai thành các tiến trình có vai trò riêng trong cùng hệ thống.

## Kiến trúc logic và triển khai

```text
Dev:  Trình duyệt → Vite /api proxy → NestJS watch → PostgreSQL 17 (Compose)
                                     Worker local → PostgreSQL 17 (Compose)

Demo: Trình duyệt → Nginx (static SPA)
                         └─ /api → NestJS API ──┐
                  Worker (cùng backend image) ──┼→ PostgreSQL 17 → persistent volume
                          Migration có kiểm soát ─┘
```

Ở demo, Nginx, API, worker và DB dùng Docker Network. DB chỉ phục vụ các container cần kết nối. Nginx làm biên public. Chạy migration một lần theo quy trình triển khai trước khi API và worker cần schema mới. Dữ liệu seed demo có thể tái tạo. Healthcheck, thông tin lỗi tác vụ, kiểm thử backup và khôi phục thuộc nghiệm thu triển khai.

| Vị trí dự kiến | Trách nhiệm |
|---|---|
| `apps/web/` | SPA, route theo vai trò, client REST, trạng thái query và UI tiếng Việt. |
| `apps/api/` | API và entrypoint worker, mô-đun NestJS, migration, seed và test backend. |
| `tests/e2e/` | Kịch bản Playwright liên feature và dữ liệu kiểm thử tổng hợp. |
| `deploy/`, root | Cấu hình Docker/Nginx, Compose, mẫu biến môi trường và npm workspaces với lockfile tại root. |
| `docs/`, `specs/`, `.specify/`, `.github/workflows/` | Hồ sơ nghiệp vụ/kỹ thuật, đặc tả, cấu hình Spec Kit và CI dự kiến. |

## Ranh giới và nguyên tắc triển khai

- AUTH/MEM/STF sở hữu tài khoản, phiên, hồ sơ và trạng thái. INV/PRD sở hữu catalog, tồn và biến động. PRO/LOY sở hữu hạn mức, ví, sổ và giữ. CART/ORD/POS điều phối tính tiền, đơn và snapshot. PAY/DLV sở hữu lần thử, khoản thu, nghĩa vụ hoàn, giao và nhận/trả. SUP/REV/RPT quản lý ticket, đánh giá và truy vấn báo cáo. [Ranh giới mô-đun](technical-architecture-proposal.md)
- Giữ hàng, điểm và lượt, quyết toán, nhả và ghi hiệu ứng bắt buộc trong cùng transaction phù hợp. Dùng transactional EntityManager hoặc QueryRunner xuyên mô-đun, khóa theo thứ tự nhất quán, cập nhật có điều kiện, constraints và idempotency theo định danh nghiệp vụ. TypeORM migrations quản lý schema.
- Backend thực thi RBAC, quyền bản ghi, xác thực phiên và kiểm tra DTO. Ưu tiên proxy cùng origin, bảo vệ CSRF, lọc trường dữ liệu và giao dịch khóa phiên có thể kiểm thử. Frontend dùng quyền để điều hướng và hiển thị.
- Jest, Supertest, Vitest, React Testing Library và Playwright phục vụ các tầng kiểm thử. Dùng PostgreSQL 17 thật và các kết nối độc lập cho race tests. GitHub Actions kiểm tra migration, build và test. Gắn mã FR/BR/UC/AT/E2E vào ca liên quan. [Kiểm thử và phiên bản](technology-stack-proposal.md)

## Chi tiết đề xuất để chốt ở Plan

- **Foundation + AUTH** chốt bản vá, định dạng module của backend và Jest transformer, đường dẫn API, sinh hoặc kiểm tra kiểu hợp đồng OpenAPI, adapter phiên, CSRF token, TTL, rate limit, quản lý proxy trust và cách thu hồi phiên. Kiểm chứng build, native Argon2 và migration trên các môi trường.
- **INV/PRO/ORD/PAY/DLV/POS/SUP** chốt schema, thứ tự khóa, phạm vi idempotency, biên transactional manager, trigger worker, lease/retry và chính sách đối soát theo kết quả Clarify. D07 và D11 thuộc quyết định nghiệp vụ, lần lượt ở 02 và 07.
- **Integration + Deployment** chốt topology demo, TLS, cơ chế migration/seed, healthcheck, backup/restore và môi trường đo NFR.

Hồ sơ kỹ thuật sẵn sàng để chủ dự án duyệt cuối trước khi soạn Constitution. [Mức sẵn sàng](implementation-readiness.md)
