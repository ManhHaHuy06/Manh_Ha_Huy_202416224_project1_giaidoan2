# Đặc tả hiện trạng · support-staff

Nguồn liệt kê theo module. Một component có thể chứa biến thể dành cho vai trò/route khác. Phản hồi, DTO và mọi điều kiện phụ thuộc trạng thái ở mục API và source tương ứng.

## SCR-SUPPORT-001 · Trang đích CSKH

/khu-vuc/SUPPORT_STAFF · SUPPORT_STAFF

Danh tính, điều hướng hỗ trợ và tra cứu, đăng xuất và đổi mật khẩu.

[Component](../18-source-documents/apps/web/src/App.tsx) · [support 1440×900](../14-screenshots/support/SCR-SUPPORT-001-initial-1440.png) · [support 390×844](../14-screenshots/support/SCR-SUPPORT-001-initial-390.png)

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

## SCR-SHARED-004 · Tra cứu phản hồi

/phan-hoi · SUPPORT_STAFF, SUPPORT_MANAGER

Tách đánh giá đơn/ticket, lọc và phân trang; phạm vi phụ trách.

[Component](../18-source-documents/apps/web/src/Reviews.tsx) · [support 1440×900](../14-screenshots/support/SCR-SHARED-004-initial-1440.png) · [support 390×844](../14-screenshots/support/SCR-SHARED-004-initial-390.png) · [manager 1440×900](../14-screenshots/manager/SCR-SHARED-004-initial-1440.png) · [manager 390×844](../14-screenshots/manager/SCR-SHARED-004-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-REV-02 | Quản lý lọc hai loại riêng; CSKH xem đánh giá hỗ trợ của ticket mình phụ trách tại thời điểm đóng và đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng | SUPPORT_MANAGER; SUPPORT_STAFF chỉ xem đánh giá hỗ trợ của ticket phụ trách lúc đóng và đánh giá của đúng đơn liên kết với ticket mình đang phụ trách hoặc phụ trách lúc đóng |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/reviews/internal/{kind} |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/reviews/internal/{kind}/{id} |  | Dữ liệu hiển thị hoặc empty/error |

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

[API và lỗi](../07-api-catalog.md) · [Trạng thái và dữ liệu](../10-data-dictionary.md) · [Luồng](../05-user-flows.md)
