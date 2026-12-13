import { Alert, Button, Card, Empty, Form, Input, Select, Space, Spin } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { auth, getCrm, messageFor, writeCrm } from './api';

type Product = { id: string; sku: string; barcode: string; name: string; unit: string; price: number; category: string; available: number };
type Category = { id: string; name: string };
const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });

function ProductInformation({ item }: { item: Product }) {
  return <>
    <p>{item.category} · {item.unit}</p>
    <p><strong className="product-price">{money.format(item.price)}</strong> · Khả dụng: {item.available}</p>
    <p>SKU {item.sku} · Mã vạch {item.barcode}</p>
  </>;
}

export function Catalog() {
  const { id } = useParams<{ id: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filterForm] = Form.useForm<{ q?: string; categoryId?: string }>();
  const [items, setItems] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [member, setMember] = useState(false);
  const [added, setAdded] = useState('');
  const [adding, setAdding] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const q = searchParams.get('q') ?? undefined;
  const categoryId = searchParams.get('categoryId') ?? undefined;
  useEffect(() => filterForm.setFieldsValue({ q: q ?? '', categoryId }), [filterForm, q, categoryId]);

  useEffect(() => {
    if (!id) void getCrm<Category[]>('/catalog/categories').then(setCategories).catch(cause => setError(messageFor(cause)));
  }, [id]);

  useEffect(() => {
    const abort = new AbortController();
    setLoading(true);
    setError('');
    const query = id ? getCrm<Product>('/catalog/products/' + id, undefined, abort.signal).then(item => [item])
      : getCrm<Product[]>('/catalog/products', { q, categoryId }, abort.signal);
    void query.then(setItems).catch(cause => {
      if (!abort.signal.aborted) { setItems([]); setError(messageFor(cause)); }
    }).finally(() => {
      if (!abort.signal.aborted) setLoading(false);
    });
    return () => abort.abort();
  }, [id, q, categoryId]);

  useEffect(() => {
    void auth.me().then(account => setMember(account.role === 'CUSTOMER')).catch(() => setMember(false));
  }, []);

  async function add(item: Product) {
    setAdding(item.id);
    setError('');
    setAdded('');
    try {
      await writeCrm('POST', '/sales/cart/items/' + item.id, { quantity: 1 });
      setAdded('Đã thêm ' + item.name + ' vào giỏ.');
    } catch (cause) {
      setError(messageFor(cause));
    } finally {
      setAdding('');
    }
  }

  return <main className="workspace">
    <header className="workspace-header"><Link to="/dang-nhap" style={{color:'white'}}>Supermarket CRM</Link></header>
    <section className="workspace-content">
      <div className={id ? "catalog-heading" : "catalog-heading catalog-hero"}><h1>{id ? 'Chi tiết sản phẩm' : 'Danh mục mua sắm'}</h1>
      {!id && <p>Tìm theo tên, SKU hoặc mã vạch và xem số lượng khả dụng trước khi chọn mua.</p>}</div>
      {id ? <Link to="/danh-muc">Về danh mục</Link> : <Form form={filterForm} className="work-panel catalog-toolbar" layout="vertical"
        onFinish={values => {
          const next = new URLSearchParams();
          if (values.q?.trim()) next.set('q', values.q.trim());
          if (values.categoryId) next.set('categoryId', values.categoryId);
          setSearchParams(next);
        }}>
        <Space align="end" wrap>
          <Form.Item label="Tìm sản phẩm" name="q"><Input placeholder="Tên, SKU hoặc mã vạch" /></Form.Item>
          <Form.Item label="Danh mục" name="categoryId"><Select allowClear style={{ minWidth: 160 }}
            options={categories.map(item => ({ label: item.name, value: item.id }))} /></Form.Item>
          <Form.Item><Button type="primary" htmlType="submit">Tìm kiếm</Button></Form.Item>
        </Space>
      </Form>}
      {member && <p><Link to="/gio-hang">Xem giỏ hàng</Link></p>}
      {added && <Alert type="success" title={added} />}
      {error && <Alert type="error" showIcon title={error} />}
      {loading ? <Spin aria-label="Đang tải danh mục" /> : !error && (
        items.length ? <div className="catalog-grid">{items.map(item =>
          <Card className="product-card" key={item.id} title={id ? item.name : <Link to={'/danh-muc/' + item.id}>{item.name}</Link>}>
            <ProductInformation item={item} />
            {member && <Button loading={adding === item.id} disabled={Boolean(adding) || item.available < 1}
              onClick={() => void add(item)}>Thêm vào giỏ</Button>}
          </Card>)}</div> : <Empty description="Không có sản phẩm phù hợp." />)}
    </section>
  </main>;
}
