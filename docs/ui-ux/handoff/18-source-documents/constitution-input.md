# Đầu vào soạn Constitution

Hồ sơ chuẩn bị cho `$speckit-constitution` sau cổng phê duyệt cuối Giai đoạn 0.1. Căn cứ [AGENTS](AGENTS.md), [Business Baseline V1.1](docs/12-business-decisions.md) và [quyết định kỹ thuật](docs/architecture-decisions.md).

1. **Business Baseline Compliance**. Duy trì phạm vi một siêu thị và sáu vai trò. Ưu tiên quyết định C mới nhất khi có mâu thuẫn với Q/BD. Phân biệt Dxx với quyết định của chủ dự án. Clarify D07 và D11 trước triển khai nghiệp vụ tương ứng.
2. **Modular Monolith Architecture**. Duy trì monorepo TypeScript, API NestJS chia mô-đun theo nghiệp vụ, PostgreSQL 17 dùng chung. Dịch vụ ứng dụng điều phối qua giao diện mô-đun. Worker dùng cùng backend codebase và trạng thái bền trong PostgreSQL.
3. **Frontend–Backend Separation**. Một SPA React/Vite tiếng Việt và responsive, giao tiếp qua REST/OpenAPI. Route và layout hỗ trợ sáu vai trò. Backend nắm quyền quyết định nghiệp vụ và cung cấp dữ liệu tính tiền. Ưu tiên proxy cùng origin.
4. **Transactional Data Integrity**. Tính tiền ở server. Giữ, nhả, quyết toán tài nguyên nguyên tử khi yêu cầu, khóa theo thứ tự thống nhất, snapshot và ràng buộc DB. Dùng transactional EntityManager hoặc QueryRunner xuyên các mô-đun trong biên giao dịch. Áp dụng idempotency và migration có kiểm soát.
5. **Security and Authorization**. Mặc định từ chối. Server kiểm tra RBAC, phạm vi bản ghi, chủ sở hữu và trạng thái. Dùng DTO validation, phiên bền, cookie an toàn, CSRF, Argon2id và giới hạn đăng nhập. Kiểm chứng thu hồi phiên khi khóa. Bảo vệ bí mật và chỉ dùng dữ liệu demo.
6. **Test and Traceability**. Gắn FR/BR/UC/AT và E2E/NFR liên quan từ spec qua thiết kế đến test, dẫn đường dẫn UML. Test luồng chính, ngoại lệ, quyền sai bản ghi và cạnh tranh với PostgreSQL thật. Dùng Jest/Supertest, Vitest/React Testing Library và Playwright. Ghi kết quả thực tế.
7. **Docker and Reproducibility**. Đồng bộ Node LTS, npm lockfile và PostgreSQL major giữa dev, CI và demo. Dev dùng Vite/NestJS local và DB Compose. Demo dùng Nginx, API, worker và DB trong Docker. Duy trì healthcheck, migration, seed demo và kiểm chứng backup/restore.
8. **Code Quality and Maintainability**. TypeScript strict, biên mô-đun rõ, tái sử dụng nghiệp vụ dùng chung giữa online và POS. Ưu tiên thay đổi nhỏ và kiểm thử được. Công nghệ mới ngoài phạm vi đã duyệt cần căn cứ và phê duyệt.
9. **Spec-Driven Development**. Theo thứ tự Specify, Clarify, Plan, Checklist, Tasks, Analyze, Implement, Converge và Acceptance. Chốt yêu cầu, thiết kế và vấn đề chặn trước Implement. Lưu bằng chứng nghiệm thu trước khi đóng feature.
10. **Git Governance**. Mỗi feature một nhánh, commit cục bộ theo Conventional Commits. Bảo vệ thay đổi của người dùng, dữ liệu, bí mật và lịch sử. Push/merge theo quyền được cấp sau nghiệm thu.

Khi soạn, ghi phiên bản Constitution, quy trình duyệt thay đổi và cổng đồng bộ spec/plan/tasks. Trình chủ dự án duyệt trước khi áp dụng.
