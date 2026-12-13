# Đặc tả hiện trạng · cashier

Nguồn liệt kê theo module. Một component có thể chứa biến thể dành cho vai trò/route khác. Phản hồi, DTO và mọi điều kiện phụ thuộc trạng thái ở mục API và source tương ứng.

## SCR-CASHIER-001 · Trang đích thu ngân

/khu-vuc/CASHIER · CASHIER

Danh tính, điều hướng POS, đăng xuất và đổi mật khẩu.

[Component](../18-source-documents/apps/web/src/App.tsx) · [cashier 1440×900](../14-screenshots/cashier/SCR-CASHIER-001-initial-1440.png) · [cashier 390×844](../14-screenshots/cashier/SCR-CASHIER-001-initial-390.png)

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

## SCR-CASHIER-002 · Bán tại quầy

/ban-tai-quay · CASHIER

Tìm hàng, hội viên tùy chọn, ưu đãi/điểm với xác nhận lời nói, tiền mặt/chuyển khoản mô phỏng, đối soát và hóa đơn.

[Component](../18-source-documents/apps/web/src/PointOfSale.tsx) · [cashier 1440×900](../14-screenshots/cashier/SCR-CASHIER-002-initial-1440.png) · [cashier 390×844](../14-screenshots/cashier/SCR-CASHIER-002-initial-390.png) · [cashier 1440×900](../14-screenshots/cashier/SCR-CASHIER-002-cash-confirmation-1440.png) · [cashier 390×844](../14-screenshots/cashier/SCR-CASHIER-002-cash-confirmation-390.png) · [cashier 1440×900](../14-screenshots/cashier/SCR-CASHIER-002-paid-invoice-1440.png) · [cashier 390×844](../14-screenshots/cashier/SCR-CASHIER-002-paid-invoice-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-POS-01 | Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm | CASHIER |
| FR-POS-02 | Tiền mặt hoặc chuyển khoản mô phỏng; kiểm tra và giữ tài nguyên khi bắt đầu thanh toán, quyết toán khi thành công; phí giao 0 | CASHIER. Chỉ thu ngân lập giao dịch đang hoạt động được ghi đối soát tiền mặt của giao dịch đó. |
| FR-POS-03 | Thu ngân xem giao dịch mình lập và chi tiết | CASHIER |
| FR-PRO-02 | Chỉ hội viên; chọn tối đa một ưu đãi đủ điều kiện; kiểm tra lượt đã dùng và đang giữ | CUSTOMER,CASHIER |
| FR-LOY-01 | 1 điểm = 100 VNĐ; tối thiểu 100, tối đa 20% tiền hàng sau khuyến mãi; giữ số điểm chọn; không hết hạn | CUSTOMER,CASHIER,SYSTEM |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/catalog/categories |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/members/search |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/pos/attempts | PosRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/pos/attempts |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/pos/attempts/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/pos/attempts/{id}/cash | CashRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/pos/attempts/{id}/simulate | SimulationRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/pos/invoices |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/pos/invoices/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/promotions/preview | PreviewInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/sales/cart/offers |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/orders | CheckoutRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/sales/loyalty |  | Dữ liệu hiển thị hoặc empty/error |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 159 | <code>&lt;Input aria-label="Tên, SKU hoặc mã vạch" value={query} onChange={event =&gt; setQuery(event.target.value)} /&gt;</code> |
| 162 | <code>&lt;Select aria-label="Sản phẩm POS" showSearch optionFilterProp="label" value={product} onChange={setProduct}</code> |
| 179 | <code>&lt;Input aria-label="Mã, tên hoặc số điện thoại hội viên" value={memberQuery}</code> |
| 185 | <code>&lt;Form.Item label="Hội viên" name="memberId"&gt;</code> |
| 186 | <code>&lt;Select allowClear placeholder="Khách vãng lai" onChange={invalidateOffers}</code> |
| 197 | <code>&lt;Form.Item label="Ưu đãi" name="promotionId"&gt;</code> |
| 198 | <code>&lt;Select allowClear options={offers.map(row =&gt; ({ value: row.campaignId, label: row.name + ' · ' + vnd.format(row.discount) }))} /&gt;</code> |
| 200 | <code>&lt;Form.Item label="Điểm sử dụng" name="points" extra={member ? 'Điểm khả dụng ' + member.availablePoints : undefined}</code> |
| 204 | <code>{points &gt; 0 &amp;&amp; &lt;Form.Item name="consent" valuePropName="checked"&gt;</code> |
| 208 | <code>&lt;Form.Item label="Phương thức thu" name="method"&gt;</code> |
| 209 | <code>&lt;Select options={[{ value: 'CASH', label: 'Tiền mặt' }, { value: 'TRANSFER', label: 'Chuyển khoản mô phỏng' }]} /&gt;</code> |
| 224 | <code>&lt;Form.Item name="received" label="Tiền mặt thực nhận" rules={[{ required: true }]}&gt;</code> |
| 160 | <code>&lt;Button disabled={busy} onClick={() =&gt; void run(async () =&gt;</code> |
| 166 | <code>&lt;Button disabled={busy \|\| !product \|\| lines.length &gt;= 50} onClick={selectProduct}&gt;Thêm vào giao dịch&lt;/Button&gt;</code> |
| 175 | <code>&lt;Button disabled={busy} onClick={() =&gt; changeLines(lines.filter(row =&gt; row.productId !== line.productId))}&gt;Xóa&lt;/Button&gt;</code> |
| 181 | <code>&lt;Button disabled={busy} onClick={() =&gt; void run(async () =&gt;</code> |
| 190 | <code>&lt;Button disabled={busy \|\| !lines.length} onClick={() =&gt; void run(async () =&gt; {</code> |
| 212 | <code>&lt;Button type="primary" htmlType="submit" loading={busy} disabled={!lines.length}&gt;Bắt đầu thanh toán&lt;/Button&gt;</code> |
| 227 | <code>&lt;Button htmlType="submit" type="primary" loading={busy}&gt;Ghi nhận tiền mặt&lt;/Button&gt;</code> |
| 229 | <code>&lt;Button disabled={busy} onClick={() =&gt; void record('simulate', { success: true })}&gt;Mô phỏng đã thu&lt;/Button&gt;</code> |
| 230 | <code>&lt;Button disabled={busy} onClick={() =&gt; void record('simulate', { success: false })}&gt;Mô phỏng chưa thu&lt;/Button&gt;</code> |
| 233 | <code>{attempt.status === 'CANCELLED' &amp;&amp; &lt;Button onClick={prepareRetry}&gt;Chuẩn bị lần thu mới&lt;/Button&gt;}</code> |
| 241 | <code>{attempts.map(row =&gt; &lt;p key={row.id}&gt;&lt;Button disabled={busy} onClick={() =&gt; void run(async () =&gt;</code> |
| 244 | <code>{invoices.map(row =&gt; &lt;p key={row.id}&gt;&lt;Button disabled={busy} onClick={() =&gt; void run(async () =&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/pos.test.ts) · [Playwright](../18-source-documents/tests/e2e/pos.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/promotion.test.ts) · [Playwright](../18-source-documents/tests/e2e/promotion.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts)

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

## SCR-SHARED-003 · Tra cứu hội viên

/tra-cuu-hoi-vien · CASHIER, SUPPORT_STAFF, SUPPORT_MANAGER

Tìm từ khóa; trường theo quyền, quản lý đổi trạng thái có lý do.

[Component](../18-source-documents/apps/web/src/Membership.tsx) · [cashier 1440×900](../14-screenshots/cashier/SCR-SHARED-003-initial-1440.png) · [cashier 390×844](../14-screenshots/cashier/SCR-SHARED-003-initial-390.png) · [support 1440×900](../14-screenshots/support/SCR-SHARED-003-initial-1440.png) · [support 390×844](../14-screenshots/support/SCR-SHARED-003-initial-390.png) · [manager 1440×900](../14-screenshots/manager/SCR-SHARED-003-initial-1440.png) · [manager 390×844](../14-screenshots/manager/SCR-SHARED-003-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-MEM-04 | Nhân viên tìm theo mã, tên hoặc số điện thoại theo quyền; thu ngân chỉ xác định hội viên | SUPPORT_STAFF,SUPPORT_MANAGER,CASHIER |
| FR-MEM-05 | Quản lý ghi lý do, thu hồi phiên khi khóa; giữ lịch sử và xử lý nghĩa vụ đơn cũ | SUPPORT_MANAGER |
| FR-POS-01 | Chọn hàng/mã vạch, hội viên tùy chọn; chỉ hội viên dùng ưu đãi/điểm; thu ngân ghi nhận khách đồng ý dùng điểm | CASHIER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/members/search |  | Dữ liệu hiển thị hoặc empty/error |
| PATCH /api/members/{id}/status | StatusInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/catalog/categories |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/pos/attempts | PosRequest | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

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

[Jest/Supertest](../18-source-documents/apps/api/test/membership.test.ts) · [Playwright](../18-source-documents/tests/e2e/membership.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/pos.test.ts) · [Playwright](../18-source-documents/tests/e2e/pos.spec.ts)

[API và lỗi](../07-api-catalog.md) · [Trạng thái và dữ liệu](../10-data-dictionary.md) · [Luồng](../05-user-flows.md)
