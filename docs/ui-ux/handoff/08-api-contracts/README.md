# Hợp đồng API

[runtime-openapi.json](runtime-openapi.json) xuất trực tiếp từ GET /api/docs-json trên Docker Compose. Khớp tập decorator trong mã. Nhiều endpoint chỉ công bố success status, chưa mô tả response body, validation hoàn chỉnh hoặc lỗi nghiệp vụ. Tham chiếu [API](../07-api-catalog.md), [kiểu frontend và migration](../10-data-dictionary.md) và [mã nguồn](../15-source-code-map.md). Ví dụ quan sát GET /api/health trả {"status":"ok"}. Không đưa dữ liệu định danh hoặc session vào ví dụ.

Response báo cáo có viewedAt, các field M01–M28 và chỉ báo chưa có ngày đăng ký. [Hợp đồng báo cáo](../11-reporting-metrics.md).
[Chiết xuất tĩnh từ TypeScript](source-contract.json) ghi handler, binding, kiểm tra CSRF, biểu thức gọi service và validation DTO.
