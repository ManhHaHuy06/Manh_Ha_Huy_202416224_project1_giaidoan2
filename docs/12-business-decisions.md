# Quyết định nghiệp vụ

BD, Q, C là quyết định người dùng; C mới nhất ưu tiên hơn Q và BD khi xung đột. Axx cũ hết hiệu lực như nguồn độc lập. Dxx là quy ước phân tích để triển khai, không giả mạo phê duyệt riêng.

| ID | Quyết định |
| --- | --- |
| BD-01 | Một siêu thị |
| BD-02 | Web responsive; hiệu chỉnh từ 5 thành 6 vai trò do BD-04 |
| BD-03 | Định danh hội viên bằng số điện thoại |
| BD-04 | Thêm nhân viên quản lý hàng hóa |
| BD-05 | Tự động xác nhận đơn online |
| BD-06 | Thanh toán online mô phỏng, COD và tại quầy |
| BD-07 | Nhân viên tự nhận đơn giao |
| BD-08 | Tối đa hai lần giao |
| BD-09 | Tích điểm và dùng điểm giảm giá |
| BD-10 | 10.000 VNĐ = 1 điểm |
| BD-11 | Giảm cố định hoặc phần trăm cấp đơn |
| BD-12 | Tối đa một chương trình mỗi đơn |
| BD-13 | Support Ticket kết hợp hội thoại |
| BD-14 | Đánh giá toàn bộ đơn |
| BD-15 | Quản lý CSKH quản lý bốn nhóm theo Q97 (thay thế quyết định ba nhóm) |
| BD-16 | Trả hàng sau hoàn thành ngoài MVP |


## Quyết định Q đã xác nhận
| ID | Quyết định |
| --- | --- |
| Q16 | Một hạng hội viên |
| Q04 | Không đổi số điện thoại |
| Q08–Q13 | 1 điểm = 100 VNĐ, tối thiểu 100, tối đa 20%, không hết hạn; tích điểm trên tiền hàng thực trả |
| Q12 | Kết hợp điểm và một khuyến mãi |
| Q76 | Khách đồng ý bằng lời nói tại quầy, thu ngân ghi nhận |
| Q20 | Đơn vị nguyên/đóng gói |
| Q23 | Danh mục, sản phẩm, tồn, lịch sử điều chỉnh |
| Q27 | 15 phút chờ thanh toán trước |
| Q33 | Chọn ưu đãi đủ điều kiện |
| Q39 | Giới hạn lượt mỗi hội viên |
| Q43–Q44 | Không đơn tối thiểu, phí 15.000, không miễn phí |
| Q47 | Hủy trước nhận giao; C09 làm rõ khi trả đơn |
| Q65 | Bàn giao COD ngoài hệ thống |
| Q77 | Tự động phân công ticket |
| Q89 | Đánh giá hỗ trợ 1–5 sao |
| Q97 | Quản lý cả bốn nhóm nhân viên |
| Q110 | Chỉ thống kê cơ bản |
| Q117 | Không cá nhân hóa; C03 thu hẹp chỉ hội viên |

## Quyết định C đã xác nhận
| ID | Quyết định |
| --- | --- |
| C01 | Không OTP, không quên mật khẩu |
| C02 | Quản lý khóa/mở khóa hội viên, ghi lý do |
| C03 | Chỉ hội viên hưởng mọi khuyến mãi |
| C04 | Chỉ xét giá trị đơn, đối tượng, kênh, thời gian, số lượt |
| C05 | Bổ sung hàng, điều chỉnh tăng giảm có lý do, tự động xuất bán |
| C06 | Mã vạch và ngưỡng cảnh báo riêng |
| C07 | Online mô phỏng không QR |
| C08 | POS tiền mặt và chuyển khoản mô phỏng |
| C09 | Trả đơn chưa giao; khách được tự hủy khi chưa có người phụ trách |
| C10 | Giao lại một lần không thêm phí; lần hai thất bại hoàn toàn bộ tiền đã trả |
| C11 | Least Workload theo ticket chưa kết thúc |
| C12 | Không giới hạn ticket mỗi nhân viên |
| C13 | Quản lý chuyển giao ticket. Chủ dự án xác nhận ngày 2026-12-13 chỉ chuyển ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED và giữ nguyên trạng thái. Ticket OPEN do hệ thống phân công theo FIFO và Least Workload. Người nhận chuyển giao phải là nhân viên CSKH đang hoạt động và bật nhận việc theo xác nhận của chủ dự án. |
| C14 | Chỉ đóng khi khách xác nhận |
| C15 | Hội thoại chỉ văn bản |
| C16 | Đánh giá trong 30 ngày từ hoàn thành/đóng |
| C17 | Không chỉnh sửa đánh giá |
| C18 | Không trung tâm thông báo; chỉ hiển thị trạng thái |

## A04 — chính sách giao hàng đã xác nhận
Chỉ phường Hoàng Mai, Hai Bà Trưng, Đống Đa thuộc Hà Nội; phí 15.000 VNĐ/đơn online. Không miễn phí, không giá trị tối thiểu (Q43–Q44).

## Quy ước phân tích bổ sung
| ID | Quy ước / giới hạn |
| --- | --- |
| D01 | Chỉ tài khoản quản lý đầu tiên được khởi tạo; quản lý tạo bốn nhóm nhân viên. Một vai trò mỗi tài khoản. |
| D02 | Chờ giao lại lần một hoặc trả đơn trước giao: khách được hủy khi không có người phụ trách. Không tính trả đơn là lần giao. |
| D03 | Giảm % làm tròn xuống VNĐ; số tiền 0 được ghi nhận thanh toán nội bộ 0, không gọi mô phỏng thu/hoàn. |
| D04 | Khách vãng lai mua POS, không gắn hội viên hồi tố; danh mục công khai; không mua online. |
| D05 | Tồn ghi sổ gồm hàng đang giao đã giữ; chỉ xuất bán khi hoàn thành. D05-A (chủ dự án xác nhận 2026-12-13): chỉ xác nhận giao thất bại sau khi hàng đã về kho. Lần đầu mở lại nhận giao hoặc hủy, lần cuối mới giải phóng. Hàng hỏng điều chỉnh riêng. |
| D06 | Nhân viên CSKH ACTIVE và AVAILABLE mới nhận; tải gồm IN_PROGRESS, WAITING_CUSTOMER, RESOLVED; bằng tải ưu tiên lâu nhất chưa phân công, rồi mã; hàng chờ FIFO. Chủ dự án xác nhận nhân viên CSKH sau mở khóa luôn tắt nhận việc, phải tự bật lại mới đủ điều kiện. |
| D07 | Khóa tài khoản không xóa lịch sử. D07-A (chủ dự án xác nhận 2026-12-13): MVP chỉ khóa sau bàn giao hoặc hoàn tất việc. Khẩn cấp xử lý ngoài ứng dụng; yêu cầu khóa bị từ chối không đổi công việc hoặc hàng đang giao. |
| D08 | Tiền VNĐ nguyên, múi giờ Asia/Ho_Chi_Minh; kỳ [start,end). 30 ngày đánh giá tính từ timestamp hoàn thành/đóng, hết hạn tại mốc +30 ngày. |
| D09 | Khách bị khóa không thực hiện thao tác xác thực mới; đơn cũ và hoàn tiền vẫn xử lý. Ticket RESOLVED không tự đóng kể cả khách bị khóa; hiển thị tồn đọng. |
| D10 | Mô phỏng thanh toán có thành công/thất bại/thử lại; hoàn tiền có trạng thái lỗi và thử lại an toàn; chưa thu thì không hoàn. |
| D11 | POS giữ hàng/điểm/lượt khi bắt đầu thanh toán; Chủ dự án chốt ngày 2026-12-13: tại mốc 15 phút từ lúc bắt đầu thanh toán và giữ nguồn lực thành công, giao dịch còn chưa rõ kết quả chuyển Chờ đối soát. Tiếp tục giữ và chặn thu lại. Chủ dự án chọn đối soát tiền mặt theo số tiền thực nhận được kiểm tra và ghi cho đúng giao dịch, chuyển khoản mô phỏng theo kết quả cuối do hệ thống ghi cho đúng lần thu. Thiếu căn cứ thì tiếp tục Chờ đối soát. Chủ dự án chọn chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt. Vắng mặt hoặc khóa tài khoản thì giữ Chờ đối soát và tài nguyên. Chủ dự án chọn kết thúc lần thu và nhả tồn, điểm, lượt ngay khi có căn cứ xác nhận chưa thu. Thử lại tạo lần thu mới sau khi kiểm tra giá, tồn, ưu đãi và điểm hiện hành, rồi giữ lại nguyên tử. Chủ dự án chọn ghi khoản thu chuyển khoản mô phỏng thành công đến muộn sau khi đóng lần thu là khoản ngoại lệ và tự động hoàn toàn bộ đúng một lần. Không mở lại lần thu cũ, thay đổi lần thu mới, giữ lại tài nguyên hay tạo hóa đơn cho khoản này. |
| D12 | Điều kiện khuyến mãi chốt tại tạo đơn/checkout POS; giữ lượt, hoàn lượt khi kết thúc không thành công; không hồi tố khi hết hạn. F04-A (2026-12-13): từ chối hạ giới hạn xuống dưới lượt đã dùng + đang giữ của bất kỳ hội viên nào. |
| D13 | Đánh giá hỗ trợ gắn toàn ticket; nếu thống kê theo người thì ghi nhận người giải quyết cuối cùng; không suy diễn hiệu suất cá nhân. Chủ dự án xác nhận quyền đọc của CSKH thuộc người phụ trách tại thời điểm đóng ticket; quản lý giữ quyền đọc. Chủ dự án xác nhận CSKH chỉ xem đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách khi đóng. |
| D14 | Nhân viên trả đơn chỉ trước bắt đầu giao; ghi lịch sử nhận/trả; chỉ tính lần giao khi bắt đầu. Không hỗ trợ sửa đơn đã xác nhận. |
| D15 | Không OTP và xác nhận điểm POS bằng lời nói là giới hạn bảo mật demo; chỉ dữ liệu giả lập. Không tự bổ sung cơ chế xác minh. |
| D16 | Địa chỉ chọn ba phường Hà Nội và nhập chi tiết; không xác minh địa lý tự động, không GPS; phí cố định 15.000, POS 0. |

Dxx là phương án phân tích được đề xuất để nhất quán hóa, không phải quyết định được người dùng xác nhận từng mục. D07-A đã được xác nhận. D11 đã được chủ dự án làm rõ tại F07; các quy ước khác cần rà soát trong Clarify nếu có ảnh hưởng.

**F05-PAY-A (2026-12-13, chủ dự án phê duyệt)**. Khi đã có khoản thanh toán hợp lệ và phát sinh khoản thu dư riêng, chi tiết đơn giữ Đã thanh toán (PAID) khi khoản hợp lệ còn hiệu lực. Trạng thái hoàn được hiển thị trên giao dịch dư. Hoàn toàn bộ khoản dư theo lần thu và giữ tiến trình giao hiện tại.

**F05-CART-A (2026-12-13, chủ dự án phê duyệt)**. Giữ giỏ hoạt động khi xóa dòng cuối. Dùng lại giỏ khi thêm sản phẩm. Giỏ có 0–N dòng. Đơn luôn có ít nhất một dòng.
