# Rà soát UML và điểm cần Clarify

- Giữ nguyên BD/Q/C/A04, D01–D16 của V1.1. Không bổ sung nghiệp vụ.
- D07-A đã được xác nhận: ứng dụng chỉ khóa sau bàn giao hoặc hoàn tất. Khẩn cấp xử lý ngoài ứng dụng. D11 về timeout và đối soát POS vẫn chặn phần Implement liên quan.
- Giỏ hàng: docs/09 ghi 1..N dòng, FR-CART-01 cho phép xóa; UML dùng 0..N trước checkout, đơn phải 1..N. Xác nhận trong Clarify.
- PUBLIC là truy cập công khai (bao gồm khách đã đăng nhập khi xem danh mục), không phải quyền mới; đăng nhập ALL là mục tiêu của sáu vai trò trước xác thực. SYSTEM không là tác nhân ngoài.
- Use Case tổng thể gom nhóm, không thay thế quyền chi tiết. Không vẽ include/extend khi chưa xác định ngữ nghĩa bắt buộc/tùy chọn.
- POS thanh toán thất bại chưa rõ kết quả: không giải phóng trước đối soát. D11 chặn.
- Ticket RESOLVED tính tải, không tự đóng; khóa khách không làm tự đóng.
- Tồn ghi sổ gồm hàng đang giao; giả định hàng quay về trước giải phóng.
- Mô hình miền là khái niệm, các bội số và thực thể phụ sẽ được tinh chỉnh ở Plan.
- NFR và AT chỉ là mục tiêu/ca kiểm thử, chưa thực thi. Không có kiểm chứng runtime hoặc render PlantUML trong môi trường này.
