# Đặc tả hiện trạng · delivery-staff

Nguồn liệt kê theo module. Một component có thể chứa biến thể dành cho vai trò/route khác. Phản hồi, DTO và mọi điều kiện phụ thuộc trạng thái ở mục API và source tương ứng.

## SCR-DELIVERY-001 · Trang đích giao hàng

/khu-vuc/DELIVERY_STAFF · DELIVERY_STAFF

Danh tính, điều hướng giao hàng, đăng xuất và đổi mật khẩu.

[Component](../18-source-documents/apps/web/src/App.tsx) · [delivery 1440×900](../14-screenshots/delivery/SCR-DELIVERY-001-initial-1440.png) · [delivery 390×844](../14-screenshots/delivery/SCR-DELIVERY-001-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-AUTH-02 | Kết thúc phiên hiện tại | ALL |
| FR-AUTH-03 | Xác minh mật khẩu cũ, kiểm tra mật khẩu mới, cập nhật | ALL |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| POST /api/auth/logout |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/auth/password | PasswordInput, currentPassword, newPassword | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 71 | <code>&lt;Form.Item name="identifier" label={customer ? 'Số điện thoại' : 'Tên đăng nhập'}</code> |
| 73 | <code>&lt;Input autoComplete="username" inputMode={customer ? 'tel' : 'text'} maxLength={128} size="large" /&gt;</code> |
| 75 | <code>&lt;Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu.' }]}&gt;</code> |
| 76 | <code>&lt;Input.Password autoComplete="current-password" maxLength={256} size="large" /&gt;</code> |
| 156 | <code>&lt;Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true }]}&gt;</code> |
| 157 | <code>&lt;Input.Password autoComplete="current-password" /&gt;</code> |
| 159 | <code>&lt;Form.Item name="newPassword" label="Mật khẩu mới" extra="Sử dụng từ 15 đến 64 ký tự."</code> |
| 161 | <code>&lt;Input.Password autoComplete="new-password" /&gt;</code> |
| 78 | <code>&lt;Button type="primary" htmlType="submit" loading={busy} block size="large"&gt;Đăng nhập&lt;/Button&gt;</code> |
| 151 | <code>&lt;Button onClick={() =&gt; setChanging(!changing)} disabled={busy}&gt;{changing ? 'Đóng' : 'Đổi mật khẩu'}&lt;/Button&gt;</code> |
| 152 | <code>&lt;Button type="primary" onClick={() =&gt; void action(auth.logout)} loading={busy &amp;&amp; !changing}&gt;Đăng xuất&lt;/Button&gt;</code> |
| 163 | <code>&lt;Button htmlType="submit" type="primary" loading={busy}&gt;Lưu mật khẩu&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/auth.test.ts) · [Playwright](../18-source-documents/tests/e2e/auth.spec.ts)

## SCR-DELIVERY-002 · Hàng chờ, công việc và lịch sử

/giao-hang · DELIVERY_STAFF

Nhận, bắt đầu, trả trước giao, hoàn thành và COD, thất bại có lý do và hàng đã về kho. Địa chỉ chỉ sau nhận.

[Component](../18-source-documents/apps/web/src/Delivery.tsx) · [delivery 1440×900](../14-screenshots/delivery/SCR-DELIVERY-002-initial-1440.png) · [delivery 390×844](../14-screenshots/delivery/SCR-DELIVERY-002-initial-390.png) · [delivery 1440×900](../14-screenshots/delivery/SCR-DELIVERY-002-assigned-1440.png) · [delivery 390×844](../14-screenshots/delivery/SCR-DELIVERY-002-assigned-390.png) · [delivery 1440×900](../14-screenshots/delivery/SCR-DELIVERY-002-shipping-1440.png) · [delivery 390×844](../14-screenshots/delivery/SCR-DELIVERY-002-shipping-390.png) · [delivery 1440×900](../14-screenshots/delivery/SCR-DELIVERY-002-delivered-1440.png) · [delivery 390×844](../14-screenshots/delivery/SCR-DELIVERY-002-delivered-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-DLV-01 | Xem hàng chờ tối thiểu, nhận đơn bằng thao tác độc quyền | DELIVERY_STAFF |
| FR-DLV-02 | Người phụ trách xác nhận bắt đầu | DELIVERY_STAFF |
| FR-DLV-03 | Đúng người phụ trách; COD xác nhận thu đủ; hoàn thành và quyết toán tồn/điểm/lượt một lần | DELIVERY_STAFF |
| FR-DLV-04 | Ghi lý do và xác nhận hàng đã về kho; lần một về hàng chờ, giữ tài nguyên; lần hai kết thúc, giải phóng, hoàn toàn bộ khoản đã thu; không thêm phí | DELIVERY_STAFF |
| FR-DLV-05 | Xem các lần giao do mình phụ trách | DELIVERY_STAFF |
| FR-DLV-06 | Người phụ trách trả đơn ASSIGNED chưa bắt đầu, ghi lý do; không tính lần giao; đưa về hàng chờ | DELIVERY_STAFF |
| FR-PAY-02 | Nhân viên giao xác nhận giao và thu đủ số tiền trong cùng thao tác | DELIVERY_STAFF |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/delivery/queue |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/delivery/assigned |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/delivery/orders/{id}/claim |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/delivery/assignments/{id}/start |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/delivery/assignments/{id}/complete | CompleteInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/delivery/assignments/{id}/fail | FailInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/delivery/history |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/delivery/assignments/{id}/return | ReasonInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 105 | <code>&lt;Form.Item label="Số tiền COD đã thu" name="codReceived" rules={[{ required: true }]}&gt;</code> |
| 109 | <code>&lt;Form.Item label={command === 'return' ? 'Lý do trả đơn' : 'Lý do giao thất bại'} name="reason"</code> |
| 111 | <code>&lt;Input.TextArea maxLength={500} /&gt;</code> |
| 113 | <code>{command === 'fail' &amp;&amp; &lt;Form.Item name="stockReturned" valuePropName="checked" initialValue={false}</code> |
| 81 | <code>&lt;Button onClick={() =&gt; void run(async () =&gt; undefined)} loading={busy}&gt;Làm mới&lt;/Button&gt;</code> |
| 94 | <code>&lt;Button type="primary" disabled={busy} onClick={() =&gt; void act(path + 'start')}&gt;Bắt đầu giao&lt;/Button&gt;</code> |
| 95 | <code>&lt;Button disabled={busy} onClick={() =&gt; setEditing({ id: order.id, command: 'return' })}&gt;Trả đơn&lt;/Button&gt;</code> |
| 97 | <code>&lt;Button type="primary" disabled={busy} onClick={() =&gt; setEditing({ id: order.id, command: 'complete' })}&gt;</code> |
| 100 | <code>&lt;Button disabled={busy} onClick={() =&gt; setEditing({ id: order.id, command: 'fail' })}&gt;Báo giao thất bại&lt;/Button&gt;</code> |
| 118 | <code>&lt;Button htmlType="submit" type="primary" loading={busy}&gt;Lưu kết quả giao&lt;/Button&gt;</code> |
| 119 | <code>&lt;Button disabled={busy} onClick={() =&gt; setEditing(undefined)}&gt;Quay lại&lt;/Button&gt;</code> |
| 129 | <code>&lt;Button disabled={busy} onClick={() =&gt; void act('orders/' + row.orderId + '/claim')}&gt;Nhận đơn&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/delivery.test.ts) · [Playwright](../18-source-documents/tests/e2e/delivery.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts)

[API và lỗi](../07-api-catalog.md) · [Trạng thái và dữ liệu](../10-data-dictionary.md) · [Luồng](../05-user-flows.md)
