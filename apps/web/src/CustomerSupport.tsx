import { Alert, Button, Drawer, Empty, Form, Input, Modal, Popconfirm, Segmented, Select, Space, Spin, Switch } from 'antd';
import { isAxiosError } from 'axios';
import { useEffect, useRef, useState } from 'react';
import { auth, getCrm, messageFor, writeCrm } from './api';
import { useSessionActivity } from './useSessionActivity';

import { ReviewPanel } from './Reviews';

type Role = 'CUSTOMER' | 'SUPPORT_STAFF' | 'SUPPORT_MANAGER';
type Ticket = {
  id: string; subject: string; category: string; status: string; assigneeId: string | null; orderId: string | null;
  createdAt: string; resolution?: string;
  messages?: { id: string; sender: string; senderRole: string; body: string; createdAt: string }[];
  history?: { id: string; action: string; status: string; createdAt: string; toAssignee?: string; fromName?: string; toName?: string }[];
};
type Recipient = { id: string; name: string; code: string };
type Order = { id: string };
const endpoint = '/support/tickets';
const labels: Record<string, string> = {
  OPEN: 'Chờ phân công', IN_PROGRESS: 'Đang xử lý', WAITING_CUSTOMER: 'Chờ khách phản hồi',
  RESOLVED: 'Đã giải quyết', CLOSED: 'Đã đóng',
};
const actions: Record<string, string> = {
  CREATED: 'Tạo yêu cầu', ASSIGNED: 'Đã phân công', TRANSFERRED: 'Đã chuyển giao', CUSTOMER_REPLIED: 'Khách phản hồi',
  WAIT: 'Chờ thêm thông tin', RESOLVE: 'Ghi kết quả', REOPEN: 'Yêu cầu xử lý lại', CLOSE: 'Khách xác nhận đóng',
};
const time = (value: string) => new Date(value).toLocaleString('vi-VN');

export function CustomerSupport() {
  const [role, setRole] = useState<Role>();
  const [available, setAvailable] = useState(false);
  const [list, setList] = useState<Ticket[]>([]);
  const [group, setGroup] = useState('open');
  const [creating, setCreating] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const [transferring, setTransferring] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>();
  const [selected, setSelected] = useState<string>();
  const [detail, setDetail] = useState<Ticket>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [target, setTarget] = useState<string>();
  const [resolving, setResolving] = useState(false);
  const [createForm] = Form.useForm();
  const [replyForm] = Form.useForm();
  const [resolutionForm] = Form.useForm();
  const foreground = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const login = role === 'CUSTOMER' ? '/dang-nhap' : '/noi-bo/dang-nhap';
  useSessionActivity(Boolean(role), login);

  async function run(task: () => Promise<void>) {
    foreground.current = true;
    setError('');
    setBusy(true);
    try { await task(); }
    catch (cause) { setError(messageFor(cause)); }
    finally { foreground.current = false; setBusy(false); }
  }

  async function readTicket(id: string) {
    const ticket = await getCrm<Ticket>(endpoint + '/' + id);
    setDetail(ticket);
    setSelected(id);
  }

  useEffect(() => {
    void run(async () => {
      const user = await auth.me();
      const rows = await getCrm<Ticket[]>(endpoint);
      if (user.role !== 'CUSTOMER' && user.role !== 'SUPPORT_STAFF' && user.role !== 'SUPPORT_MANAGER') return;
      setList(rows);
      if (user.role === 'SUPPORT_STAFF') setAvailable((await getCrm<{available: boolean}>('/support/availability')).available);
      if (user.role === 'CUSTOMER') {
        const [online, points] = await Promise.all([
          getCrm<Order[]>('/sales/orders'), getCrm<{ purchases: Order[] }>('/sales/loyalty'),
        ]);
        setOrders([...new Map([...online, ...points.purchases].map(order => [order.id,order])).values()]);
      }
      setRole(user.role);
      const first = rows.find(ticket => ticket.status !== 'CLOSED') ?? rows[0];
      if (user.role === 'CUSTOMER') setGroup('all');
      if (first) {
        await readTicket(first.id);
      }
    });
  }, []);

  useEffect(() => {
    if (!role || busy) return;
    const abort = new AbortController();
    let running = false;

    function clearLostTicket() {
      setSelected(undefined);
      setDetail(undefined);
      replyForm.resetFields();
      resolutionForm.resetFields();
      setResolving(false);
      setTransferring(false);
      setTarget(undefined);
      setShowDetails(false);
      setError('Yêu cầu đã chọn không còn thuộc phạm vi truy cập.');
    }

    const timer = window.setInterval(async () => {
      if (running || foreground.current) return;
      running = true;
      try {
        const rows = await getCrm<Ticket[]>(endpoint, undefined, abort.signal);
        if (abort.signal.aborted || foreground.current) return;
        setList(rows);
        if (!selected) return;
        if (!rows.some(ticket => ticket.id === selected)) {
          clearLostTicket();
          return;
        }
        const ticket = await getCrm<Ticket>(endpoint + '/' + selected, undefined, abort.signal);
        if (!abort.signal.aborted && !foreground.current) {
          setDetail(existing => existing?.id === selected ? ticket : existing);
        }
      } catch (cause) {
        if (!abort.signal.aborted && !foreground.current && selected && isAxiosError(cause)
          && [401, 403, 404].includes(cause.response?.status ?? 0)) clearLostTicket();
      } finally {
        running = false;
      }
    }, 1500);
    return () => { abort.abort(); window.clearInterval(timer); };
  }, [role, selected, busy, replyForm, resolutionForm]);

  async function submit(action: string, input?: object) {
    if (!selected) return;
    await run(async () => {
      await writeCrm('POST', endpoint + '/' + selected + '/' + action, input ?? {});
      setList(await getCrm(endpoint));
      await readTicket(selected);
      if (action === 'messages') replyForm.resetFields();
      if (action === 'resolve') {
        resolutionForm.resetFields();
        setResolving(false);
      }
      if (action === 'transfer') {
        setTransferring(false);
        setTarget(undefined);
      }
    });
  }

  const canResolve = role === 'SUPPORT_STAFF' && detail
    && ['IN_PROGRESS', 'WAITING_CUSTOMER'].includes(detail.status);
  const canTransfer = role === 'SUPPORT_MANAGER' && detail?.assigneeId
    && ['IN_PROGRESS', 'WAITING_CUSTOMER', 'RESOLVED'].includes(detail.status);
  const groups = [
    { label: 'Chưa đóng', value: 'open' },
    { label: 'Tất cả', value: 'all' },
    { label: 'Đã đóng', value: 'closed' },
    ...(role === 'SUPPORT_MANAGER' ? [{ label: 'Chờ phân công', value: 'queue' }] : []),
  ];
  const visible = list.filter(ticket => (!statusFilter || ticket.status === statusFilter)
    && (group === 'all' || group === 'open' && ticket.status !== 'CLOSED'
      || group === 'closed' && ticket.status === 'CLOSED' || group === 'queue' && ticket.status === 'OPEN'));

  const history = detail && <>
    <h2>Lịch sử xử lý</h2>
    <p>Mã yêu cầu · {detail.id.slice(0, 8)}</p>
    <p>{detail.category} · {time(detail.createdAt)}</p>
    {detail.orderId && <p>Đơn liên quan · {detail.orderId.slice(0, 8)}</p>}
    {detail.history?.map(row => <p key={row.id}>
      {time(row.createdAt)} · {actions[row.action] ?? row.action} · {labels[row.status]}
      {role === 'SUPPORT_MANAGER' && row.fromName && row.toName && ' · ' + row.fromName + ' → ' + row.toName}
    </p>)}
  </>;

  return <main className={'support-workspace' + (role === 'CUSTOMER' ? ' support-customer' : '')}>
    <header className="support-toolbar">
      <h1>{role === 'SUPPORT_STAFF' ? 'Hộp thư hỗ trợ'
        : role === 'SUPPORT_MANAGER' ? 'Giám sát hỗ trợ' : 'Yêu cầu hỗ trợ'}</h1>
      {role === 'SUPPORT_STAFF' && <Space>
        <Switch aria-label="Sẵn sàng nhận việc" checked={available} loading={busy} onChange={value => void run(async () =>
          setAvailable((await writeCrm<{ available: boolean }>('PATCH', '/support/availability', { available: value })).available),
        )} />
        {available ? 'Đang nhận việc' : 'Tắt nhận việc'}
      </Space>}
      {role === 'CUSTOMER' && <Button type="primary" onClick={() => setCreating(true)}>Tạo yêu cầu</Button>}
    </header>
    {error && <Alert type="error" title={error} showIcon />}
    {!role && busy && <Spin aria-label="Đang tải yêu cầu" />}
    {role && <div className="support-panes">
      <section className="support-list" aria-label="Danh sách yêu cầu">
        {role !== 'CUSTOMER' && <Segmented aria-label="Nhóm yêu cầu hỗ trợ" value={group} options={groups}
          onChange={value => { setGroup(value); setStatusFilter(undefined); }} />}
        <Select aria-label="Lọc trạng thái yêu cầu" placeholder="Tất cả trạng thái" value={statusFilter}
          allowClear onChange={setStatusFilter}
          options={Object.entries(labels).map(([value, label]) => ({ value, label }))} />
        <div className="support-records">
          {!visible.length && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Không có yêu cầu phù hợp." />}
          {visible.map(ticket => <button key={ticket.id} type="button" className="support-record"
            aria-label={ticket.subject} aria-pressed={selected === ticket.id} disabled={busy}
            onClick={() => {
              if (selected === ticket.id) return;
              void run(async () => {
                await readTicket(ticket.id);
                replyForm.resetFields();
                resolutionForm.resetFields();
                setResolving(false);
                setTransferring(false);
                setTarget(undefined);
              });
            }}>
            <strong>{ticket.subject}</strong>
            <span>{ticket.category} · {labels[ticket.status]}</span>
            <small>{time(ticket.createdAt)}</small>
          </button>)}
        </div>
      </section>
      <section className="support-conversation" aria-label="Hội thoại">
        {!detail && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chọn yêu cầu để xem cuộc trao đổi." />}
        {detail && <>
          <div className="support-thread-header">
            <h2>{detail.subject}</h2>
            <div>Trạng thái · {labels[detail.status]}</div>
            <Space wrap>
              <Button className="support-details-button" onClick={() => setShowDetails(true)}>Chi tiết</Button>
              {role === 'SUPPORT_STAFF' && detail.status === 'IN_PROGRESS' &&
                <Button disabled={busy} onClick={() => void submit('wait')}>Chờ khách phản hồi</Button>}
              {canResolve && <Button disabled={busy} onClick={() => setResolving(true)}>Ghi kết quả giải quyết</Button>}
              {canTransfer && <Button disabled={busy} onClick={() => void run(async () => {
                setRecipients(await getCrm<Recipient[]>('/support/recipients'));
                setTarget(undefined);
                setTransferring(true);
              })}>Chuyển giao</Button>}
            </Space>
          </div>
          <div className="support-messages">
            {detail.resolution && <p><strong>Kết quả</strong> · {detail.resolution}</p>}
            {detail.messages?.map(message => <article key={message.id}>
              <strong>{message.sender}</strong> <time dateTime={message.createdAt}>{time(message.createdAt)}</time>
              <p>{message.body}</p>
            </article>)}
            {role === 'CUSTOMER' && detail.status === 'CLOSED' && <ReviewPanel key={detail.id} kind="tickets" id={detail.id} />}
          </div>
          {role !== 'SUPPORT_MANAGER' && detail.status !== 'CLOSED' && <div className="support-compose">
            <Form name="support-reply" form={replyForm} layout="vertical" onFinish={values => submit('messages', values)}>
              <Form.Item label="Tin nhắn" name="text" rules={[{ required: true, whitespace: true }]}>
                <Input.TextArea maxLength={4000} autoSize={{ minRows: 1, maxRows: 3 }} />
              </Form.Item>
              <Space wrap>
                <Button type="primary" htmlType="submit" loading={busy}>Gửi tin nhắn</Button>
                {role === 'CUSTOMER' && detail.status === 'RESOLVED' && <>
                  <Button disabled={busy} onClick={() => void submit('reopen')}>Yêu cầu xử lý lại</Button>
                  <Popconfirm title="Xác nhận đã giải quyết yêu cầu?" onConfirm={() => submit('close')} okText="Xác nhận" cancelText="Quay lại">
                    <Button disabled={busy}>Xác nhận đóng</Button>
                  </Popconfirm>
                </>}
              </Space>
            </Form>
          </div>}
        </>}
      </section>
      {role !== 'CUSTOMER' && <aside className="support-details" aria-label="Chi tiết yêu cầu">
        {history ?? <p>Chưa chọn yêu cầu.</p>}
      </aside>}
    </div>}
    <Drawer open={showDetails && Boolean(detail)} title="Chi tiết yêu cầu" width="min(540px, 100vw)" onClose={() => setShowDetails(false)}>
      {history}
    </Drawer>
    <Modal open={creating} title="Tạo yêu cầu hỗ trợ" width={600} footer={null} closable={!busy}
      onCancel={() => setCreating(false)}>
      <Form form={createForm} layout="vertical" onFinish={input => run(async () => {
        const ticket = await writeCrm<Ticket>('POST', endpoint, input);
        setList(await getCrm(endpoint));
        await readTicket(ticket.id);
        setGroup('all');
        setStatusFilter(undefined);
        createForm.resetFields();
        setCreating(false);
      })}>
        <Form.Item label="Chủ đề" name="subject" rules={[{ required: true, whitespace: true }]}><Input maxLength={160} /></Form.Item>
        <Form.Item label="Nhóm yêu cầu" name="category" rules={[{ required: true, whitespace: true }]}><Input maxLength={80} /></Form.Item>
        <Form.Item label="Đơn liên quan" name="orderId">
          <Select allowClear placeholder="Có thể bỏ trống" options={orders.map(order => ({ value: order.id, label: 'Đơn ' + order.id.slice(0, 8) }))} />
        </Form.Item>
        <Form.Item label="Nội dung yêu cầu" name="message" rules={[{ required: true, whitespace: true }]}><Input.TextArea maxLength={4000} /></Form.Item>
        {error && <Alert type="error" title={error} />}
        <Button type="primary" htmlType="submit" loading={busy}>Gửi yêu cầu</Button>
      </Form>
    </Modal>
    <Modal open={resolving && Boolean(canResolve)} title="Ghi kết quả giải quyết" footer={null} closable={!busy}
      onCancel={() => setResolving(false)}>
      <Form name="support-resolution" form={resolutionForm} layout="vertical" onFinish={values => submit('resolve', values)}>
        <Form.Item label="Kết quả giải quyết" name="text" rules={[{ required: true, whitespace: true }]}>
          <Input.TextArea maxLength={4000} />
        </Form.Item>
        {error && <Alert type="error" title={error} />}
        <Button type="primary" htmlType="submit" loading={busy}>Lưu kết quả</Button>
      </Form>
    </Modal>
    <Modal open={transferring && Boolean(canTransfer)} title="Chuyển giao yêu cầu"
      onCancel={() => setTransferring(false)} onOk={() => submit('transfer', { recipientId: target })}
      okText="Chuyển giao" cancelText="Hủy" confirmLoading={busy} okButtonProps={{ disabled: !target }}>
      <Select virtual={false} aria-label="Nhân viên nhận bàn giao" value={target} onChange={setTarget} placeholder="Nhân viên nhận bàn giao"
        style={{ width: '100%' }} options={recipients.filter(row => row.id !== detail?.assigneeId).map(row => ({
          value: row.id, label: row.name + ' · ' + row.code,
        }))} />
      {error && <Alert type="error" title={error} />}
    </Modal>
  </main>;
}
