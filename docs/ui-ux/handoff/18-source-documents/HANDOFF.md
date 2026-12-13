# Bàn giao cho AI Coding Agent

## Trạng thái

Business Baseline V1.1 và UML phân tích là căn cứ nghiệp vụ. Giai đoạn 0 đã rà soát 54 FR/UC và kết xuất 32 sơ đồ. Giai đoạn 0.1 đã ghi nhận kiến trúc SPA React/Vite, REST API NestJS Modular Monolith, PostgreSQL 17, worker Node.js cùng backend và Docker. D07/D11 còn mở.

Spec Kit 1.5.1.dev0 được tích hợp tại `.specify/` với chín skill Codex tại `.agents/skills/`. Constitution 2.0.0 đã có hiệu lực với cơ chế tự chủ F01–F10. Xem [nhật ký](docs/development-progress.md) để xác định nhánh, task đang làm và bằng chứng kiểm thử mới nhất.

## Trình tự

1. Đọc [AGENTS](AGENTS.md), [quyết định nghiệp vụ](docs/12-business-decisions.md), [báo cáo rà soát](docs/agent-baseline-review.md), [roadmap](docs/15-feature-roadmap.md) và [chỉ mục UML](docs/uml/README.md).
2. Đối chiếu [quyết định kiến trúc](docs/architecture-decisions.md), [stack và phiên bản](docs/technology-stack-proposal.md) và [mức sẵn sàng](docs/implementation-readiness.md) theo phạm vi đã được phê duyệt.
3. Dùng Constitution 2.0.0 và hồ sơ [ủy quyền](docs/autonomous-development-governance-draft.md) để xác định thẩm quyền kỹ thuật. Tiếp tục từ feature và giai đoạn ghi trong nhật ký.
4. Mỗi feature dùng các skill theo thứ tự trong AGENTS, giải quyết Clarify trước triển khai phần liên quan và dùng [feature prompt](feature-prompt.md). Đối chiếu test với FR/BR/UC/AT, UML và E2E.
5. Tích hợp và nghiệm thu theo [kịch bản bắt buộc](docs/16-review-and-acceptance.md). Nghiệm thu triển khai Docker và lưu bằng chứng kiểm thử, backup và phục hồi.

## Prompt tiếp nhận

Đọc AGENTS, HANDOFF và các tài liệu liên quan. Dùng Business Baseline V1.1 và định hướng Full-stack TypeScript đã xác nhận. Kiểm tra cổng phê duyệt và phạm vi bước hiện tại. Dùng Spec Kit đã cài, làm rõ D07/D11 theo feature và ghi kết quả kiểm thử thực tế.
