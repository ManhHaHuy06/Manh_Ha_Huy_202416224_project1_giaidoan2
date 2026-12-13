# Đặc tả hiện trạng · inventory-staff

Nguồn liệt kê theo module. Một component có thể chứa biến thể dành cho vai trò/route khác. Phản hồi, DTO và mọi điều kiện phụ thuộc trạng thái ở mục API và source tương ứng.

## SCR-INVENTORY-001 · Trang đích kho

/khu-vuc/INVENTORY_STAFF · INVENTORY_STAFF

Danh tính, điều hướng kho, đăng xuất và đổi mật khẩu.

[Component](../18-source-documents/apps/web/src/App.tsx) · [inventory 1440×900](../14-screenshots/inventory/SCR-INVENTORY-001-initial-1440.png) · [inventory 390×844](../14-screenshots/inventory/SCR-INVENTORY-001-initial-390.png)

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

## SCR-INVENTORY-002 · Danh mục và tồn kho

/ton-kho · INVENTORY_STAFF

Tạo/sửa danh mục và sản phẩm, giá, ngưỡng, trạng thái; bổ sung/điều chỉnh có lý do, xem tồn và lịch sử.

[Component](../18-source-documents/apps/web/src/Inventory.tsx) · [inventory 1440×900](../14-screenshots/inventory/SCR-INVENTORY-002-initial-1440.png) · [inventory 390×844](../14-screenshots/inventory/SCR-INVENTORY-002-initial-390.png) · [inventory 1440×900](../14-screenshots/inventory/SCR-INVENTORY-002-category-form-1440.png) · [inventory 390×844](../14-screenshots/inventory/SCR-INVENTORY-002-category-form-390.png)

| FR | Điều kiện hành động theo baseline | Quyền |
| --- | --- | --- |
| FR-INV-01 | Tạo, sửa tên và trạng thái danh mục | INVENTORY_STAFF |
| FR-INV-02 | SKU và mã vạch duy nhất, danh mục, đơn vị nguyên, giá, trạng thái, ngưỡng cảnh báo riêng | INVENTORY_STAFF |
| FR-INV-03 | Nhập giá mới và ghi thời điểm | INVENTORY_STAFF |
| FR-INV-04 | Bổ sung hàng hoặc điều chỉnh tăng/giảm có lý do; không giảm dưới lượng giữ; xuất bán tự động | INVENTORY_STAFF |
| FR-INV-05 | Xem tồn ghi sổ, giữ, khả dụng, lịch sử và cảnh báo tại trang khi khả dụng ≤ ngưỡng | INVENTORY_STAFF |

| API | DTO / trường | Dữ liệu đồng bộ |
| --- | --- | --- |
| GET /api/inventory/categories |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/inventory/categories | CategoryCreate | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PATCH /api/inventory/categories/{id} | CategoryUpdate | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/inventory/products |  | Dữ liệu hiển thị hoặc empty/error |
| POST /api/inventory/products | ProductInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PATCH /api/inventory/products/{id} | ProductInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| PATCH /api/inventory/products/{id}/price | PriceInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| POST /api/inventory/products/{id}/movements | MovementInput | Kết quả server, refresh hoặc chuyển trang theo nguồn UI |
| GET /api/inventory/products/{id}/movements |  | Dữ liệu hiển thị hoặc empty/error |

**Vị trí form, điều khiển và điều kiện trong mã**

| Dòng | Khai báo |
| --- | --- |
| 103 | <code>{!category &amp;&amp; &lt;Form.Item label="Mã danh mục" name="code" rules={[{ required: true }]}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;}</code> |
| 104 | <code>&lt;Form.Item label="Tên danh mục" name="name" rules={[{ required: true }]}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 105 | <code>&lt;Form.Item label="Danh mục hoạt động" name="active" valuePropName="checked"&gt;&lt;Switch /&gt;&lt;/Form.Item&gt;</code> |
| 130 | <code>&lt;Form.Item label="Danh mục sản phẩm" name="categoryId" rules={[{ required: true }]}&gt;</code> |
| 131 | <code>&lt;Select showSearch optionFilterProp="label" options={categories.map(item =&gt; ({ value: item.id, label: item.name }))} /&gt;</code> |
| 134 | <code>&lt;Form.Item key={key} name={key} label={label} rules={[{ required: true }]}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;)}</code> |
| 135 | <code>&lt;Form.Item name="price" label="Giá VNĐ" rules={[{ required: true }]}&gt;&lt;InputNumber min={0} precision={0} /&gt;&lt;/Form.Item&gt;</code> |
| 136 | <code>&lt;Form.Item name="threshold" label="Ngưỡng cảnh báo" rules={[{ required: true }]}&gt;&lt;InputNumber min={0} precision={0} /&gt;&lt;/Form.Item&gt;</code> |
| 137 | <code>&lt;Form.Item name="active" label="Đang bán" valuePropName="checked"&gt;&lt;Switch /&gt;&lt;/Form.Item&gt;</code> |
| 144 | <code>&lt;Form.Item label="Loại biến động" name="kind" rules={[{ required: true }]}&gt;</code> |
| 145 | <code>&lt;Select options={[{ value:'REPLENISH', label:'Bổ sung' }, { value:'ADJUST', label:'Điều chỉnh' }]} /&gt;</code> |
| 147 | <code>&lt;Form.Item label="Số lượng thay đổi" name="delta" rules={[{ required: true }]}&gt;&lt;InputNumber precision={0} /&gt;&lt;/Form.Item&gt;</code> |
| 148 | <code>&lt;Form.Item label="Lý do" name="reason" rules={[{ required: true }]}&gt;&lt;Input /&gt;&lt;/Form.Item&gt;</code> |
| 93 | <code>&lt;Card title="Danh mục" extra={&lt;Button onClick={() =&gt; selectCategory()}&gt;Thêm danh mục&lt;/Button&gt;}&gt;</code> |
| 97 | <code>{ title: 'Thao tác', render: (_, row) =&gt; &lt;Button onClick={() =&gt; selectCategory(row)}&gt;Sửa danh mục&lt;/Button&gt; },</code> |
| 106 | <code>&lt;Space&gt;&lt;Button type="primary" htmlType="submit" loading={busy}&gt;Lưu danh mục&lt;/Button&gt;</code> |
| 107 | <code>&lt;Button onClick={() =&gt; setEdit(null)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |
| 111 | <code>extra={&lt;Button onClick={() =&gt; selectProduct()} disabled={!categories.length}&gt;Thêm sản phẩm&lt;/Button&gt;}&gt;</code> |
| 119 | <code>&lt;Button onClick={() =&gt; selectProduct(row)}&gt;Sửa sản phẩm&lt;/Button&gt;</code> |
| 120 | <code>&lt;Button onClick={() =&gt; { setMovement(row); movementForm.resetFields(); movementForm.setFieldsValue({ kind: 'REPLENISH' }); setEdit('movement'); setHistory(undefined); }}&gt;Biến động&lt;/Button&gt;</code> |
| 121 | <code>&lt;Button onClick={() =&gt; void showHistory(row)}&gt;Lịch sử&lt;/Button&gt;</code> |
| 138 | <code>&lt;Space&gt;&lt;Button type="primary" htmlType="submit" loading={busy}&gt;Lưu sản phẩm&lt;/Button&gt;</code> |
| 139 | <code>&lt;Button onClick={() =&gt; setEdit(null)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |
| 149 | <code>&lt;Space&gt;&lt;Button type="primary" htmlType="submit" loading={busy}&gt;Lưu biến động&lt;/Button&gt;</code> |
| 150 | <code>&lt;Button onClick={() =&gt; setEdit(null)}&gt;Hủy&lt;/Button&gt;&lt;/Space&gt;</code> |

[Jest/Supertest](../18-source-documents/apps/api/test/inventory.test.ts) · [Playwright](../18-source-documents/tests/e2e/inventory.spec.ts)

[API và lỗi](../07-api-catalog.md) · [Trạng thái và dữ liệu](../10-data-dictionary.md) · [Luồng](../05-user-flows.md)
