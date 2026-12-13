# F10 Quickstart

Start Compose, sign in as manager and open Báo cáo hoạt động. Verify the date/channel filters, empty-period behavior, and the registration-date coverage note. Run build, lint, Jest/Vitest and Chrome/Edge Playwright. Cross-check E2E-16 and M01–M28 with fixture totals.

## Truy vết nghiệm thu

| Yêu cầu | Bằng chứng |
| --- | --- |
| FR/UC/AT-RPT-01 | [Kiểm thử PostgreSQL](../../apps/api/test/reports.test.ts) đối chiếu M01–M05, ranh kỳ, cửa sổ 90 ngày và hồ sơ thiếu ngày. |
| FR/UC/AT-RPT-02 | Ca fixture kiểm tra M06–M15/M27, doanh số POS vãng lai, lần thu POS chưa hoàn thành, phí tách riêng và thời gian giao. |
| FR/UC/AT-RPT-03 | Ca fixture kiểm tra M16–M23/M26/M28, tách đánh giá đơn và hỗ trợ, phản hồi đầu tiên và tồn đọng tại thời điểm xem. |
| FR/UC/AT-RPT-04 | Ca fixture tách M24 theo kỳ và M25 tại thời điểm xem, đối chiếu bộ lọc POS. |
| NFR-03, NFR-09 | Kiểm thử HTTP trả 401 khi chưa đăng nhập và 403 khi sai vai trò. Truy vấn chỉ trả số tổng hợp, thời điểm xem và mức độ bao phủ dữ liệu. |
| NFR-06, E2E-16 | [Kiểm thử Playwright](../../tests/e2e/reports.spec.ts) kiểm tra kỳ trống, lọc kênh, số 0 và N/A, bố cục 360/768/1280 px trên Compose. |

Quy tắc và đường dẫn UML xem [đặc tả](spec.md). Ngày đăng ký được lưu với hồ sơ mới. Với kỳ lịch sử, M01 chỉ đếm hồ sơ có bằng chứng đã tồn tại trước mốc cuối kỳ. M02 dùng ngày đăng ký thực đã biết. Báo cáo hiển thị số hồ sơ cũ thiếu ngày để người dùng đánh giá độ bao phủ.

NFR-01 yêu cầu đo p95 với 50 phiên và 10.000 đơn trong đợt kiểm chứng tổng thể F11. GitHub Actions chờ chạy trên remote.

## Bằng chứng chạy 2026-12-13

- Node 24.24.0 và PostgreSQL 17. Build, lint và kiểm tra liên kết Markdown đạt. Vite báo cảnh báo kích thước bundle.
- Migration trên PostgreSQL test và Docker Compose đạt. Compose báo áp dụng 1 migration mới, API và PostgreSQL healthy.
- Jest 64/64 trên PostgreSQL chuyên biệt, gồm 4 ca báo cáo. Vitest 2/2.
- Playwright Chrome 20/20 và Edge 20/20 trên Docker Compose.

## Approval record

- Approval Authority: Project Owner
- Approval Mechanism: Delegated Approval
- Technical Verification: Codex Agent
- Approval Basis: Constitution 2.0.0 và Quality Gate
- Approval Status: Approved under delegated authority for F10 local integration.
