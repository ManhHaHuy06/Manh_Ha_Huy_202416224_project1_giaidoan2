# Đặc tả hiện trạng · customer

Nguồn liệt kê theo module. Một component có thể chứa biến thể dành cho vai trò/route khác. Phản hồi, DTO và mọi điều kiện phụ thuộc trạng thái ở mục API và source tương ứng.

## SCR-CUSTOMER-001 · Trang đích hội viên

/khu-vuc/CUSTOMER · CUSTOMER

Danh tính, vai trò, điều hướng chức năng, đăng xuất, form đổi mật khẩu nội tuyến.

[Component](../18-source-documents/apps/web/src/App.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-001-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-001-initial-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-001-password-form-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-001-password-form-390.png)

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

## SCR-CUSTOMER-002 · Hồ sơ và địa chỉ

/hoi-vien · CUSTOMER

Tên, điện thoại chỉ đọc, email/ngày sinh tùy chọn. Địa chỉ có phường, thông tin nhận và mặc định; xác nhận xóa.

[Component](../18-source-documents/apps/web/src/Membership.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-002-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-002-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-MEM-02 | Xem/sửa tên, email và ngày sinh tùy chọn; không đổi số điện thoại | CUSTOMER |
| FR-MEM-03 | Thêm/sửa/xóa địa chỉ; chọn một trong ba phường phục vụ; lưu địa chỉ mặc định nếu có | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/members/me |  | Dữ liệu hiển thị hoặc empty/error |
| PATCH /api/members/me | ProfileInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/members/me/addresses |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/members/me/addresses | AddressInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PATCH /api/members/me/addresses/{id} | AddressInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| DELETE /api/members/me/addresses/{id} |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 47 | <code>&lt;Form.Item label="Họ và tên" name="name" rules={required}&gt;&lt;Input autoComplete="name" /&gt;&lt;/Form.Item&gt;</code> |
| 48 | <code>&lt;Form.Item label="Số điện thoại" name="mobile" rules={required}&gt;&lt;Input autoComplete="tel" inputMode="tel" /&gt;&lt;/Form.Item&gt;</code> |
| 49 | <code>&lt;Form.Item label="Mật khẩu" name="password" rules={required} extra="Từ 15 đến 64 ký tự."&gt;&lt;Input.Password autoComplete="new-password" /&gt;&lt;/Form.Item&gt;</code> |
| 79 | <code>&lt;Form.Item label="Họ và tên" name="name" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 80 | <code>&lt;Form.Item label="Email" name="email"&gt;&lt;Input type="email" /&gt;&lt;/Form.Item&gt;</code> |
| 81 | <code>&lt;Form.Item label="Ngày sinh" name="birthDate"&gt;&lt;Input type="date" /&gt;&lt;/Form.Item&gt;</code> |
| 99 | <code>&lt;Form.Item label="Người nhận" name="recipientName" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 100 | <code>&lt;Form.Item label="Điện thoại người nhận" name="recipientPhone" rules={required}&gt;&lt;Input inputMode="tel" /&gt;&lt;/Form.Item&gt;</code> |
| 101 | <code>&lt;Form.Item label="Phường" name="ward" rules={required}&gt;&lt;Select options={wards} /&gt;&lt;/Form.Item&gt;</code> |
| 102 | <code>&lt;Form.Item label="Địa chỉ chi tiết" name="detail" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 103 | <code>&lt;Form.Item label="Địa chỉ mặc định" name="isDefault" valuePropName="checked"&gt;&lt;Switch /&gt;&lt;/Form.Item&gt;</code> |
| 140 | <code>&lt;Form.Item label="Mã, tên hoặc số điện thoại" name="q" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 160 | <code>&lt;Form.Item label="Họ và tên" name="name" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 161 | <code>&lt;Form.Item label="Tên đăng nhập nội bộ" name="username" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 162 | <code>&lt;Form.Item label="Vai trò" name="role" rules={required}&gt;&lt;Select options={roles} /&gt;&lt;/Form.Item&gt;</code> |
| 163 | <code>{editing === 'new' &amp;&amp; &lt;Form.Item label="Mật khẩu ban đầu" name="password" rules={required}&gt;&lt;Input.Password autoComplete="new-password" /&gt;&lt;/Form.Item&gt;}</code> |
| 173 | <code>&lt;Form.Item label="Lý do" name="reason" rules={required}&gt;&lt;Input.TextArea /&gt;&lt;/Form.Item&gt;</code> |
| 50 | <code>&lt;Button htmlType="submit" type="primary" loading={operation.busy}&gt;Tạo tài khoản&lt;/Button&gt;</code> |
| 82 | <code>&lt;Button htmlType="submit" type="primary" loading={operation.busy}&gt;Lưu hồ sơ&lt;/Button&gt;</code> |
| 85 | <code>&lt;Card title="Địa chỉ nhận hàng" style={{marginTop:16}} extra={&lt;Button onClick={() =&gt; setEditing('new')}&gt;Thêm địa chỉ&lt;/Button&gt;}&gt;</code> |
| 89 | <code>&lt;Space wrap&gt;&lt;Button onClick={() =&gt; setEditing(address)}&gt;Sửa địa chỉ&lt;/Button&gt;</code> |
| 90 | <code>&lt;Popconfirm title="Xóa địa chỉ này?" okText="Xóa" cancelText="Hủy" onConfirm={() =&gt; operation.run(async () =&gt; {</code> |
| 92 | <code>},'Đã xóa địa chỉ.')}&gt;&lt;Button danger&gt;Xóa địa chỉ&lt;/Button&gt;&lt;/Popconfirm&gt;&lt;/Space&gt;</code> |
| 104 | <code>&lt;Space&gt;&lt;Button type="primary" htmlType="submit" loading={operation.busy}&gt;Lưu địa chỉ&lt;/Button&gt;&lt;Button onClick={() =&gt; setEditing(undefined)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |
| 138 | <code>{staff ? &lt;Button onClick={() =&gt; {setEditing('new');setTarget(undefined);}}&gt;Thêm nhân viên&lt;/Button&gt; :</code> |
| 141 | <code>&lt;Button type="primary" htmlType="submit" loading={operation.busy}&gt;Tìm hội viên&lt;/Button&gt;</code> |
| 149 | <code>{staff &amp;&amp; &lt;Button onClick={() =&gt; {setEditing(row);setTarget(undefined);}}&gt;Sửa nhân viên&lt;/Button&gt;}</code> |
| 150 | <code>{role === 'SUPPORT_MANAGER' &amp;&amp; row.status &amp;&amp; &lt;Button onClick={() =&gt; {setTarget(row);setEditing(undefined);}}&gt;</code> |
| 164 | <code>&lt;Space&gt;&lt;Button type="primary" htmlType="submit" loading={operation.busy}&gt;Lưu nhân viên&lt;/Button&gt;&lt;Button onClick={() =&gt; setEditing(undefined)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |
| 174 | <code>&lt;Space&gt;&lt;Button type="primary" htmlType="submit" loading={operation.busy}&gt;Xác nhận trạng thái&lt;/Button&gt;&lt;Button onClick={() =&gt; setTarget(undefined)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/membership.test.ts) · [Playwright](../18-source-documents/tests/e2e/membership.spec.ts)

## SCR-CUSTOMER-003 · Giỏ và checkout

/gio-hang · CUSTOMER

Đổi số lượng/xóa. Chọn địa chỉ, tải ưu đãi, nhập điểm, COD/trả trước, xem đơn được tạo.

[Component](../18-source-documents/apps/web/src/Sales.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-003-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-003-initial-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-003-cart-with-items-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-003-cart-with-items-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-003-checkout-prepaid-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-003-checkout-prepaid-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-CART-01 | Thêm, sửa số lượng, xóa, xem tạm tính | CUSTOMER |
| FR-ORD-01 | Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận | CUSTOMER |
| FR-PRO-02 | Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ | CUSTOMER,CASHIER |
| FR-LOY-01 | 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn | CUSTOMER,CASHIER,SYSTEM |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/sales/cart |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/cart/offers |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/cart/items/{productId} | CartLineInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PUT /api/sales/cart/items/{productId} | CartLineInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| DELETE /api/sales/cart/items/{productId} |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/members/me/addresses |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/orders | CheckoutRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/promotions/preview | PreviewInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/sales/loyalty |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/pos/attempts | PosRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 131 | <code>&lt;Form.Item label="Địa chỉ giao hàng" name="addressId" rules={[{ required: true }]}&gt;</code> |
| 132 | <code>&lt;Select options={addresses.map(row =&gt; ({ value: row.id, label: row.recipientName + ' · ' + row.detail + ', ' + row.ward }))} /&gt;</code> |
| 139 | <code>&lt;Form.Item label="Ưu đãi" name="promotionId"&gt;</code> |
| 140 | <code>&lt;Select allowClear placeholder="Chọn tối đa một ưu đãi" options={offers.map(offer =&gt; ({</code> |
| 144 | <code>&lt;Form.Item label="Điểm sử dụng" name="points" extra={maxPoints &gt;= 100 ? 'Từ 100 đến ' + maxPoints + ' điểm nếu sử dụng.' : 'Chưa đủ điều kiện dùng điểm.'}</code> |
| 150 | <code>&lt;Form.Item label="Thanh toán" name="method"&gt;</code> |
| 74 | <code>&lt;Button disabled={disabled \|\| !quantity \|\| quantity === line.quantity} onClick={() =&gt; void change(quantity!)}&gt;</code> |
| 121 | <code>&lt;Button danger disabled={operation.busy} onClick={() =&gt; void update(line)}&gt;Xóa {line.name}&lt;/Button&gt;</code> |
| 134 | <code>&lt;Button disabled={operation.busy} onClick={() =&gt; void operation.run(async () =&gt; {</code> |
| 151 | <code>&lt;Radio.Group options={[{ label: 'Khi nhận hàng (COD)', value: 'COD' }, { label: 'Trả trước mô phỏng', value: 'PREPAID' }]} /&gt;</code> |
| 154 | <code>&lt;Button type="primary" htmlType="submit" loading={operation.busy} disabled={!addresses.length \|\| cart.lines.some(line =&gt; !line.active)}&gt;</code> |
| 225 | <code>&lt;Button type="primary" disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: false })}&gt;</code> |
| 228 | <code>&lt;Button disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: true })}&gt;</code> |
| 233 | <code>&lt;Popconfirm title="Xác nhận hủy đơn hàng?" onConfirm={() =&gt; submit('cancel')} okText="Xác nhận" cancelText="Quay lại"&gt;</code> |
| 234 | <code>&lt;Button danger disabled={operation.busy}&gt;Hủy đơn hàng&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/promotion.test.ts) · [Playwright](../18-source-documents/tests/e2e/promotion.spec.ts)

## SCR-CUSTOMER-004 · Danh sách đơn online

/don-hang · CUSTOMER

Mã đơn, tổng tiền, trạng thái; mở chi tiết đúng chủ.

[Component](../18-source-documents/apps/web/src/Sales.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-004-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-004-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-ORD-02 | Xem danh sách, chi tiết, lịch sử trạng thái của mình | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/sales/orders |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/orders/{id} |  | Dữ liệu hiển thị hoặc empty/error |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 131 | <code>&lt;Form.Item label="Địa chỉ giao hàng" name="addressId" rules={[{ required: true }]}&gt;</code> |
| 132 | <code>&lt;Select options={addresses.map(row =&gt; ({ value: row.id, label: row.recipientName + ' · ' + row.detail + ', ' + row.ward }))} /&gt;</code> |
| 139 | <code>&lt;Form.Item label="Ưu đãi" name="promotionId"&gt;</code> |
| 140 | <code>&lt;Select allowClear placeholder="Chọn tối đa một ưu đãi" options={offers.map(offer =&gt; ({</code> |
| 144 | <code>&lt;Form.Item label="Điểm sử dụng" name="points" extra={maxPoints &gt;= 100 ? 'Từ 100 đến ' + maxPoints + ' điểm nếu sử dụng.' : 'Chưa đủ điều kiện dùng điểm.'}</code> |
| 150 | <code>&lt;Form.Item label="Thanh toán" name="method"&gt;</code> |
| 74 | <code>&lt;Button disabled={disabled \|\| !quantity \|\| quantity === line.quantity} onClick={() =&gt; void change(quantity!)}&gt;</code> |
| 121 | <code>&lt;Button danger disabled={operation.busy} onClick={() =&gt; void update(line)}&gt;Xóa {line.name}&lt;/Button&gt;</code> |
| 134 | <code>&lt;Button disabled={operation.busy} onClick={() =&gt; void operation.run(async () =&gt; {</code> |
| 151 | <code>&lt;Radio.Group options={[{ label: 'Khi nhận hàng (COD)', value: 'COD' }, { label: 'Trả trước mô phỏng', value: 'PREPAID' }]} /&gt;</code> |
| 154 | <code>&lt;Button type="primary" htmlType="submit" loading={operation.busy} disabled={!addresses.length \|\| cart.lines.some(line =&gt; !line.active)}&gt;</code> |
| 225 | <code>&lt;Button type="primary" disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: false })}&gt;</code> |
| 228 | <code>&lt;Button disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: true })}&gt;</code> |
| 233 | <code>&lt;Popconfirm title="Xác nhận hủy đơn hàng?" onConfirm={() =&gt; submit('cancel')} okText="Xác nhận" cancelText="Quay lại"&gt;</code> |
| 234 | <code>&lt;Button danger disabled={operation.busy}&gt;Hủy đơn hàng&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts)

## SCR-CUSTOMER-005 · Điểm và lịch sử mua

/diem · CUSTOMER

Số dư/giữ/khả dụng, lịch sử điểm và mua hai kênh; truy cập đánh giá POS.

[Component](../18-source-documents/apps/web/src/Sales.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-005-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-005-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-LOY-04 | Xem số dư, điểm giữ, khả dụng, giao dịch điểm và đơn hoàn thành hai kênh | CUSTOMER |
| FR-REV-01 | Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/sales/loyalty |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/reviews/own/{kind}/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/reviews/own/{kind}/{id} | ReviewRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 131 | <code>&lt;Form.Item label="Địa chỉ giao hàng" name="addressId" rules={[{ required: true }]}&gt;</code> |
| 132 | <code>&lt;Select options={addresses.map(row =&gt; ({ value: row.id, label: row.recipientName + ' · ' + row.detail + ', ' + row.ward }))} /&gt;</code> |
| 139 | <code>&lt;Form.Item label="Ưu đãi" name="promotionId"&gt;</code> |
| 140 | <code>&lt;Select allowClear placeholder="Chọn tối đa một ưu đãi" options={offers.map(offer =&gt; ({</code> |
| 144 | <code>&lt;Form.Item label="Điểm sử dụng" name="points" extra={maxPoints &gt;= 100 ? 'Từ 100 đến ' + maxPoints + ' điểm nếu sử dụng.' : 'Chưa đủ điều kiện dùng điểm.'}</code> |
| 150 | <code>&lt;Form.Item label="Thanh toán" name="method"&gt;</code> |
| 74 | <code>&lt;Button disabled={disabled \|\| !quantity \|\| quantity === line.quantity} onClick={() =&gt; void change(quantity!)}&gt;</code> |
| 121 | <code>&lt;Button danger disabled={operation.busy} onClick={() =&gt; void update(line)}&gt;Xóa {line.name}&lt;/Button&gt;</code> |
| 134 | <code>&lt;Button disabled={operation.busy} onClick={() =&gt; void operation.run(async () =&gt; {</code> |
| 151 | <code>&lt;Radio.Group options={[{ label: 'Khi nhận hàng (COD)', value: 'COD' }, { label: 'Trả trước mô phỏng', value: 'PREPAID' }]} /&gt;</code> |
| 154 | <code>&lt;Button type="primary" htmlType="submit" loading={operation.busy} disabled={!addresses.length \|\| cart.lines.some(line =&gt; !line.active)}&gt;</code> |
| 225 | <code>&lt;Button type="primary" disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: false })}&gt;</code> |
| 228 | <code>&lt;Button disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: true })}&gt;</code> |
| 233 | <code>&lt;Popconfirm title="Xác nhận hủy đơn hàng?" onConfirm={() =&gt; submit('cancel')} okText="Xác nhận" cancelText="Quay lại"&gt;</code> |
| 234 | <code>&lt;Button danger disabled={operation.busy}&gt;Hủy đơn hàng&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/reviews.test.ts) · [Playwright](../18-source-documents/tests/e2e/reviews.spec.ts)

## SCR-CUSTOMER-006 · Chi tiết đơn online

/don-hang/:id · CUSTOMER

Snapshot hàng, người nhận, phí, tiền, điểm, lịch sử, lần thu và hoàn. Mô phỏng/hoàn/hủy/đánh giá theo điều kiện.

[Component](../18-source-documents/apps/web/src/Sales.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-006-pending-payment-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-006-pending-payment-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-006-payment-failed-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-006-payment-failed-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-006-paid-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-006-paid-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-006-cancel-confirm-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-006-cancel-confirm-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-006-refunded-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-006-refunded-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-006-completed-order-review-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-006-completed-order-review-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-ORD-01 | Kiểm tra giỏ, địa chỉ ba phường, tồn, giá, ưu đãi, điểm; phí 15.000; giữ hàng/điểm/lượt nguyên tử; tự xác nhận | CUSTOMER |
| FR-ORD-02 | Xem danh sách, chi tiết, lịch sử trạng thái của mình | CUSTOMER |
| FR-ORD-03 | Chủ đơn được hủy khi chờ thanh toán hoặc chờ giao không có người phụ trách, kể cả sau trả đơn/giao lỗi lần một; giải phóng và hoàn nếu đã trả | CUSTOMER |
| FR-ORD-04 | Tự hủy đơn trả trước chưa thanh toán sau 15 phút, giải phóng hàng/điểm/lượt; không áp dụng COD | SYSTEM |
| FR-PAY-01 | Mô phỏng không QR, thành công/thất bại, thử lại trước hạn; server xác nhận đúng số tiền | CUSTOMER,SYSTEM |
| FR-PAY-03 | Tự động mô phỏng hoàn toàn bộ khoản đã thu gồm phí giao; lưu kết quả và thử lại nếu lỗi; không hoàn khoản chưa thu | SYSTEM |
| FR-LOY-02 | Khi hoàn thành, trừ điểm giữ và cộng điểm kiếm được; lưu sổ giao dịch | SYSTEM |
| FR-LOY-03 | Khi đơn hủy hoặc không giao được, bỏ giữ | SYSTEM |
| FR-REV-01 | Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/members/me/addresses |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/cart/offers |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/orders | CheckoutRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/sales/orders |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/orders/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/orders/{id}/cancel |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/sales/orders/{id}/payment-attempts | AttemptRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/pos/attempts/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/loyalty |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/delivery/assignments/{id}/complete | CompleteInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/pos/attempts/{id}/cash | CashRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/delivery/assignments/{id}/fail | FailInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/reviews/own/{kind}/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/reviews/own/{kind}/{id} | ReviewRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 131 | <code>&lt;Form.Item label="Địa chỉ giao hàng" name="addressId" rules={[{ required: true }]}&gt;</code> |
| 132 | <code>&lt;Select options={addresses.map(row =&gt; ({ value: row.id, label: row.recipientName + ' · ' + row.detail + ', ' + row.ward }))} /&gt;</code> |
| 139 | <code>&lt;Form.Item label="Ưu đãi" name="promotionId"&gt;</code> |
| 140 | <code>&lt;Select allowClear placeholder="Chọn tối đa một ưu đãi" options={offers.map(offer =&gt; ({</code> |
| 144 | <code>&lt;Form.Item label="Điểm sử dụng" name="points" extra={maxPoints &gt;= 100 ? 'Từ 100 đến ' + maxPoints + ' điểm nếu sử dụng.' : 'Chưa đủ điều kiện dùng điểm.'}</code> |
| 150 | <code>&lt;Form.Item label="Thanh toán" name="method"&gt;</code> |
| 74 | <code>&lt;Button disabled={disabled \|\| !quantity \|\| quantity === line.quantity} onClick={() =&gt; void change(quantity!)}&gt;</code> |
| 121 | <code>&lt;Button danger disabled={operation.busy} onClick={() =&gt; void update(line)}&gt;Xóa {line.name}&lt;/Button&gt;</code> |
| 134 | <code>&lt;Button disabled={operation.busy} onClick={() =&gt; void operation.run(async () =&gt; {</code> |
| 151 | <code>&lt;Radio.Group options={[{ label: 'Khi nhận hàng (COD)', value: 'COD' }, { label: 'Trả trước mô phỏng', value: 'PREPAID' }]} /&gt;</code> |
| 154 | <code>&lt;Button type="primary" htmlType="submit" loading={operation.busy} disabled={!addresses.length \|\| cart.lines.some(line =&gt; !line.active)}&gt;</code> |
| 225 | <code>&lt;Button type="primary" disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: false })}&gt;</code> |
| 228 | <code>&lt;Button disabled={operation.busy \|\| pending} onClick={() =&gt; void submit('payment-attempts', { simulateFailure: true })}&gt;</code> |
| 233 | <code>&lt;Popconfirm title="Xác nhận hủy đơn hàng?" onConfirm={() =&gt; submit('cancel')} okText="Xác nhận" cancelText="Quay lại"&gt;</code> |
| 234 | <code>&lt;Button danger disabled={operation.busy}&gt;Hủy đơn hàng&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/reviews.test.ts) · [Playwright](../18-source-documents/tests/e2e/reviews.spec.ts)

## SCR-CUSTOMER-007 · Đánh giá POS

/danh-gia/tai-quay/:id · CUSTOMER

Điều kiện, hạn 30 ngày, 1–5 sao, nhận xét tùy chọn; gửi một lần.

[Component](../18-source-documents/apps/web/src/Reviews.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-CUSTOMER-007-eligible-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-CUSTOMER-007-eligible-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-REV-01 | Chủ đơn hoàn thành gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn, một lần không sửa | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/reviews/own/{kind}/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/reviews/own/{kind}/{id} | ReviewRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 53 | <code>&lt;Form.Item label="Số sao" name="stars" rules={[{ required: true }]}&gt;</code> |
| 56 | <code>&lt;Form.Item label="Nhận xét (tùy chọn)" name="comment"&gt;</code> |
| 57 | <code>&lt;Input.TextArea maxLength={2000} showCount /&gt;</code> |
| 54 | <code>&lt;Radio.Group options={stars} /&gt;</code> |
| 59 | <code>&lt;Button type="primary" htmlType="submit" loading={busy}&gt;Gửi đánh giá&lt;/Button&gt;</code> |
| 100 | <code>&lt;Radio.Group aria-label="Loại đánh giá" value={kind} onChange={event =&gt; {</code> |
| 114 | <code>&lt;Button disabled={offset === 0} onClick={() =&gt; setOffset(offset - 50)}&gt;Trang trước&lt;/Button&gt;</code> |
| 115 | <code>&lt;Button disabled={list?.length !== 50} onClick={() =&gt; setOffset(offset + 50)}&gt;Trang sau&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/reviews.test.ts) · [Playwright](../18-source-documents/tests/e2e/reviews.spec.ts)

## SCR-SHARED-001 · Kiểm tra ưu đãi

/uu-dai · CUSTOMER, CASHIER

Tiền hàng, kênh và hội viên theo quyền; xem kết quả không giữ lượt.

[Component](../18-source-documents/apps/web/src/Promotion.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-SHARED-001-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-SHARED-001-initial-390.png) · [cashier 1440×900](../14-screenshots/cashier/SCR-SHARED-001-initial-1440.png) · [cashier 390×844](../14-screenshots/cashier/SCR-SHARED-001-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-PRO-02 | Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ | CUSTOMER,CASHIER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| POST /api/promotions/preview | PreviewInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/sales/cart/offers |  | Dữ liệu hiển thị hoặc empty/error |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 87 | <code>&lt;Form.Item label="Tên chương trình" name="name" rules={required}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 88 | <code>&lt;Form.Item label="Loại giảm" name="kind" rules={required}&gt;&lt;Select options={kinds} /&gt;&lt;/Form.Item&gt;</code> |
| 89 | <code>&lt;Form.Item label={kind==='PERCENT'?'Phần trăm giảm':'Mức giảm cố định (VNĐ)'} name="value" rules={required}&gt;</code> |
| 92 | <code>{kind==='PERCENT' &amp;&amp; &lt;Form.Item label="Trần giảm (VNĐ)" name="cap" rules={required}&gt;</code> |
| 95 | <code>&lt;Form.Item label="Tiền hàng tối thiểu (VNĐ)" name="minimum" rules={required}&gt;&lt;InputNumber min={0} precision={0} /&gt;&lt;/Form.Item&gt;</code> |
| 96 | <code>&lt;Form.Item label="Kênh" name="channel" rules={required}&gt;&lt;Select options={channels} /&gt;&lt;/Form.Item&gt;</code> |
| 97 | <code>&lt;Form.Item label="Bắt đầu" name="startsAt" rules={required}&gt;&lt;Input type="datetime-local" step={1} /&gt;&lt;/Form.Item&gt;</code> |
| 98 | <code>&lt;Form.Item label="Kết thúc" name="endsAt" rules={required}&gt;&lt;Input type="datetime-local" step={1} /&gt;&lt;/Form.Item&gt;</code> |
| 99 | <code>&lt;Form.Item label="Lượt mỗi hội viên" name="memberLimit" rules={required}&gt;&lt;InputNumber min={1} precision={0} /&gt;&lt;/Form.Item&gt;</code> |
| 100 | <code>&lt;Form.Item label="Kích hoạt chương trình" name="active" valuePropName="checked"&gt;&lt;Switch /&gt;&lt;/Form.Item&gt;</code> |
| 138 | <code>&lt;Input aria-label="Mã, tên hoặc số điện thoại" value={memberSearch} onChange={event=&gt;setMemberSearch(event.target.value)}/&gt;</code> |
| 147 | <code>{role==='CASHIER' &amp;&amp; &lt;Form.Item label="Hội viên (bỏ trống nếu khách vãng lai)" name="memberId"&gt;</code> |
| 148 | <code>&lt;Select allowClear options={members.map(item=&gt;({value:item.id,label:item.memberCode+' · '+item.name}))} /&gt;</code> |
| 153 | <code>&lt;Form.Item label={'Sản phẩm '+(index+1)} name={[row.name,'productId']} rules={required}&gt;</code> |
| 154 | <code>&lt;Select showSearch optionFilterProp="label" style={{minWidth:185}}</code> |
| 157 | <code>&lt;Form.Item label={'Số lượng '+(index+1)} name={[row.name,'quantity']} rules={required}&gt;</code> |
| 83 | <code>&lt;Button type="primary" onClick={() =&gt; edit('new')}&gt;Thêm chương trình&lt;/Button&gt;</code> |
| 101 | <code>&lt;Space&gt;&lt;Button htmlType="submit" type="primary" loading={operation.busy}&gt;Lưu chương trình&lt;/Button&gt;</code> |
| 102 | <code>&lt;Button onClick={() =&gt; setEditing(undefined)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |
| 109 | <code>&lt;Space wrap&gt;&lt;Button onClick={() =&gt; edit(row)}&gt;Sửa chương trình&lt;/Button&gt;</code> |
| 110 | <code>&lt;Button onClick={() =&gt; void toggle(row)} disabled={operation.busy}&gt;{row.active?'Ngừng chương trình':'Kích hoạt'}&lt;/Button&gt;&lt;/Space&gt;</code> |
| 139 | <code>&lt;Button onClick={() =&gt; void operation.run(async () =&gt;</code> |
| 160 | <code>{rows.length&gt;1 &amp;&amp; &lt;Button onClick={() =&gt; remove(row.name)}&gt;Bỏ sản phẩm&lt;/Button&gt;}</code> |
| 162 | <code>&lt;Space wrap&gt;&lt;Button onClick={() =&gt; add({quantity:1})} disabled={rows.length&gt;=50}&gt;Thêm sản phẩm&lt;/Button&gt;</code> |
| 163 | <code>&lt;Button type="primary" htmlType="submit" loading={operation.busy}&gt;Xem ưu đãi&lt;/Button&gt;&lt;/Space&gt;</code> |
| 170 | <code>&lt;Radio.Group value={selected} onChange={event =&gt; setSelected(event.target.value)}</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/promotion.test.ts) · [Playwright](../18-source-documents/tests/e2e/promotion.spec.ts)

## SCR-SHARED-002 · Hỗ trợ khách hàng

/ho-tro · CUSTOMER, SUPPORT_STAFF, SUPPORT_MANAGER

Tạo và liệt kê ticket, hội thoại văn bản, mở lại/đóng/đánh giá; nhận việc, xử lý và chuyển giao theo vai trò.

[Component](../18-source-documents/apps/web/src/CustomerSupport.tsx) · [customer 1440×900](../14-screenshots/customer/SCR-SHARED-002-initial-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-SHARED-002-initial-390.png) · [support 1440×900](../14-screenshots/support/SCR-SHARED-002-initial-1440.png) · [support 390×844](../14-screenshots/support/SCR-SHARED-002-initial-390.png) · [manager 1440×900](../14-screenshots/manager/SCR-SHARED-002-initial-1440.png) · [manager 390×844](../14-screenshots/manager/SCR-SHARED-002-initial-390.png) · [support 1440×900](../14-screenshots/support/SCR-SHARED-002-assigned-ticket-1440.png) · [support 390×844](../14-screenshots/support/SCR-SHARED-002-assigned-ticket-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-SHARED-002-resolved-ticket-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-SHARED-002-resolved-ticket-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-SHARED-002-close-confirm-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-SHARED-002-close-confirm-390.png) · [customer 1440×900](../14-screenshots/customer/SCR-SHARED-002-closed-review-1440.png) · [customer 390×844](../14-screenshots/customer/SCR-SHARED-002-closed-review-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-SUP-01 | Khách nhập chủ đề, nhóm, nội dung, đơn tùy chọn | CUSTOMER |
| FR-SUP-02 | SYSTEM chọn nhân viên hoạt động, sẵn sàng, ít ticket chưa đóng nhất; không giới hạn; nếu không có thì chờ | SYSTEM |
| FR-SUP-03 | Chỉ văn bản; khách và nhân viên phụ trách gửi/xem; quản lý chỉ đọc để giám sát | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER (đọc) |
| FR-SUP-04 | Nhân viên ghi kết quả RESOLVED; khách xác nhận đóng hoặc yêu cầu xử lý lại; không tự đóng | CUSTOMER,SUPPORT_STAFF |
| FR-SUP-05 | Khách xem ticket mình, nhân viên xem ticket phụ trách, quản lý xem toàn bộ và hàng chờ | CUSTOMER,SUPPORT_STAFF,SUPPORT_MANAGER |
| FR-SUP-06 | Quản lý chuyển ticket đã có người phụ trách ở IN_PROGRESS, WAITING_CUSTOMER hoặc RESOLVED sang nhân viên CSKH đang hoạt động và bật nhận việc; giữ trạng thái và lưu lịch sử | SUPPORT_MANAGER |
| FR-SUP-07 | Nhân viên CSKH bật/tắt sẵn sàng nhận ticket mới; ticket cũ vẫn xử lý; sau mở khóa mặc định tắt nhận việc | SUPPORT_STAFF |
| FR-REV-03 | Chủ ticket CLOSED gửi 1–5 sao trong 30 ngày, nhận xét tùy chọn; một lần không sửa | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| POST /api/support/tickets | TicketRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/support/tickets |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/support/tickets/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/support/tickets/{id}/messages | TextRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/support/tickets/{id}/wait |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/support/tickets/{id}/resolve | TextRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/support/tickets/{id}/reopen |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/support/tickets/{id}/close |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/support/recipients |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/support/tickets/{id}/transfer | TransferRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/support/availability |  | Dữ liệu hiển thị hoặc empty/error |
| PATCH /api/support/availability | AvailabilityRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/reviews/own/{kind}/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/reviews/own/{kind}/{id} | ReviewRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 130 | <code>&lt;Form.Item label="Chủ đề" name="subject" rules={[{ required:true, whitespace:true }]}&gt;</code> |
| 131 | <code>&lt;Input maxLength={160} /&gt;</code> |
| 133 | <code>&lt;Form.Item label="Nhóm yêu cầu" name="category" rules={[{ required:true, whitespace:true }]}&gt;</code> |
| 134 | <code>&lt;Input maxLength={80} /&gt;</code> |
| 136 | <code>&lt;Form.Item label="Đơn liên quan" name="orderId"&gt;</code> |
| 137 | <code>&lt;Select allowClear placeholder="Có thể bỏ trống" options={orders.map(order =&gt; ({</code> |
| 141 | <code>&lt;Form.Item label="Nội dung yêu cầu" name="message" rules={[{ required:true, whitespace:true }]}&gt;</code> |
| 142 | <code>&lt;Input.TextArea maxLength={4000} /&gt;</code> |
| 171 | <code>&lt;Form.Item label={resolving ? 'Kết quả giải quyết' : 'Tin nhắn'} name="text" rules={[{ required:true, whitespace:true }]}&gt;</code> |
| 172 | <code>&lt;Input.TextArea maxLength={4000} /&gt;</code> |
| 190 | <code>&lt;Select aria-label="Nhân viên nhận bàn giao" value={target} onChange={setTarget} placeholder="Nhân viên nhận bàn giao"</code> |
| 119 | <code>&lt;Switch aria-label="Sẵn sàng nhận việc" checked={available} loading={busy} onChange={value =&gt; void run(async () =&gt;</code> |
| 144 | <code>&lt;Button type="primary" htmlType="submit" loading={busy}&gt;Gửi yêu cầu&lt;/Button&gt;</code> |
| 152 | <code>&lt;Button disabled={busy} onClick={() =&gt; void run(async () =&gt; {</code> |
| 175 | <code>&lt;Button type="primary" htmlType="submit" loading={busy}&gt;{resolving ? 'Lưu kết quả' : 'Gửi tin nhắn'}&lt;/Button&gt;</code> |
| 176 | <code>{resolving &amp;&amp; &lt;Button onClick={() =&gt; { setResolving(false); replyForm.resetFields(); }}&gt;Quay lại&lt;/Button&gt;}</code> |
| 178 | <code>&lt;Button disabled={busy} onClick={() =&gt; void submit('wait')}&gt;Chờ khách phản hồi&lt;/Button&gt;}</code> |
| 180 | <code>&lt;Button disabled={busy} onClick={() =&gt; { replyForm.resetFields(); setResolving(true); }}&gt;Ghi kết quả giải quyết&lt;/Button&gt;}</code> |
| 182 | <code>&lt;Button disabled={busy} onClick={() =&gt; void submit('reopen')}&gt;Yêu cầu xử lý lại&lt;/Button&gt;</code> |
| 183 | <code>&lt;Popconfirm title="Xác nhận đã giải quyết yêu cầu?" onConfirm={() =&gt; submit('close')} okText="Xác nhận" cancelText="Quay lại"&gt;</code> |
| 184 | <code>&lt;Button disabled={busy}&gt;Xác nhận đóng&lt;/Button&gt;</code> |
| 195 | <code>&lt;Button disabled={busy \|\| !target} onClick={() =&gt; void submit('transfer',{recipientId:target})}&gt;Chuyển giao&lt;/Button&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/support.test.ts) · [Playwright](../18-source-documents/tests/e2e/support.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/reviews.test.ts) · [Playwright](../18-source-documents/tests/e2e/reviews.spec.ts)

[API và lỗi](../07-api-catalog.md) · [Trạng thái và dữ liệu](../10-data-dictionary.md) · [Luồng](../05-user-flows.md)
