import { Alert, Button, Card, Checkbox, Form, Input, InputNumber, Space, Spin, Tabs } from 'antd';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { getCrm, isUnauthenticated, messageFor, writeCrm } from './api';
import { useSessionActivity } from './useSessionActivity';

type Queued = { orderId: string; ward: string; codDue: number | null };
type Assigned = {
  id: string; orderId: string; method: 'COD' | 'PREPAID'; status: 'ASSIGNED' | 'SHIPPING'; total: number;
  recipient: { name: string; phone: string; detail: string; ward: string }; attempt: number | null;
};
type History = {
  id: string; orderId: string; attempt: number | null; outcome: 'RETURNED' | 'DELIVERED' | 'FAILED';
  reason: string | null; assignedAt: string; startedAt: string | null; closedAt: string; stockReturnedAt: string | null;
};
type Command = 'return' | 'fail' | 'complete';

const currency = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const outcomes = { RETURNED: 'Đã trả đơn', DELIVERED: 'Giao thành công', FAILED: 'Giao thất bại' };
const at = (value: string) => new Date(value).toLocaleString('vi-VN');
const orderLabel = (id: string) => 'Đơn ' + id.slice(0, 8);

export function Delivery() {
  const [tab, setTab] = useState("assigned");
  const [queue, setQueue] = useState<Queued[]>([]);
  const [assigned, setAssigned] = useState<Assigned[]>([]);
  const [history, setHistory] = useState<History[]>([]);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [signIn, setSignIn] = useState(false);
  const [notice, setNotice] = useState('');
  const [editing, setEditing] = useState<{ id: string; command: Command }>();
  useSessionActivity(ready, '/noi-bo/dang-nhap');

  async function refresh() {
    const [queued, work, previous] = await Promise.all([
      getCrm<Queued[]>('/delivery/queue'), getCrm<Assigned[]>('/delivery/assigned'), getCrm<History[]>('/delivery/history'),
    ]);
    setQueue(queued);
    setAssigned(work);
    setHistory(previous);
    setReady(true);
  }
  async function run(task: () => Promise<void>) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await task();
      await refresh();
    } catch (cause) {
      setError(messageFor(cause));
      if (isUnauthenticated(cause)) {
        setSignIn(true);
        setReady(false);
      }
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => { void run(async () => undefined); }, []);

  async function act(path: string, body: object = {}) {
    await run(async () => {
      await writeCrm('POST', '/delivery/' + path, body);
      if (path.endsWith('/claim')) setTab('assigned');
      if (/\/(complete|fail|return)$/.test(path)) setTab('history');
      setEditing(undefined);
      setNotice('Đã cập nhật đơn giao.');
    });
  }

  return <main className="workspace">
    <header className="workspace-header">Supermarket CRM</header>
    <section className="workspace-content">
      <Link to="/khu-vuc/DELIVERY_STAFF">Khu vực giao hàng</Link>
      <h1>Giao hàng</h1>
      {error && <Alert type="error" showIcon title={error} />}
      {signIn && <Link to="/noi-bo/dang-nhap">Đăng nhập nội bộ</Link>}
      {notice && <Alert type="success" title={notice} />}
      {!ready && busy && <Spin aria-label="Đang tải đơn giao" />}
      {ready && <>
        <div className="workspace-toolbar">
          <Tabs activeKey={tab} onChange={setTab} items={[
            {key:'assigned',label:'Đang phụ trách (' + assigned.length + ')'},
            {key:'queue',label:'Chờ nhận (' + queue.length + ')'},
            {key:'history',label:'Lịch sử (' + history.length + ')'},
          ]} />
          <Button onClick={() => void run(async () => undefined)} loading={busy}>Làm mới</Button>
        </div>
        <section className="work-panel" id="delivery-assigned" hidden={tab !== "assigned"}>
        <h2>Đơn đang phụ trách</h2>
        {!assigned.length && <div><p>Chưa có đơn đang phụ trách.</p>{queue.length > 0 && <Button onClick={() => setTab("queue")}>Xem đơn chờ nhận</Button>}</div>}
        <div className="catalog-grid">{assigned.map(order => {
          const path = 'assignments/' + order.id + '/';
          const command = editing?.id === order.id ? editing.command : undefined;
          return <Card key={order.id} title={orderLabel(order.orderId)}>
            <p>{order.status === 'ASSIGNED' ? 'Đã nhận, chưa bắt đầu' : 'Đang giao · Lần ' + order.attempt}</p>
            <p>{order.recipient.name} · {order.recipient.phone}</p>
            <p>{order.recipient.detail}, {order.recipient.ward}</p>
            <p>{order.method === 'COD' ? 'COD phải thu ' + currency.format(order.total) : 'Đã thanh toán trả trước'}</p>
            <Space wrap>
              {order.status === 'ASSIGNED' ? <>
                <Button type="primary" disabled={busy} onClick={() => void act(path + 'start')}>Bắt đầu giao</Button>
                <Button disabled={busy} onClick={() => setEditing({ id: order.id, command: 'return' })}>Trả đơn</Button>
              </> : <>
                <Button type="primary" disabled={busy} onClick={() => setEditing({ id: order.id, command: 'complete' })}>
                  Xác nhận giao thành công
                </Button>
                <Button disabled={busy} onClick={() => setEditing({ id: order.id, command: 'fail' })}>Báo giao thất bại</Button>
              </>}
            </Space>
            {command && <Form key={command} layout="vertical" onFinish={body => act(path + command, body)}>
              {command === 'complete' && order.method === 'COD' &&
                <Form.Item label="Số tiền COD đã thu" name="codReceived" rules={[{ required: true }]}>
                  <InputNumber min={0} max={Number.MAX_SAFE_INTEGER} precision={0} />
                </Form.Item>}
              {command !== 'complete' &&
                <Form.Item label={command === 'return' ? 'Lý do trả đơn' : 'Lý do giao thất bại'} name="reason"
                  rules={[{ required: true, whitespace: true }]}>
                  <Input.TextArea maxLength={500} />
                </Form.Item>}
              {command === 'fail' && <Form.Item name="stockReturned" valuePropName="checked" initialValue={false}
                rules={[{ validator: (_, checked) => checked ? Promise.resolve() : Promise.reject(new Error('Hàng phải về kho trước khi xác nhận.')) }]}>
                <Checkbox>Hàng đã về kho</Checkbox>
              </Form.Item>}
              <Space wrap>
                <Button htmlType="submit" type="primary" loading={busy}>Lưu kết quả giao</Button>
                <Button disabled={busy} onClick={() => setEditing(undefined)}>Quay lại</Button>
              </Space>
            </Form>}
          </Card>;
        })}</div>

        </section><section className="work-panel" id="delivery-queue" hidden={tab !== "queue"}><h2>Đơn chờ nhận</h2>
        {!queue.length && <p>Chưa có đơn chờ giao.</p>}
        <div className="catalog-grid">{queue.map(row => <Card key={row.orderId} title={orderLabel(row.orderId)}>
          <p>{row.ward} · {row.codDue == null ? 'Trả trước' : 'COD ' + currency.format(row.codDue)}</p>
          <Button disabled={busy} onClick={() => void act('orders/' + row.orderId + '/claim')}>Nhận đơn</Button>
        </Card>)}</div>

        </section><section className="work-panel" id="delivery-history" hidden={tab !== "history"}><h2>Lịch sử giao của tôi</h2>
        {!history.length && <p>Chưa có lịch sử giao.</p>}
        {history.map(row => <Card key={row.id} title={orderLabel(row.orderId) + ' · ' + outcomes[row.outcome]}>
          <p>Nhận {at(row.assignedAt)}{row.startedAt && ' · Bắt đầu ' + at(row.startedAt)} · Kết thúc {at(row.closedAt)}</p>
          {row.attempt !== null && <p>Lần giao {row.attempt}</p>}
          {row.reason && <p>{row.reason}</p>}
          {row.stockReturnedAt && <p>Hàng đã về kho · {at(row.stockReturnedAt)}</p>}
        </Card>)}
        </section>
      </>}
    </section>
  </main>;
}
