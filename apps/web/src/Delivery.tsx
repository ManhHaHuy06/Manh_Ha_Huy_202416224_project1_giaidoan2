import { Alert, Button, Card, Checkbox, Drawer, Form, Input, InputNumber, Space, Spin, Tabs, Table, Tag } from 'antd';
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
  const [search, setSearch] = useState("");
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
      {error && !editing && <Alert type="error" showIcon title={error} />}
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
          <Space wrap><Input.Search aria-label="Lọc theo mã đơn" placeholder="Lọc theo mã đơn" value={search}
            onChange={event => setSearch(event.target.value)} allowClear />
          <Button onClick={() => void run(async () => undefined)} loading={busy}>Làm mới</Button></Space>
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
            {command && <Drawer open title={orderLabel(order.orderId) + ' · ' + (
              command === 'complete' ? 'Xác nhận giao thành công' : command === 'fail' ? 'Báo giao thất bại' : 'Trả đơn'
            )} width="min(520px, 100vw)" onClose={() => setEditing(undefined)}
              closable={!busy} keyboard={!busy} maskClosable={!busy}>
              {error && <Alert type="error" showIcon title={error} />}
              <p>{order.recipient.name} · {order.recipient.phone}</p>
              <p>{order.recipient.detail}, {order.recipient.ward}</p>
              <p>{order.method === 'COD' ? 'COD phải thu ' + currency.format(order.total) : 'Đã thanh toán trả trước'}</p>
              <Form key={command} layout="vertical" onFinish={body => act(path + command, body)}>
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
              </Form>
            </Drawer>}
          </Card>;
        })}</div>

        </section><section className="work-panel" id="delivery-queue" hidden={tab !== "queue"}><h2>Đơn chờ nhận</h2>
        <Table rowKey="orderId" dataSource={queue.filter(row => row.orderId.includes(search.trim().toLowerCase()))} scroll={{ x: 530 }} pagination={{ pageSize: 10 }}
          locale={{ emptyText: 'Chưa có đơn chờ giao.' }} columns={[
            { title: 'Đơn hàng', render: (_, row) => <strong>{orderLabel(row.orderId)}</strong> },
            { title: 'Phường', dataIndex: 'ward' },
            { title: 'Thu khi giao', align: 'right', render: (_, row) => row.codDue == null ? 'Trả trước' : 'COD ' + currency.format(row.codDue) },
            { title: 'Thao tác', align: 'right', render: (_, row) =>
              <Button type="primary" disabled={busy} onClick={() => void act('orders/' + row.orderId + '/claim')}>Nhận đơn</Button> },
          ]} />
        </section><section className="work-panel" id="delivery-history" hidden={tab !== "history"}><h2>Lịch sử giao của tôi</h2>
        <Table rowKey="id" dataSource={history.filter(row => row.orderId.includes(search.trim().toLowerCase()))} scroll={{ x: 780 }} pagination={{ pageSize: 10 }}
          locale={{ emptyText: 'Chưa có lịch sử giao.' }} columns={[
            { title: 'Đơn hàng', render: (_, row) => <strong>{orderLabel(row.orderId)}</strong> },
            { title: 'Kết quả', render: (_, row) => <Tag color={row.outcome === 'DELIVERED' ? 'green' : row.outcome === 'FAILED' ? 'red' : 'default'}>{outcomes[row.outcome]}</Tag> },
            { title: 'Lần giao', render: (_, row) => row.attempt ?? '—' },
            { title: 'Thời điểm', render: (_, row) => <>Nhận {at(row.assignedAt)}<br />{row.startedAt && <>Bắt đầu {at(row.startedAt)}<br /></>}Kết thúc {at(row.closedAt)}</> },
            { title: 'Ghi chú', render: (_, row) => <>{row.reason}{row.stockReturnedAt && <p>Hàng đã về kho · {at(row.stockReturnedAt)}</p>}</> },
          ]} />
        </section>
      </>}
    </section>
  </main>;
}
