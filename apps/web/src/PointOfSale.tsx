import { Alert, Button, Card, Drawer, Checkbox, Form, Input, InputNumber, Select, Space, Tabs } from 'antd';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { getCrm, isUnauthenticated, messageFor, writeCrm } from './api';
import { useSessionActivity } from './useSessionActivity';

type Product = { id: string; name: string; sku: string; barcode: string; price: number };
type Member = { id: string; name: string; memberCode: string; availablePoints: number };
type Line = { productId: string; quantity: number; name?: string; price?: number };
type Offer = { campaignId: string; name: string; discount: number };
type Attempt = {
  id: string; saleId: string; createdAt: string; total: number; status: string; method: 'CASH' | 'TRANSFER';
  paymentStatus: string; invoiceId: string | null; deadline: string; memberId?: string; pointConsent: boolean;
  points: number; discount: number; subtotal: number; promotionId?: string; lines?: Line[];
  receipts?: { id: string; amount: number; outcome: string; refundStatus: string | null }[];
};
type SaleForm = {
  method: 'CASH' | 'TRANSFER'; memberId?: string; promotionId?: string; points?: number; consent?: boolean;
};
const vnd = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const at = (value: string) => new Date(value).toLocaleString('vi-VN');
const captions: Record<string, string> = {
  PENDING: 'Chờ kết quả thanh toán', RECONCILIATION: 'Chờ đối soát', PAID: 'Đã thanh toán', FAILED: 'Đã xác nhận chưa thu',
  SUCCEEDED: 'Đã hoàn', EXCESS: 'Khoản thu đến muộn', ACCEPTED: 'Khoản thu hợp lệ',
};

export function PointOfSale() {
  const createKey = useRef<string | undefined>(undefined);
  const [form] = Form.useForm<SaleForm>();
  const memberId = Form.useWatch('memberId', form);
  const promotionId = Form.useWatch('promotionId', form);
  const points = Form.useWatch('points', form) ?? 0;
  const [products, setProducts] = useState<Product[]>([]);
  const [query, setQuery] = useState('');
  const [product, setProduct] = useState<string>();
  const [members, setMembers] = useState<Member[]>([]);
  const [memberQuery, setMemberQuery] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [detailOpen, setDetailOpen] = useState(false);
  const [tab, setTab] = useState("sale");
  const [invoices, setInvoices] = useState<Attempt[]>([]);
  const [attempt, setAttempt] = useState<Attempt>();
  const [retry, setRetry] = useState<string>();
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [needLogin, setNeedLogin] = useState(false);
  useSessionActivity(ready, '/noi-bo/dang-nhap');
  const base = '/pos/attempts';

  async function refresh() {
    const [recent, issued] = await Promise.all([getCrm<Attempt[]>(base), getCrm<Attempt[]>('/pos/invoices')]);
    setAttempts(recent);
    setInvoices(issued);
  }

  async function run(work: () => Promise<void>) {
    setBusy(true);
    setError('');
    try { await work(); }
    catch (cause) {
      setError(messageFor(cause));
      if (isUnauthenticated(cause)) {
        setReady(false);
        setNeedLogin(true);
      }
    } finally { setBusy(false); }
  }

  useEffect(() => {
    void run(async () => {
      await refresh();
      setProducts(await getCrm('/catalog/products'));
      setReady(true);
    });
  }, []);

  const active = attempt?.status === 'PENDING_PAYMENT' || attempt?.receipts?.some(receipt => receipt.refundStatus === 'PENDING');
  const activeId = attempt?.id;
  useEffect(() => {
    if (!active || !activeId) return;
    let open = true;
    const timer = window.setInterval(() => {
      void getCrm<Attempt>(base + '/' + activeId).then(next => {
        if (!open) return;
        setAttempt(prior => prior?.id === activeId ? next : prior);
        if (next.status !== 'PENDING_PAYMENT') void refresh().catch(() => undefined);
      }).catch(() => undefined);
    }, 1100);
    return () => { open = false; window.clearInterval(timer); };
  }, [active, activeId]);

  function invalidateOffers() {
    setOffers([]);
    form.setFieldsValue({ promotionId: undefined, points: 0, consent: false });
  }

  function changeLines(next: Line[]) {
    setLines(next);
    invalidateOffers();
  }

  function selectProduct() {
    const current = products.find(item => item.id === product);
    if (!current) return;
    const existing = lines.find(line => line.productId === current.id);
    changeLines(existing ? lines.map(line => line === existing ? { ...line, quantity: line.quantity + 1 } : line)
      : [...lines, { productId: current.id, name: current.name, price: current.price, quantity: 1 }]);
    setProduct(undefined);
  }

  async function start(values: SaleForm) {
    await run(async () => {
      createKey.current ??= crypto.randomUUID();
      const created = await writeCrm<{ id: string }>('POST', base, {
        ...values, requestId: createKey.current, saleId: retry, simulation: values.method === 'TRANSFER' ? 'WAIT' : undefined,
        lines: lines.map(({ productId, quantity }) => ({ productId, quantity })),
      });
      setAttempt(await getCrm(base + '/' + created.id));
      createKey.current = undefined;
      setRetry(undefined);
      setLines([]);
      invalidateOffers();
      await refresh();
    });
  }

  async function record(path: string, input: object) {
    if (!attempt) return;
    await run(async () => {
      await writeCrm('POST', base + '/' + attempt.id + '/' + path, input);
      setAttempt(await getCrm(base + '/' + attempt.id));
      await refresh();
    });
  }

  function prepareRetry() {
    if (!attempt) return;
    setRetry(attempt.saleId);
    setLines(attempt.lines ?? []);
    invalidateOffers();
    form.setFieldsValue({ memberId: attempt.memberId ?? undefined, method: attempt.method });
    setAttempt(undefined);
  }

  const subtotal = lines.reduce((sum, line) => sum + (line.price ?? 0) * line.quantity, 0);
  const discount = offers.find(offer => offer.campaignId === promotionId)?.discount ?? 0;
  const member = members.find(item => item.id === memberId);
  const attemptDetails = attempt && <>
          <h2>{attempt.invoiceId ? 'Chi tiết hóa đơn' : 'Chi tiết lần thu'}</h2>
          <Card title={(attempt.invoiceId ?? attempt.id).slice(0, 8)}>
            <p>Thanh toán · {captions[attempt.paymentStatus] ?? attempt.paymentStatus}</p>
            <p>Tổng phải thu {vnd.format(attempt.total)} · Điểm {attempt.points} · Ưu đãi {vnd.format(attempt.discount)}</p>
            {attempt.lines?.map(line => <p key={line.productId}>{line.name} × {line.quantity} · {vnd.format(line.price ?? 0)}</p>)}
            {attempt.status === 'PENDING_PAYMENT' && <>
              <p>Mốc đối soát · {at(attempt.deadline)}</p>
              {attempt.method === 'CASH' ?
                <Form key={attempt.id} layout="vertical" onFinish={input => record('cash', input)}>
                  <Form.Item name="received" label="Tiền mặt thực nhận" rules={[{ required: true }]}>
                    <InputNumber min={0} max={Number.MAX_SAFE_INTEGER} precision={0} />
                  </Form.Item>
                  <Button htmlType="submit" type="primary" loading={busy}>Ghi nhận tiền mặt</Button>
                </Form> : <Space wrap>
                  <Button disabled={busy} onClick={() => void record('simulate', { success: true })}>Mô phỏng đã thu</Button>
                  <Button disabled={busy} onClick={() => void record('simulate', { success: false })}>Mô phỏng chưa thu</Button>
                </Space>}
            </>}
            {attempt.status === 'CANCELLED' && <Button onClick={() => { prepareRetry(); setDetailOpen(false); setTab("sale"); }}>Chuẩn bị lần thu mới</Button>}
            {attempt.receipts?.map(receipt => <p key={receipt.id}>
              {captions[receipt.outcome] ?? receipt.outcome} · {vnd.format(receipt.amount)}
              {receipt.refundStatus && ' · Hoàn tiền: ' + (captions[receipt.refundStatus] ?? receipt.refundStatus)}
            </p>)}
          </Card>
        </>;

  return <main className="workspace">
    <header className="workspace-header">Supermarket CRM</header>
    <section className="workspace-content">
      <Link to="/khu-vuc/CASHIER">Khu vực thu ngân</Link>
      <h1>Bán hàng tại quầy</h1>
      {error && !detailOpen && <Alert type="error" title={error} showIcon />}
      {needLogin && <Link to="/noi-bo/dang-nhap">Đăng nhập nội bộ</Link>}
      {ready && <>
        <Tabs activeKey={tab} onChange={setTab} items={[{key:"sale",label:"Bán hàng"},{key:"attempts",label:"Lần thu và đối soát"},{key:"invoices",label:"Hóa đơn"}]} />
        <div className="pos-layout" hidden={tab !== "sale"}><section className="work-panel">
        <h2>{retry ? 'Thử lại giao dịch' : 'Lập giao dịch'}</h2>
        <Space wrap>
          <Input aria-label="Tên, SKU hoặc mã vạch" placeholder="Tên, SKU hoặc mã vạch" value={query} onChange={event => setQuery(event.target.value)} />
          <Button disabled={busy} onClick={() => void run(async () =>
            setProducts(await getCrm('/catalog/products', { q: query })))}>Tìm sản phẩm</Button>
          <Select aria-label="Sản phẩm POS" placeholder="Chọn sản phẩm" showSearch optionFilterProp="label" value={product} onChange={setProduct}
            style={{ minWidth: 210 }} options={products.map(row => ({
              value: row.id, label: row.barcode + ' · ' + row.name,
            }))} />
          <Button disabled={busy || !product || lines.length >= 50} onClick={selectProduct}>Thêm vào giao dịch</Button>
        </Space>
        {lines.map(line => <div className="pos-line" key={line.productId}>
          <Space wrap>
            {line.name} · {vnd.format(line.price ?? 0)}
            <InputNumber aria-label={'Số lượng ' + line.name} min={1} max={2147483647} precision={0} value={line.quantity}
              disabled={busy} onChange={quantity => {
                if (quantity) changeLines(lines.map(row => row.productId === line.productId ? { ...row, quantity } : row));
              }} />
            <Button disabled={busy} onClick={() => changeLines(lines.filter(row => row.productId !== line.productId))}>Xóa</Button>
          </Space>
        </div>)}
        </section><section className="work-panel pos-payment" aria-label="Hội viên và thanh toán">
        <h2>Thanh toán</h2>
        <Space wrap>
          <Input aria-label="Mã, tên hoặc số điện thoại hội viên" placeholder="Tìm hội viên" value={memberQuery}
            onChange={event => setMemberQuery(event.target.value)} />
          <Button disabled={busy} onClick={() => void run(async () =>
            setMembers(await getCrm('/members/search', { q: memberQuery })))}>Tìm hội viên</Button>
        </Space>
        <Form form={form} layout="vertical" initialValues={{ method: 'CASH', points: 0, consent: false }} onFinish={start}>
          <Form.Item label="Hội viên" name="memberId">
            <Select allowClear placeholder="Khách vãng lai" onChange={invalidateOffers}
              options={members.map(row => ({ value: row.id, label: row.memberCode + ' · ' + row.name }))} />
          </Form.Item>
          {memberId && <>
            <Button disabled={busy || !lines.length} onClick={() => void run(async () => {
              const result = await writeCrm<{ offers: Offer[] }>('POST', '/promotions/preview', {
                memberId, lines: lines.map(({ productId, quantity }) => ({ productId, quantity })),
              });
              setOffers(result.offers);
              form.setFieldValue('promotionId', undefined);
            })}>Tìm ưu đãi</Button>
            <Form.Item label="Ưu đãi" name="promotionId">
              <Select allowClear options={offers.map(row => ({ value: row.campaignId, label: row.name + ' · ' + vnd.format(row.discount) }))} />
            </Form.Item>
            <Form.Item label="Điểm sử dụng" name="points" extra={member ? 'Điểm khả dụng ' + member.availablePoints : undefined}
              normalize={value => value ?? 0}>
              <InputNumber min={0} max={member?.availablePoints} precision={0} />
            </Form.Item>
            {points > 0 && <Form.Item name="consent" valuePropName="checked">
              <Checkbox>Hội viên đã đồng ý dùng điểm bằng lời</Checkbox>
            </Form.Item>}
          </>}
          <Form.Item label="Phương thức thu" name="method">
            <Select options={[{ value: 'CASH', label: 'Tiền mặt' }, { value: 'TRANSFER', label: 'Chuyển khoản mô phỏng' }]} />
          </Form.Item>
          <p className="money-total">Tổng dự kiến {vnd.format(Math.max(0, subtotal - discount - points * 100))}</p>
          <Button type="primary" htmlType="submit" loading={busy} disabled={!lines.length}>Bắt đầu thanh toán</Button>
        </Form>
        {!detailOpen && tab === "sale" && attemptDetails}
        </section></div>
        <div hidden={tab === "sale"}><section hidden={tab !== "attempts"} className="work-panel"><h2>Lần thu của tôi</h2><div className="record-list">
        {attempts.map(row => <p key={row.id}><Button disabled={busy} onClick={() => void run(async () =>
          { setAttempt(await getCrm(base + '/' + row.id)); setDetailOpen(true); })}>{row.id.slice(0, 8)} · {captions[row.paymentStatus] ?? row.paymentStatus}</Button></p>)}
        </div></section><section className="work-panel" hidden={tab !== "invoices"}><h2>Hóa đơn của tôi</h2><div className="record-list">
        {invoices.map(row => <p key={row.id}><Button disabled={busy} onClick={() => void run(async () =>
          { setAttempt(await getCrm('/pos/invoices/' + row.invoiceId)); setDetailOpen(true); })}>Hóa đơn {row.invoiceId?.slice(0, 8)} · {vnd.format(row.total)}</Button></p>)}
        </div></section></div>
        {detailOpen && attempt && <Drawer title={attempt.invoiceId ? "Hóa đơn tại quầy" : "Thông tin lần thu"}
          open width="min(560px, 100vw)" onClose={() => setDetailOpen(false)}
          closable={!busy} keyboard={!busy} maskClosable={!busy}>
          {error && <Alert type="error" title={error} showIcon />}
          {attemptDetails}
        </Drawer>}
      </>}
    </section>
  </main>;
}
