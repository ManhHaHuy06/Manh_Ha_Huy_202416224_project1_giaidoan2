# Stack Full-stack TypeScript và phiên bản đề xuất

Chủ dự án đã xác nhận nhóm công nghệ tại Giai đoạn 0.1. Các dòng phiên bản dưới đây là đề xuất để duyệt trước Constitution. Phiên bản vá cuối cùng và lockfile được xác lập tại Foundation.

| Thành phần | Dòng ổn định đề xuất | Căn cứ tương thích kiểm tra ngày 13/12/2026 |
|---|---|---|
| Node.js và npm | Node.js 24 LTS, từ 24.11.0 trong dòng 24. npm đi cùng bản Node được chọn | Dòng 24 là LTS. Dùng cùng bản vá Node và npm trên dev, CI và image. [Lịch phát hành Node.js](https://nodejs.org/en/about/previous-releases) |
| React và React DOM | 19.3.x, đồng bộ hai gói và dùng kiểu dữ liệu React 19 | React DOM 19.3.0 yêu cầu React ^19.3.0. Ant Design 6 chấp nhận React từ 18. [React Versions](https://react.dev/versions) · [React DOM](https://registry.npmjs.org/react-dom/19.3.0) · [Ant Design](https://registry.npmjs.org/antd/6.0.0) |
| Vite | 8.x và @vitejs/plugin-react 6.x | Cả hai chấp nhận Node 24 và plugin 6 khai báo peer Vite 8. [Vite 8](https://vite.dev/blog/announcing-vite8) · [Plugin React](https://registry.npmjs.org/@vitejs%2fplugin-react/6.0.0) |
| TypeScript | 5.9.x với strict, cùng dòng ở hai workspace | 5.9.3 tương thích Node đề xuất và nằm trong phạm vi >=4.3 <6 của ts-jest 29.4.6. Chạy typecheck riêng cho frontend. [TypeScript 5.9](https://www.typescriptlang.org/docs/handbook/release-notes/typescript-5-9.html) · [ts-jest](https://registry.npmjs.org/ts-jest/29.4.6) |
| NestJS | 11.x với Express, các gói lõi cùng major, Swagger 11.x | Nest 11 yêu cầu Node >=20. Swagger 11.2.0 chấp nhận lõi từ 11.0.1 trong dòng 11. Ưu tiên dòng 11 cho bộ Jest và adapter đã đối chiếu. Nest 12 có thay đổi ESM cần xác minh nếu nâng major. [NestJS Migration](https://docs.nestjs.com/migration-guide) · [NestJS Core 11](https://registry.npmjs.org/@nestjs%2fcore/11.1.0) · [Swagger 11](https://registry.npmjs.org/@nestjs%2fswagger/11.2.0) |
| TypeORM và driver | TypeORM 1.1.x, @nestjs/typeorm 11.0.3, pg 8.x thỏa ^8.5.1 | Metadata của TypeORM 1.1.2 chấp nhận Node >=24.11.0 trong dòng 24. Adapter khai báo Nest 11 và dải 1.x qua ^1.0.0-dev, bao gồm bản ổn định 1.1.2. Tag prerelease trong biểu thức peer không phải phiên bản đề xuất. Kiểm chứng tích hợp migration và transaction tại Foundation. [TypeORM 1.1.2](https://registry.npmjs.org/typeorm/1.1.2) · [Adapter 11.0.3](https://registry.npmjs.org/@nestjs%2ftypeorm/11.0.3) |
| PostgreSQL | 17.x, cập nhật bản vá trong major 17 | Chính sách upstream công bố hỗ trợ tới 08/11/2029. Dev, integration và demo cùng major. TypeORM dùng driver pg và migration có kiểm soát. [Chính sách PostgreSQL](https://www.postgresql.org/support/versioning/) · [Driver PostgreSQL của TypeORM](https://typeorm.io/docs/drivers/postgres/) |

Đã đối chiếu release notes, `engines` và `peerDependencies` cho các phiên bản đại diện. Đây là kiểm tra metadata, chưa có bản cài, build, migration hay test runtime. Khi tạo Foundation, chạy `npm ci` từ lockfile sau khi xác lập bộ dependency, kiểm tra build hai workspace, chạy Jest, kết nối PostgreSQL 17, chạy migration và thử khởi động worker. Kiểm tra binary Argon2id trên Windows và Linux image đã chọn. Nếu peer conflict, xử lý bằng bộ phiên bản ổn định tương thích và ghi lại lựa chọn.

## Thư viện theo trách nhiệm

- **SPA** dùng Ant Design 6, React Router 7, TanStack Query 5 và Axios 1. Recharts 3 dùng khi cần biểu đồ ở feature báo cáo. Chốt phiên bản vá và kiểm thử browser tại Plan tương ứng.
- **API** dùng NestJS Swagger/OpenAPI, DTO với class-validator và class-transformer qua ValidationPipe. Đề xuất express-session + connect-pg-simple cho phiên PostgreSQL, node-argon2 cho Argon2id, cấu hình rate limit bền vững tại Foundation. Kiểm tra phiên và quyền bản ghi tại server. [Session NestJS](https://docs.nestjs.com/techniques/session)
- **Test** dùng Jest 30 với transformer tương thích TypeScript 5.9, Supertest 7 cho API, Vitest 4.1.x với React Testing Library 16 cho SPA và Playwright cho E2E. Vitest 4.1.0 khai báo chấp nhận Vite 8. CI dùng GitHub Actions và PostgreSQL 17 thật cho migration, transaction và cạnh tranh. [Jest](https://registry.npmjs.org/jest/30.2.0) · [Vitest](https://registry.npmjs.org/vitest/4.1.0) · [React Testing Library](https://registry.npmjs.org/@testing-library%2freact/16.3.0)

## Môi trường và tái lập

- **Dev** dùng Windows 11, PowerShell 7, VS Code, Codex, Node.js LTS và npm. Vite và NestJS watch chạy local, Vite proxy `/api`. PostgreSQL 17 chạy qua Docker Compose với volume bền, bind cổng DB vào loopback nếu backend local cần kết nối. Worker chạy local khi cần kiểm thử luồng tự động.
- **Monorepo** đề xuất npm workspaces với một `package-lock.json` tại root. Tách dependency theo workspace. CI dùng `npm ci`, ghi phiên bản runtime và DB theo lần chạy. Migration và dependency changes được rà cùng diff, seed chỉ dữ liệu tổng hợp.
- **Triển khai** dùng Nginx phục vụ SPA đã build và proxy API cùng origin. API, worker và PostgreSQL là container riêng trong Docker Network. Worker dùng cùng backend image với entrypoint riêng. Chỉ công bố cổng cần phục vụ web. PostgreSQL dùng persistent volume, healthcheck và cấu hình DB qua môi trường. Chạy migration có kiểm soát trước khi API/worker dùng schema mới, seed demo tách thành bước có chủ đích. Tắt `synchronize` và dùng TypeORM migrations. Đích vận hành sau cấu hình là `docker compose up -d --build`. Kiểm thử backup/restore với `pg_dump` và `pg_restore`. [TypeORM migrations](https://typeorm.io/docs/migrations/setup/) · [Docker Compose](https://docs.docker.com/compose/) · [PostgreSQL backup](https://www.postgresql.org/docs/17/backup.html)

Địa chỉ demo, cấu hình TLS, máy đo p95 và thời gian lưu backup sẽ được xác nhận qua Plan. [Quyết định](architecture-decisions.md) · [Kiến trúc chi tiết](technical-architecture-proposal.md)
