# Đặc tả hiện trạng · public-and-authentication

Nguồn liệt kê theo module. Một component có thể chứa biến thể dành cho vai trò/route khác. Phản hồi, DTO và mọi điều kiện phụ thuộc trạng thái ở mục API và source tương ứng.

## SCR-AUTH-001 · Đăng nhập hội viên

/dang-nhap · Công khai

Điện thoại và mật khẩu. Sai định danh, sai cổng, giới hạn thử hoặc phiên bị thu hồi; liên kết đăng ký/cổng nội bộ/danh mục.

[Component](../18-source-documents/apps/web/src/App.tsx) · [public-authentication 1440×900](../14-screenshots/public-authentication/SCR-AUTH-001-initial-1440.png) · [public-authentication 390×844](../14-screenshots/public-authentication/SCR-AUTH-001-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-AUTH-01 | Nhập định danh và mật khẩu; kiểm tra tài khoản; tạo phiên theo vai trò | ALL |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/auth/csrf |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/auth/login | LoginInput, portal, identifier, password | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/auth/me |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/auth/landing/{role} |  | Dữ liệu hiển thị hoặc empty/error |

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

## SCR-AUTH-002 · Đăng nhập nội bộ

/noi-bo/dang-nhap · Công khai

Username và mật khẩu. Điều hướng theo vai trò đã xác thực.

[Component](../18-source-documents/apps/web/src/App.tsx) · [public-authentication 1440×900](../14-screenshots/public-authentication/SCR-AUTH-002-initial-1440.png) · [public-authentication 390×844](../14-screenshots/public-authentication/SCR-AUTH-002-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-AUTH-01 | Nhập định danh và mật khẩu; kiểm tra tài khoản; tạo phiên theo vai trò | ALL |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/auth/csrf |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/auth/login | LoginInput, portal, identifier, password | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/auth/me |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/auth/landing/{role} |  | Dữ liệu hiển thị hoặc empty/error |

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

## SCR-PUBLIC-001 · Danh mục

/danh-muc · Công khai

Tìm tên/SKU/mã vạch và chọn danh mục; xem giá và khả dụng; hội viên thêm giỏ.

[Component](../18-source-documents/apps/web/src/Catalog.tsx) · [public-authentication 1440×900](../14-screenshots/public-authentication/SCR-PUBLIC-001-initial-1440.png) · [public-authentication 390×844](../14-screenshots/public-authentication/SCR-PUBLIC-001-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-PRD-01 | Tìm tên, SKU, mã vạch; lọc danh mục; xem chi tiết và khả dụng | PUBLIC,CASHIER |
| FR-CART-01 | Thêm, sửa số lượng, xóa, xem tạm tính | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/catalog/categories |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/cart |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/cart/offers |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/cart/items/{productId} | CartLineInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PUT /api/sales/cart/items/{productId} | CartLineInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| DELETE /api/sales/cart/items/{productId} |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 71 | <code>&lt;Form.Item label="Tìm sản phẩm" name="q"&gt;&lt;Input placeholder="Tên, SKU hoặc mã vạch" /&gt;&lt;/Form.Item&gt;</code> |
| 72 | <code>&lt;Form.Item label="Danh mục" name="categoryId"&gt;&lt;Select allowClear style={{ minWidth: 160 }}</code> |
| 74 | <code>&lt;Form.Item&gt;&lt;Button type="primary" htmlType="submit"&gt;Tìm kiếm&lt;/Button&gt;&lt;/Form.Item&gt;</code> |
| 84 | <code>{member &amp;&amp; &lt;Button loading={adding === item.id} disabled={Boolean(adding) \|\| item.available &lt; 1}</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/inventory.test.ts) · [Playwright](../18-source-documents/tests/e2e/inventory.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts)

## SCR-PUBLIC-002 · Đăng ký

/dang-ky · Công khai

Họ tên, số điện thoại, mật khẩu bắt buộc. Số trùng bị từ chối; thành công về cổng hội viên.

[Component](../18-source-documents/apps/web/src/Membership.tsx) · [public-authentication 1440×900](../14-screenshots/public-authentication/SCR-PUBLIC-002-initial-1440.png) · [public-authentication 390×844](../14-screenshots/public-authentication/SCR-PUBLIC-002-initial-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-MEM-01 | Tên, điện thoại duy nhất, mật khẩu; không OTP; tạo ví 0 điểm | PUBLIC |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| POST /api/members/register | Registration | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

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

## SCR-PUBLIC-003 · Chi tiết sản phẩm

/danh-muc/:id · Công khai

SKU, mã vạch, đơn vị, giá, khả dụng. Chỉ khách đã xác thực có thêm giỏ.

[Component](../18-source-documents/apps/web/src/Catalog.tsx) · [public-authentication 1440×900](../14-screenshots/public-authentication/SCR-PUBLIC-003-catalog-detail-1440.png) · [public-authentication 390×844](../14-screenshots/public-authentication/SCR-PUBLIC-003-catalog-detail-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-PRD-01 | Tìm tên, SKU, mã vạch; lọc danh mục; xem chi tiết và khả dụng | PUBLIC,CASHIER |
| FR-CART-01 | Thêm, sửa số lượng, xóa, xem tạm tính | CUSTOMER |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/catalog/categories |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/catalog/products/{id} |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/cart |  | Dữ liệu hiển thị hoặc empty/error |
| GET /api/sales/cart/offers |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/sales/cart/items/{productId} | CartLineInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PUT /api/sales/cart/items/{productId} | CartLineInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| DELETE /api/sales/cart/items/{productId} |  | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 71 | <code>&lt;Form.Item label="Tìm sản phẩm" name="q"&gt;&lt;Input placeholder="Tên, SKU hoặc mã vạch" /&gt;&lt;/Form.Item&gt;</code> |
| 72 | <code>&lt;Form.Item label="Danh mục" name="categoryId"&gt;&lt;Select allowClear style={{ minWidth: 160 }}</code> |
| 74 | <code>&lt;Form.Item&gt;&lt;Button type="primary" htmlType="submit"&gt;Tìm kiếm&lt;/Button&gt;&lt;/Form.Item&gt;</code> |
| 84 | <code>{member &amp;&amp; &lt;Button loading={adding === item.id} disabled={Boolean(adding) \|\| item.available &lt; 1}</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/inventory.test.ts) · [Playwright](../18-source-documents/tests/e2e/inventory.spec.ts) · [Jest/Supertest](../18-source-documents/apps/api/test/sales.test.ts) · [Playwright](../18-source-documents/tests/e2e/sales.spec.ts)

[API và lỗi](../07-api-catalog.md) · [Trạng thái và dữ liệu](../10-data-dictionary.md) · [Luồng](../05-user-flows.md)
