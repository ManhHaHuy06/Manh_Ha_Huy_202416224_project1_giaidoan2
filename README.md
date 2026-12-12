# Supermarket CRM — Business Baseline V1.1

CRM cho một siêu thị với sáu vai trò, 54 FR/UC/AT, 12 NFR, 28 chỉ số và 34 kịch bản tích hợp. BD/Q/C và A04 là quyết định đã xác nhận. Dxx là quy ước phân tích. D07 và D11 cần Clarify trước khi triển khai phần nghiệp vụ tương ứng.

## Kiến trúc và hiện trạng

Giai đoạn 0.1 xác nhận monorepo Full-stack TypeScript, một SPA React/Vite, REST API NestJS theo Modular Monolith, PostgreSQL 17 dùng chung và worker Node.js cùng codebase. Dev chạy Vite/NestJS local và PostgreSQL trong Docker Compose. Mục tiêu triển khai dùng Nginx, API, worker và DB trong các container. [Quyết định kiến trúc](docs/architecture-decisions.md) · [Stack và phiên bản đề xuất](docs/technology-stack-proposal.md)

Repository đang ở cổng phê duyệt cuối trước khi soạn Constitution. Spec Kit 1.5.1.dev0 và chín skill Codex đã được tích hợp. Constitution đang ở dạng template, chưa có ứng dụng.

## Hồ sơ và quy trình

1. Đọc [AGENTS](AGENTS.md), [HANDOFF](HANDOFF.md), [phạm vi](docs/01-vision-and-scope.md), [quyết định nghiệp vụ](docs/12-business-decisions.md), [UML](docs/uml/README.md) và [báo cáo rà soát](docs/agent-baseline-review.md).
2. Sau phê duyệt cuối, dùng [đầu vào Constitution](constitution-input.md) để soạn và trình duyệt Constitution dự án.
3. Theo [roadmap](docs/15-feature-roadmap.md) và [mức sẵn sàng](docs/implementation-readiness.md), dùng [feature prompt](feature-prompt.md) cho từng feature và truy vết FR/BR/UC/AT cùng test.
