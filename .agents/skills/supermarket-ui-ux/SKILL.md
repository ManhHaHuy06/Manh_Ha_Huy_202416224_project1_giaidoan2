---
name: supermarket-ui-ux
description: "Thiết kế, triển khai hoặc sửa giao diện Supermarket CRM theo Desktop V3, bảo toàn luồng nghiệp vụ, quyền và API hiện có."
---

# Thiết kế và triển khai UI/UX Supermarket CRM

## Đọc nguồn trước khi thiết kế

1. Bắt buộc đọc `DESIGN.md` tại gốc repository, `AGENTS.md` và Constitution đang có hiệu lực trước khi thiết kế, triển khai hoặc sửa lỗi UI. Nếu thiếu chuẩn bắt buộc, báo theo §6 của `AGENTS.md`.
2. Đọc bộ `docs/ui-ux/redesign-v3/`, bắt đầu từ `MASTER_IMPLEMENTATION_PROMPT.md`, kiến trúc điều hướng, bố cục desktop, tích hợp và trạng thái, kế hoạch kiểm chứng và kế hoạch thực hiện. Đọc đặc tả trong `screens/` cho từng màn hình và vai trò bị ảnh hưởng, cùng ma trận tương ứng trong `traceability/`. Đối chiếu hồ sơ trong `docs/ui-ux/handoff/`, Business Baseline và ma trận phân quyền liên quan.
3. Đối chiếu route, handler, DTO, client API và kiểm thử hiện có. Kiểm tra dữ liệu đọc, hành động ghi, role, quyền sở hữu, điều kiện theo trạng thái và xử lý lỗi. Báo cáo mâu thuẫn giữa đặc tả chính thức và hành vi hệ thống trước khi sửa phần bị ảnh hưởng.
4. Khi có `frontend-app-builder`, dùng các bước tổ chức bố cục và đối chiếu trên trình duyệt phù hợp với thiết kế đã duyệt. `DESIGN.md` và Desktop V3 có ưu tiên hơn chỉ dẫn chung, kể cả yêu cầu tạo concept mới. Tuân thủ Constitution và nghiệp vụ đã duyệt trong mọi trường hợp.

## Xác định bố cục và luồng trước khi viết mã

- Ghi trong artifact hiện có màn hình, route, vai trò, hành động chính và đường đi từ điểm vào đến kết quả. Chỉ rõ vị trí điều hướng, toolbar, bảng, form, modal hoặc drawer, trạng thái và vùng cuộn theo V3.
- Đối chiếu từng hành động với đặc tả màn hình, `traceability/action-layout-api.csv` và `traceability/api-disposition.csv`. Xác định thao tác được phép, endpoint thật, phản hồi thành công, lỗi và bước làm mới dữ liệu.
- Ưu tiên desktop cho đủ sáu vai trò, bao gồm giao hàng. Dùng 1440×900 làm kích thước thiết kế chính và áp dụng yêu cầu cho 1366×768, 1280×800, 1920×1080 cùng fallback theo `06-verification.md`.

## Triển khai trong phạm vi đã duyệt

- Giữ React, Vite, Ant Design và mẫu dùng chung hiện có. Dùng bố cục dễ quét, tiêu đề rõ, điều khiển đặt gần dữ liệu và form thuận tiện bằng bàn phím. Ưu tiên bảng, bộ lọc, form, modal hoặc drawer theo công việc thực tế và đặc tả từng màn hình.
- Giữ kiến trúc thông tin, chức năng, trạng thái nghiệp vụ, phân quyền và API contract đã duyệt. Dùng dữ liệu thật từ API trong ứng dụng. Chỉ dùng dữ liệu tổng hợp trong môi trường demo hoặc kiểm thử theo quy định. Mỗi điều khiển và biểu đồ xuất hiện phải có hành vi hoặc nguồn dữ liệu tương ứng.
- Tránh trang, luồng, asset, dependency và lớp trừu tượng ngoài nhu cầu đã xác nhận. Áp dụng các bước Spec Kit và cổng duyệt trực tiếp của Desktop V3 theo `AGENTS.md` và `07-execution-plan.md`.
- Sau từng nhóm màn hình, dùng `supermarket-visual-qa` để chạy luồng thật, xem screenshot và sửa sai lệch có căn cứ trước khi cập nhật bằng chứng.
