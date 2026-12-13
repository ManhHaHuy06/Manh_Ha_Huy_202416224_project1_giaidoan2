# Supermarket CRM — Desktop-first V3 · Task-oriented design specification

**Bộ đặc tả thay thế toàn bộ chỉ dẫn bố cục V1/V2 và prompt sửa UI rời rạc trước đây.** Không trộn V2/V3 trong khi triển khai. Nguồn nghiệp vụ: `docs/ui-ux/handoff/` (hồ sơ ZIP khảo sát SHA 7cba5b5); Business Baseline, Clarify được phê duyệt và backend hiện hành vẫn quyết định quyền và contract. Nếu mã nguồn nhánh redesign mới hơn, đối chiếu diff trước; không reset nhánh hoặc ghi đè thay đổi của chủ dự án.

Đây là quyết định thiết kế đề xuất cho chủ dự án, không phải sản phẩm đã được chạy. Không có API/schema mới. Độ bao phủ danh mục không đồng nghĩa kiểm thử runtime.

## Thứ tự đọc bắt buộc
1. `01-navigation-and-shell.md` — menu chính xác, điểm đến, active state.
2. `02-desktop-layouts.md` — các mẫu layout có kích thước, hành vi và vùng cuộn cố định.
3. `screens/01-public-auth.md` đến `screens/09-manager.md` — từng màn hình, từng biến thể quyền, vị trí, luồng và action → endpoint/payload → kết quả.
4. `04-reporting.md` — bố trí đầy đủ M01–M28.
5. `05-integration-and-states.md` — cách tái sử dụng handler/contract, lỗi, pending, query và security.
6. `06-verification.md` — gate định lượng, test nghiệp vụ và hình ảnh.
7. `07-execution-plan.md` — thứ tự triển khai, điểm dừng và checkpoint.
8. `MASTER_IMPLEMENTATION_PROMPT.md` — lệnh thực thi sau khi chủ dự án xác nhận.

`traceability/action-layout-api.csv` là ma trận thiết kế thao tác theo nhóm; không phải log runtime. `api-disposition.csv` phân loại toàn bộ endpoint. Các file `legacy-*` là ma trận kiểm kê/bằng chứng nguồn V2 bảo toàn; **các cột Spec / New_Control_Reference cũ không phải chỉ dẫn V3**. Dùng `screen-review-v3.csv` để dẫn đến đúng đặc tả mới; cập nhật các dòng nguồn khi nghiệm thu. `action-index.json` là chỉ mục JSX, một khai báo có thể dùng nhiều nơi; không phải mỗi khai báo là một hành động nghiệp vụ riêng. `09-screen-function-api-matrix.csv` là ma trận quan hệ nguồn, không phải network log. `17-coverage-gaps.md` là giới hạn nguồn cần giải quyết khi triển khai.

Cài đặt vào `docs/ui-ux/redesign-v3/`, giữ handoff. Chỉ commit tài liệu và mã hợp lệ theo AGENTS/Constitution. Không merge main, không F11 khi chưa được phép.
