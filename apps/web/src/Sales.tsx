import { Table, Tag, Timeline, Alert, Button, Card, Form, InputNumber, Popconfirm, Radio, Select, Space, Spin } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { getCrm, messageFor, writeCrm } from './api';

import { ReviewPanel } from './Reviews';

type Line = { productId: string; name: string; quantity: number; price: number; unit: string; active: boolean };
type Cart = { lines: Line[]; subtotal: number };
type Address = { id: string; recipientName: string; detail: string; ward: string; isDefault: boolean };
type Offer = { campaignId: string; name: string; discount: number };
type Summary = { id: string; createdAt: string; total: number; status: string; paymentStatus: string; method: string };
type Detail = Summary & {
  deadline: string | null; deliveryStatus: string | null; subtotal: number; discount: number; points: number;
  deliveryFee: number; lines: Line[]; recipient: { name: string; phone: string; detail: string; ward: string };
  transactions: { id: string; outcome: string; amount: number; refundStatus: string | null; refundAmount: number | null }[];
  history: { action: string; status: string; occurredAt: string }[];
};
type Loyalty = {
  available: number; balance: number; held: number;
  entries: { orderId: string; kind: string; points: number; channel: string }[];
  purchases: (Summary & { channel: string })[];
};

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const vnd = (amount: number) => currency.format(amount);
const timestamp = (date: string) => new Date(date).toLocaleString('vi-VN');
const states: Record<string, string> = {
  PENDING_PAYMENT: 'Chờ thanh toán', READY_FOR_DELIVERY: 'Chờ giao', ASSIGNED: 'Đã nhận giao',
  SHIPPING: 'Đang giao', CANCELLED: 'Đã hủy', COMPLETED: 'Đã hoàn thành', DELIVERY_FAILED: 'Giao thất bại',
  PENDING: 'Đang xử lý', PAID: 'Đã thanh toán', UNPAID: 'Chưa thanh toán', FAILED: 'Thất bại',
  REFUND_PENDING: 'Đang hoàn tiền', REFUND_FAILED: 'Hoàn tiền thất bại', REFUNDED: 'Đã hoàn tiền',
  EXCESS: 'Khoản thu dư', ACCEPTED: 'Khoản thanh toán hợp lệ', SUCCEEDED: 'Đã hoàn',
  WAITING: 'Chờ nhận', IN_TRANSIT: 'Đang giao', DELIVERED: 'Đã giao',
};
const labels = (status: string) => states[status] ?? status;

function SalesPage({ title, children }: { title: string; children: ReactNode }) {
  return <main className="workspace">
    <header className="workspace-header">Supermarket CRM</header>
    <section className="workspace-content">
      <Space wrap className="sales-navigation">
        <Link to="/khu-vuc/CUSTOMER">Khu vực hội viên</Link>
        <Link to="/danh-muc">Danh mục</Link>
        <Link to="/gio-hang">Giỏ hàng</Link>
        <Link to="/don-hang">Đơn hàng</Link>
        <Link to="/diem">Điểm hội viên</Link>
      </Space>
      <h1>{title}</h1>
      {children}
    </section>
  </main>;
}

function useOperation() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function run(action: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await action(); }
    catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  return { run, busy, error, feedback: error && <Alert type="error" showIcon title={error} /> };
}

function CartQuantity({ line, disabled, change }: { line: Line; disabled: boolean; change: (value: number) => Promise<void> }) {
  const [quantity, setQuantity] = useState<number | null>(line.quantity);
  useEffect(() => setQuantity(line.quantity), [line.quantity]);
  return <Space wrap>
    <InputNumber aria-label={'Số lượng ' + line.name} min={1} max={2147483647} precision={0}
      value={quantity} disabled={disabled} onChange={setQuantity} />
    <Button disabled={disabled || !quantity || quantity === line.quantity} onClick={() => void change(quantity!)}>
      Cập nhật số lượng
    </Button>
  </Space>;
}

export function ShoppingCart() {
  const [cart, setCart] = useState<Cart>();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [available, setAvailable] = useState(0);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [form] = Form.useForm();
  const promotionId = Form.useWatch('promotionId', form);
  const points = Form.useWatch('points', form) ?? 0;
  const navigate = useNavigate();
  const operation = useOperation();
  useEffect(() => {
    void operation.run(async () => {
      const [current, saved, loyalty] = await Promise.all([
        getCrm<Cart>('/sales/cart'), getCrm<Address[]>('/members/me/addresses'), getCrm<Loyalty>('/sales/loyalty'),
      ]);
      setCart(current);
      setAddresses(saved);
      setAvailable(loyalty.available);
      form.setFieldValue('addressId', saved.find(row => row.isDefault)?.id ?? saved[0]?.id);
    });
  }, [form]);
  async function update(line: Line, quantity?: number) {
    await operation.run(async () => {
      const path = '/sales/cart/items/' + line.productId;
      const result = quantity === undefined ? await writeCrm<Cart>('DELETE', path)
        : await writeCrm<Cart>('PUT', path, { quantity });
      setCart(result);
      setOffers([]);
      form.setFieldsValue({ promotionId: undefined, points: 0 });
    });
  }
  const discount = offers.find(offer => offer.campaignId === promotionId)?.discount ?? 0;
  const maxPoints = Math.min(available, Math.floor(((cart?.subtotal ?? 0) - discount) / 500));
  return <SalesPage title="Giỏ hàng">
    {operation.feedback}
    {!cart && !operation.error && <Spin aria-label="Đang tải giỏ hàng" />}
    {cart && (cart.lines.length === 0 ? <div className="work-panel"><p>Giỏ hàng trống.</p><Link to="/danh-muc">Tiếp tục mua sắm</Link></div> : <div className="checkout-layout"><section className="work-panel">
      <div className="catalog-grid">{cart.lines.map(line => <Card key={line.productId} title={line.name}>
        <p>{vnd(line.price)} / {line.unit}{!line.active && ' · Ngừng bán'}</p>
        <Space wrap>
          <CartQuantity line={line} disabled={operation.busy || !line.active} change={value => update(line, value)} />
          <Button danger disabled={operation.busy} onClick={() => void update(line)}>Xóa {line.name}</Button>
        </Space>
      </Card>)}</div>
      <p className="money-total">Tạm tính {vnd(cart.subtotal)}</p></section>
      <section className="work-panel"><h2>Thông tin đặt hàng</h2>
      {!addresses.length && <p><Link to="/hoi-vien">Thêm địa chỉ giao hàng</Link> để đặt đơn.</p>}
      <Form form={form} layout="vertical" initialValues={{ method: 'COD', points: 0 }} onFinish={values =>
        operation.run(async () => {
          const order = await writeCrm<{ id: string }>('POST', '/sales/orders', values);
          navigate('/don-hang/' + order.id);
        })}>
        <Form.Item label="Địa chỉ giao hàng" name="addressId" rules={[{ required: true }]}>
          <Select options={addresses.map(row => ({ value: row.id, label: row.recipientName + ' · ' + row.detail + ', ' + row.ward }))} />
        </Form.Item>
        <Button disabled={operation.busy} onClick={() => void operation.run(async () => {
          const { offers: eligible } = await getCrm<{ offers: Offer[] }>('/sales/cart/offers');
          setOffers(eligible);
          form.setFieldsValue({ promotionId: undefined, points: 0 });
        })}>Tìm ưu đãi</Button>
        <Form.Item label="Ưu đãi" name="promotionId">
          <Select allowClear placeholder="Chọn tối đa một ưu đãi" options={offers.map(offer => ({
            value: offer.campaignId, label: offer.name + ' · Giảm ' + vnd(offer.discount),
          }))} onChange={() => form.setFieldValue('points', 0)} />
        </Form.Item>
        <Form.Item label="Điểm sử dụng" name="points" extra={maxPoints >= 100 ? 'Từ 100 đến ' + maxPoints + ' điểm nếu sử dụng.' : 'Chưa đủ điều kiện dùng điểm.'}
          normalize={value => value ?? 0}
          rules={[{ validator: (_, value) => value === 0 || (value >= 100 && value <= maxPoints)
            ? Promise.resolve() : Promise.reject(new Error('Số điểm không hợp lệ.')) }]}>
          <InputNumber min={0} max={maxPoints} precision={0} disabled={maxPoints < 100} />
        </Form.Item>
        <Form.Item label="Thanh toán" name="method">
          <Radio.Group options={[{ label: 'Khi nhận hàng (COD)', value: 'COD' }, { label: 'Trả trước mô phỏng', value: 'PREPAID' }]} />
        </Form.Item>
        <p>Phí giao {vnd(15000)} · Tổng dự kiến {vnd(cart.subtotal - discount - points * 100 + 15000)}</p>
        <Button type="primary" htmlType="submit" loading={operation.busy} disabled={!addresses.length || cart.lines.some(line => !line.active)}>
          Xác nhận đặt hàng
        </Button>
      </Form>
    </section></div>)}
  </SalesPage>;
}

export function OrderList() {
  const [orders, setOrders] = useState<Summary[]>();
  const operation = useOperation();
  useEffect(() => { void operation.run(async () => setOrders(await getCrm('/sales/orders'))); }, []);
  return <SalesPage title="Đơn hàng của tôi">
    {operation.feedback}
    {!orders && !operation.error && <Spin aria-label="Đang tải đơn hàng" />}
    {orders && <Table className="directory-table" rowKey="id" dataSource={orders} pagination={{ pageSize: 10 }}
      scroll={{ x: 620 }} locale={{ emptyText: 'Chưa có đơn hàng.' }} columns={[
        { title: 'Mã đơn', render: (_, order) => <Link to={'/don-hang/' + order.id}>{order.id.slice(0, 8)}</Link> },
        { title: 'Thời điểm', render: (_, order) => timestamp(order.createdAt) },
        { title: 'Trạng thái đơn', render: (_, order) => <Tag>{labels(order.status)}</Tag> },
        { title: 'Thanh toán', render: (_, order) => labels(order.paymentStatus) },
        { title: 'Tổng tiền', align: 'right', render: (_, order) => vnd(order.total) },
      ]} />}
  </SalesPage>;
}

export function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState<Detail>();
  const operation = useOperation();
  const path = '/sales/orders/' + id;
  const pending = order?.transactions.some(attempt => attempt.outcome === 'PENDING' || attempt.refundStatus === 'PENDING' || attempt.refundStatus === 'FAILED');
  const waiting = order?.status === 'PENDING_PAYMENT';
  useEffect(() => {
    let active = true;
    void operation.run(async () => {
      const data = await getCrm<Detail>(path);
      if (active) setOrder(data);
    });
    return () => { active = false; };
  }, [path]);
  useEffect(() => {
    if (!pending && !waiting) return;
    const timer = window.setInterval(() => {
      void getCrm<Detail>(path).then(setOrder).catch(() => undefined);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [path, pending, waiting]);
  async function submit(action: string, body?: object) {
    await operation.run(async () => {
      await writeCrm('POST', path + '/' + action, body);
      setOrder(await getCrm(path));
    });
  }
  return <SalesPage title="Chi tiết đơn hàng">
    {operation.feedback}
    {!order && !operation.error && <Spin aria-label="Đang tải chi tiết đơn" />}
    {order && <>
      <div className="order-detail-grid">
        <Card title={'Đơn ' + order.id.slice(0, 8)}>
          <p>Đơn hàng · {labels(order.status)}</p>
          <p>Thanh toán · {labels(order.paymentStatus)}</p>
          <p>Vận chuyển · {order.deliveryStatus ? labels(order.deliveryStatus) : 'Chưa chờ giao'}</p>
          <p>Người nhận · {order.recipient.name} · {order.recipient.phone}</p>
          <p>Địa chỉ · {order.recipient.detail}, {order.recipient.ward}</p>
          <p>Tổng {vnd(order.total)} · Phí giao {vnd(order.deliveryFee)}</p>
          <p>Tiền hàng {vnd(order.subtotal)} · Ưu đãi {vnd(order.discount)} · Điểm sử dụng {order.points}</p>
        </Card>
        <Card title="Sản phẩm">
          {order.lines.map(line => <p key={line.productId}>{line.name} × {line.quantity} · {vnd(line.price)}</p>)}
        </Card>
      </div>
      {waiting && <p>Hạn thanh toán · {order.deadline && timestamp(order.deadline)}</p>}
      <Space wrap className="order-actions">
        {waiting && <>
          <Button type="primary" disabled={operation.busy || pending} onClick={() => void submit('payment-attempts', { simulateFailure: false })}>
            Thanh toán mô phỏng
          </Button>
          <Button disabled={operation.busy || pending} onClick={() => void submit('payment-attempts', { simulateFailure: true })}>
            Mô phỏng thất bại
          </Button>
        </>}
        {(waiting || order.status === 'READY_FOR_DELIVERY') &&
          <Popconfirm title="Xác nhận hủy đơn hàng?" onConfirm={() => submit('cancel')} okText="Xác nhận" cancelText="Quay lại">
            <Button danger disabled={operation.busy}>Hủy đơn hàng</Button>
          </Popconfirm>}
      </Space>
      {order.transactions.length > 0 && <>
        <h2>Giao dịch</h2>
        {order.transactions.map(row => <p key={row.id}>
          {labels(row.outcome)} · {vnd(row.amount)}
          {row.refundStatus && ' · ' + (row.outcome === 'EXCESS' && row.refundStatus === 'PENDING'
            ? 'Đang hoàn khoản thu dư' : 'Hoàn tiền: ' + labels(row.refundStatus)) + ' · ' + vnd(row.refundAmount ?? 0)}
        </p>)}
      </>}
      {order.status === 'COMPLETED' && <ReviewPanel key={order.id} kind="orders" id={order.id} />}
      <h2>Lịch sử trạng thái</h2>
      <Timeline items={order.history.map(step => ({ content: timestamp(step.occurredAt) + " · " + labels(step.status) }))} />
    </>}
  </SalesPage>;
}

export function LoyaltyPage() {
  const [loyalty, setLoyalty] = useState<Loyalty>();
  const operation = useOperation();
  useEffect(() => { void operation.run(async () => setLoyalty(await getCrm('/sales/loyalty'))); }, []);
  return <SalesPage title="Điểm hội viên">
    {operation.feedback}
    {!loyalty && !operation.error && <Spin aria-label="Đang tải điểm" />}
    {loyalty && <>
      <p>Tổng điểm {loyalty.balance} · Đang giữ {loyalty.held} · Khả dụng {loyalty.available}</p>
      <h2>Lịch sử điểm</h2>
      {loyalty.entries.length === 0 && <p>Chưa có giao dịch điểm.</p>}
      {loyalty.entries.map(entry => <p key={entry.orderId + entry.kind}>
        {entry.channel === 'POS' ? 'Tại quầy ' + entry.orderId.slice(0, 8) : <Link to={'/don-hang/' + entry.orderId}>{entry.orderId.slice(0, 8)}</Link>} · {entry.kind === 'EARN' ? '+' : '−'}{entry.points} điểm
      </p>)}
      <h2>Đơn đã hoàn thành</h2>
      {loyalty.purchases.length === 0 && <p>Chưa có đơn hoàn thành.</p>}
      {loyalty.purchases.map(order => <p key={order.id}>
        {order.channel === 'POS' ? <Link to={'/danh-gia/tai-quay/' + order.id}>{'Tại quầy ' + order.id.slice(0, 8)}</Link> : <Link to={'/don-hang/' + order.id}>{order.id.slice(0, 8)}</Link>} · {vnd(order.total)}
      </p>)}
    </>}
  </SalesPage>;
}
