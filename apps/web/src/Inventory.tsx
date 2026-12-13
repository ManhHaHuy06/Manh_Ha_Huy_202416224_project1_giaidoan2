import { Alert, Button, Card, Form, Input, InputNumber, Select, Space, Tabs, Drawer, Switch, Table, Tag } from 'antd';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getCrm, messageFor, writeCrm } from './api';
import { useSessionActivity } from './useSessionActivity';

type Category = { id: string; code: string; name: string; active: boolean };
type Product = {
  id: string; categoryId: string; category: string; sku: string; barcode: string; name: string;
  unit: string; price: number; threshold: number; active: boolean; onHand: number; held: number;
  available: number; warning: boolean;
};
type History = {
  movements: { id: string; kind: string; delta: number; onHand: number; reason: string; actor: string; occurredAt: string }[];
  prices: { id: string; oldPrice: number | null; newPrice: number; actor: string; occurredAt: string }[];
};
const money = new Intl.NumberFormat('vi-VN');
const timestamp = (v: string) => new Date(v).toLocaleString('vi-VN');

export function Inventory() {
  const [tab, setTab] = useState("products");
  const [productQuery, setProductQuery] = useState("");
  const [lowStock, setLowStock] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<Category>();
  const [product, setProduct] = useState<Product>();
  const [movement, setMovement] = useState<Product>();
  const [history, setHistory] = useState<History>();
  const [edit, setEdit] = useState<'category'|'product'|'movement'|null>(null);
  const [failure, setFailure] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  useSessionActivity(ready, '/noi-bo/dang-nhap');
  const [categoryForm] = Form.useForm();
  const [productForm] = Form.useForm();
  const [movementForm] = Form.useForm();

  const reload = useCallback(async () => {
    const [nextCategories, nextProducts] = await Promise.all([
      getCrm<Category[]>('/inventory/categories'), getCrm<Product[]>('/inventory/products'),
    ]);
    setCategories(nextCategories);
    setProducts(nextProducts);
    setReady(true);
  }, []);

  useEffect(() => { void reload().catch(cause => setFailure(messageFor(cause))); }, [reload]);

  async function save(action: () => Promise<unknown>) {
    setFailure('');
    setNotice('');
    setBusy(true);
    try {
      await action();
      await reload();
      setEdit(null);
      setHistory(undefined);
      setNotice('Đã lưu thay đổi.');
    } catch (cause) {
      setFailure(messageFor(cause));
    } finally { setBusy(false); }
  }

  function selectCategory(value?: Category) {
    setCategory(value);
    categoryForm.resetFields();
    categoryForm.setFieldsValue(value ?? { active: true });
    setEdit('category');
  }

  function selectProduct(value?: Product) {
    setProduct(value);
    productForm.resetFields();
    productForm.setFieldsValue(value ?? { active: true, price: 0, threshold: 0 });
    setEdit('product');
  }

  async function showHistory(value: Product) {
    try {
      setMovement(value);
      setHistory(await getCrm<History>('/inventory/products/' + value.id + '/movements'));
      setEdit(null);
    } catch (cause) { setFailure(messageFor(cause)); }
  }

  return <main className="workspace">
    <header className="workspace-header"><Link to="/khu-vuc/INVENTORY_STAFF" style={{color:'white'}}>Supermarket CRM</Link></header>
    <section className="workspace-content">
      <h1>Danh mục và tồn kho</h1>
      {failure && <Alert type="error" showIcon title={failure} />}
      {notice && <Alert type="success" showIcon title={notice} />}
      {!ready && !failure && <p>Đang tải hàng hóa...</p>}
      {ready && <><Tabs activeKey={tab} onChange={setTab} items={[{key:"products",label:"Sản phẩm và tồn kho"},{key:"categories",label:"Danh mục"}]} /><div className="inventory-layout">
        <Card id="inventory-categories" className="inventory-categories" hidden={tab !== "categories"} title="Danh mục" extra={<Button onClick={() => selectCategory()}>Thêm danh mục</Button>}>
          <Table rowKey="id" dataSource={categories} pagination={false} scroll={{ x: 450 }} columns={[
            { title: 'Mã', dataIndex: 'code' }, { title: 'Tên danh mục', dataIndex: 'name' },
            { title: 'Trạng thái', render: (_, row) => row.active ? 'Hoạt động' : 'Đã ngừng' },
            { title: 'Thao tác', render: (_, row) => <Button onClick={() => selectCategory(row)}>Sửa danh mục</Button> },
          ]} />
          {edit === 'category' && <Drawer open title={category ? 'Sửa danh mục' : 'Thêm danh mục'} width="min(520px, 100vw)" onClose={() => setEdit(null)} maskClosable={!busy} closable={!busy} keyboard={!busy}><Form form={categoryForm} layout="vertical" style={{marginTop:16}}
            onFinish={values => save(() => writeCrm(category ? 'PATCH' : 'POST',
              '/inventory/categories' + (category ? '/' + category.id : ''),
              category ? { name: values.name, active: values.active } : values))}>
            {!category && <Form.Item label="Mã danh mục" name="code" rules={[{ required: true }]}><Input /></Form.Item>}
            <Form.Item label="Tên danh mục" name="name" rules={[{ required: true }]}><Input /></Form.Item>
            <Form.Item label="Danh mục hoạt động" name="active" valuePropName="checked"><Switch /></Form.Item>
            <Space><Button type="primary" htmlType="submit" loading={busy}>Lưu danh mục</Button>
              <Button onClick={() => setEdit(null)}>Hủy</Button></Space>
          </Form></Drawer>}
        </Card>
        <Card id="inventory-products" className="inventory-products" hidden={tab !== "products"} title="Sản phẩm và tồn"
          extra={<Button onClick={() => selectProduct()} disabled={!categories.length}>Thêm sản phẩm</Button>}>
          <div className="workspace-toolbar">
            <Input.Search aria-label="Lọc sản phẩm tồn kho" placeholder="Tìm tên, SKU hoặc mã vạch"
              value={productQuery} onChange={event => setProductQuery(event.target.value)} allowClear />
            <label className="filter-toggle"><Switch checked={lowStock} onChange={setLowStock} /> Chỉ tồn thấp</label>
          </div>
          <Table rowKey="id" dataSource={products.filter(row =>
            (!lowStock || row.warning) && [row.name, row.sku, row.barcode].some(value =>
              value.toLocaleLowerCase('vi-VN').includes(productQuery.trim().toLocaleLowerCase('vi-VN'))))} scroll={{ x: 1040 }} pagination={{ pageSize: 10 }} columns={[
            { title: 'SKU', dataIndex: 'sku' }, { title: 'Mã vạch', dataIndex: 'barcode' },
            { title: 'Sản phẩm', render: (_, row) => <>{row.name} {!row.active && <Tag>Đã ngừng</Tag>}</> },
            { title: 'Giá', render: (_, row) => money.format(row.price) + ' ₫' },
            { title: 'Ghi sổ', dataIndex: 'onHand' }, { title: 'Giữ', dataIndex: 'held' },
            { title: 'Khả dụng', render: (_, row) => <>{row.available} {row.warning && <Tag color="gold">Tồn thấp</Tag>}</> },
            { title: 'Thao tác', render: (_, row) => <Space wrap>
              <Button onClick={() => selectProduct(row)}>Sửa sản phẩm</Button>
              <Button onClick={() => { setMovement(row); movementForm.resetFields(); movementForm.setFieldsValue({ kind: 'REPLENISH' }); setEdit('movement'); setHistory(undefined); }}>Biến động</Button>
              <Button onClick={() => void showHistory(row)}>Lịch sử</Button>
            </Space> },
          ]} />
          {edit === 'product' && <Drawer open title={product ? 'Sửa sản phẩm' : 'Thêm sản phẩm'} width="min(600px, 100vw)" onClose={() => setEdit(null)} maskClosable={!busy} closable={!busy} keyboard={!busy}><Form form={productForm} layout="vertical"
            onFinish={values => save(() => writeCrm(product ? 'PATCH' : 'POST',
              '/inventory/products' + (product ? '/' + product.id : ''), {
                categoryId: values.categoryId, sku: values.sku, barcode: values.barcode, name: values.name,
                unit: values.unit, price: values.price, threshold: values.threshold, active: values.active,
              }))}>
            <Form.Item label="Danh mục sản phẩm" name="categoryId" rules={[{ required: true }]}>
              <Select showSearch optionFilterProp="label" options={categories.map(item => ({ value: item.id, label: item.name }))} />
            </Form.Item>
            {([['sku','SKU'],['barcode','Mã vạch'],['name','Tên sản phẩm'],['unit','Đơn vị']] as const).map(([key,label]) =>
              <Form.Item key={key} name={key} label={label} rules={[{ required: true }]}><Input /></Form.Item>)}
            <Form.Item name="price" label="Giá VNĐ" rules={[{ required: true }]}><InputNumber min={0} precision={0} /></Form.Item>
            <Form.Item name="threshold" label="Ngưỡng cảnh báo" rules={[{ required: true }]}><InputNumber min={0} precision={0} /></Form.Item>
            <Form.Item name="active" label="Đang bán" valuePropName="checked"><Switch /></Form.Item>
            <Space><Button type="primary" htmlType="submit" loading={busy}>Lưu sản phẩm</Button>
              <Button onClick={() => setEdit(null)}>Hủy</Button></Space>
          </Form></Drawer>}
          {edit === 'movement' && movement && <Drawer open title='Biến động tồn kho' width="min(520px, 100vw)" onClose={() => setEdit(null)} maskClosable={!busy} closable={!busy} keyboard={!busy}><Form form={movementForm} layout="vertical"
            onFinish={values => save(() => writeCrm('POST', '/inventory/products/' + movement.id + '/movements', values))}>
            <h2>Biến động — {movement.name}</h2>
            <Form.Item label="Loại biến động" name="kind" rules={[{ required: true }]}>
              <Select options={[{ value:'REPLENISH', label:'Bổ sung' }, { value:'ADJUST', label:'Điều chỉnh' }]} />
            </Form.Item>
            <Form.Item label="Số lượng thay đổi" name="delta" rules={[{ required: true }]}><InputNumber precision={0} /></Form.Item>
            <Form.Item label="Lý do" name="reason" rules={[{ required: true }]}><Input /></Form.Item>
            <Space><Button type="primary" htmlType="submit" loading={busy}>Lưu biến động</Button>
              <Button onClick={() => setEdit(null)}>Hủy</Button></Space>
          </Form></Drawer>}
          {history && movement && <section>
            <h2>Lịch sử — {movement.name}</h2>
            <h3>Biến động tồn</h3>
            <Table rowKey="id" dataSource={history.movements} scroll={{ x: 630 }} columns={[
              { title:'Loại', render: (_, row) => ({ REPLENISH: 'Bổ sung', ADJUST: 'Điều chỉnh', SALE: 'Xuất bán' } as Record<string, string>)[row.kind] ?? row.kind },
              { title:'Thay đổi', dataIndex:'delta' }, { title:'Tồn sau', dataIndex:'onHand' },
              { title:'Lý do', dataIndex:'reason' }, { title:'Người thao tác', dataIndex:'actor' },
              { title:'Thời điểm', render: (_, row) => timestamp(row.occurredAt) },
            ]} />
            <h3>Lịch sử giá</h3>
            <Table rowKey="id" dataSource={history.prices} scroll={{ x: 540 }} columns={[
              { title:'Giá cũ', render: (_, row) => row.oldPrice === null ? '—' : money.format(row.oldPrice) },
              { title:'Giá mới', render: (_, row) => money.format(row.newPrice) },
              { title:'Người thao tác', dataIndex:'actor' },
              { title:'Thời điểm', render: (_, row) => timestamp(row.occurredAt) },
            ]} />
          </section>}
        </Card>
        </div>
      </>}
    </section>
  </main>;
}
