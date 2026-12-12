# Đề xuất stack công nghệ

Trạng thái đề xuất chờ phê duyệt. Lựa chọn ưu tiên cho bài tập lớn là **Python 3.13, Django 5.2 LTS, giao diện Django Templates với CSS và JavaScript, PostgreSQL 17 và psycopg 3**. Dùng cùng major PostgreSQL khi phát triển, chạy tích hợp và triển khai demo. Chọn bản vá cụ thể khi thiết lập Foundation.

## So sánh

| Quyết định | Phương án đề xuất và lý do | Phương án khả thi và đánh đổi |
|---|---|---|
| Frontend | Django Templates, HTML ngữ nghĩa, CSS responsive, JavaScript theo trang. Form kiểm tra server. Tra cứu mã vạch tại quầy hỗ trợ nhập mã và thiết bị kiểu bàn phím khi có. Dùng ít trạng thái client và một origin. | React/TypeScript thuận tiện với UI có nhiều trạng thái cục bộ và component tái sử dụng. Cần hợp đồng API, chuỗi build và test thêm. Có thể chuyển nếu nhóm ưu tiên kỹ năng React và chấp nhận chi phí. |
| Backend | Django 5.2 LTS dùng ORM, migration, auth/session, form và test có sẵn. Nhóm phải thống nhất quy ước dịch vụ để view và model dễ đọc. | ASP.NET Core MVC + EF Core phù hợp nhóm quen C# và tooling Windows. Spring Boot + Thymeleaf phù hợp nhóm quen Java. Hai phương án đều thực hiện được transaction và phiên server, cần cân nhắc kinh nghiệm nhóm và chi phí cấu hình. |
| Dữ liệu | PostgreSQL 17 có khóa hàng, ràng buộc, truy vấn tổng hợp và công cụ backup phù hợp. Chi phí là vận hành một tiến trình DB, cấu hình kết nối và migration. | SQLite thuận tiện cho demo một máy nhưng khóa ghi khác PostgreSQL và Django không áp dụng select_for_update trên SQLite. MySQL/InnoDB khả thi nếu nhóm quen hệ sinh thái và kiểm chứng lại mức cô lập, khóa và truy vấn. |
| Tác vụ nền | Management command cùng ứng dụng, tiến trình riêng với nhịp quét cấu hình được và trạng thái bền trong DB. Khôi phục được nếu tiến trình dừng. | Celery + Redis thuận tiện khi cần nhiều worker và lịch phức tạp, thêm broker và cách xử lý trùng việc. Chỉ cần cân nhắc nếu duyệt yêu cầu vận hành tương ứng. |
| Kiểm thử | Django test runner và PostgreSQL cho unit/tích hợp. Dùng TransactionTestCase cho cạnh tranh, Playwright cho luồng trình duyệt. Ít phụ thuộc tại backend. | pytest-django có fixture linh hoạt và báo cáo tiện lợi nếu nhóm đã quen. Playwright cần cài browser tương ứng trong CI. |

Django 5.2 hỗ trợ Python 3.13 và PostgreSQL 17 nằm trong dải DB hỗ trợ. Django ORM dùng được khóa hàng trên PostgreSQL. [Django 5.2](https://docs.djangoproject.com/en/5.2/releases/5.2/) · [Cơ sở dữ liệu Django](https://docs.djangoproject.com/en/5.2/ref/databases/) · [Chính sách phiên bản PostgreSQL](https://www.postgresql.org/support/versioning/)

## Repository đề xuất

| Vị trí | Nội dung |
|---|---|
| `config/` | Thiết lập Django, route gốc, cấu hình theo môi trường. |
| `apps/` | Các mô-đun nghiệp vụ. View/form và dịch vụ nằm trong mô-đun, migration cùng mô-đun sở hữu dữ liệu. |
| `templates/`, `static/` | Bố cục dùng chung, CSS và JavaScript, thư mục con theo nghiệp vụ. |
| `tests/` | Ca tích hợp liên mô-đun, trình duyệt và bộ dữ liệu tổng hợp. Unit test có thể nằm cạnh mô-đun. |
| `docs/`, `specs/`, `.specify/` | Baseline, đặc tả từng feature và cấu hình Spec Kit hiện có. |
| Root | `pyproject.toml`, lockfile, tệp mẫu cấu hình, Dockerfile/Compose khi thiết kế triển khai được duyệt. |

Đề xuất uv với `pyproject.toml` và `uv.lock`, khóa Python minor và version gói qua lockfile, tách phụ thuộc runtime/dev, CI cài theo lockfile. Phương án venv + pip với requirements khóa đầy đủ khả thi nếu nhóm muốn dùng công cụ sẵn có. Quản lý bản vá DB và image tách khỏi phụ thuộc Python. Commit migration với thay đổi model. Mỗi cập nhật dependency có mục đích và chạy lại các ca liên quan.

## Môi trường

- **Phát triển Windows 11**: PowerShell 7, Python 3.13, môi trường ảo, PostgreSQL trong Docker Desktop nếu được duyệt. PostgreSQL cài cục bộ cùng major là phương án thay thế. Seed dữ liệu giả lập có thể chạy lại, tạo tài khoản quản lý đầu tiên theo D01 với thông tin xác thực từ môi trường.
- **CI**: Đề xuất GitHub Actions runner Linux với PostgreSQL service riêng, kiểm tra migration, test backend, test đồng thời, test trình duyệt đã chọn. Lưu kết quả chạy và thông tin môi trường. Nhánh feature tích hợp lần lượt theo roadmap.
- **Demo**: Đề xuất Linux + Compose, Django WSGI qua Gunicorn, tác vụ nền chạy riêng cùng image, PostgreSQL với volume bền. Dùng reverse proxy phục vụ static và HTTPS nếu demo truy cập qua mạng. Thực hiện migration có kiểm soát trước khi khởi động phiên bản mới, tắt DEBUG, kiểm tra cấu hình triển khai, kiểm thử restart và backup/restore dữ liệu tổng hợp. [Checklist triển khai Django](https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/)
- **Đo nghiệm thu**: Ghi cấu hình máy, major/patch phụ thuộc, dữ liệu 10.000 đơn, 50 phiên theo NFR-01, thời gian làm nóng và bộ truy vấn. Đo p95 tra cứu và báo cáo riêng, so mục tiêu 2 giây và 5 giây nếu được duyệt. Phiên bản browser và kích thước viewport được ghi cùng kết quả. [NFR](06-non-functional-requirements.md)

Cổng phê duyệt cần xác nhận kinh nghiệm nhóm với Python/Django, khả năng dùng Docker, đích demo và môi trường đo. Nếu chọn .NET hoặc Java, giữ nguyên tiêu chí về giao dịch PostgreSQL, phiên có thể thu hồi, ranh giới mô-đun và truy vết. [Kiến trúc đề xuất](technical-architecture-proposal.md)
