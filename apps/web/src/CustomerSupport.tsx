import { Alert, Button, Card, Form, Input, Popconfirm, Select, Space, Switch } from 'antd';
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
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
  const [statusFilter, setStatusFilter] = useState<string>();
  const [selected, setSelected] = useState<string>();
  const [detail, setDetail] = useState<Ticket>();
  const [orders, setOrders] = useState<Order[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [target, setTarget] = useState<string>();
  const [resolving, setResolving] = useState(false);
  const [createForm] = Form.useForm();
  const [replyForm] = Form.useForm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const login = role === 'CUSTOMER' ? '/dang-nhap' : '/noi-bo/dang-nhap';
  useSessionActivity(Boolean(role), login);

  async function run(task: () => Promise<void>) {
    setError('');
    setBusy(true);
    try { await task(); }
    catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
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
      if (user.role === 'SUPPORT_MANAGER') setRecipients(await getCrm('/support/recipients'));
      if (user.role === 'CUSTOMER') {
        const [online, points] = await Promise.all([
          getCrm<Order[]>('/sales/orders'), getCrm<{ purchases: Order[] }>('/sales/loyalty'),
        ]);
        setOrders([...new Map([...online, ...points.purchases].map(order => [order.id,order])).values()]);
      }
      setRole(user.role);
    });
  }, []);

  useEffect(() => {
    if (!role) return;
    let open = true;
    const timer = window.setInterval(() => {
      void getCrm<Ticket[]>(endpoint).then(rows => {
        if (!open) return;
        setList(rows);
        if (!selected) return;
        if (!rows.some(ticket => ticket.id === selected)) {
          setSelected(undefined);
          setDetail(undefined);
          return;
        }
        return getCrm<Ticket>(endpoint + '/' + selected).then(ticket => {
          if (open) setDetail(existing => existing?.id === selected ? ticket : existing);
        });
      }).catch(() => undefined);
    }, 1500);
    return () => { open = false; window.clearInterval(timer); };
  }, [role, selected]);

  async function submit(action: string, input?: object) {
    if (!selected) return;
    await run(async () => {
      await writeCrm('POST', endpoint + '/' + selected + '/' + action, input ?? {});
      setList(await getCrm(endpoint));
      await readTicket(selected);
      replyForm.resetFields();
      setResolving(false);
      setTarget(undefined);
    });
  }

  return <main className="workspace">
    <header className="workspace-header">Supermarket CRM</header>
    <section className="workspace-content">
      {role ? <Link to={'/khu-vuc/' + role}>Về khu vực tài khoản</Link> : <Link to={login}>Về đăng nhập</Link>}
      <h1>Hỗ trợ khách hàng</h1>
      {(role === 'SUPPORT_STAFF' || role === 'SUPPORT_MANAGER') && <Link to="/phan-hoi">Tra cứu phản hồi</Link>}
      {error && <Alert type="error" title={error} showIcon />}
      {role === 'SUPPORT_STAFF' && <p>
        <Switch aria-label="Sẵn sàng nhận việc" checked={available} loading={busy} onChange={value => void run(async () =>
          setAvailable((await writeCrm<{available:boolean}>('PATCH','/support/availability',{available:value})).available),
        )} /> {available ? 'Đang nhận việc' : 'Tắt nhận việc'}
      </p>}
      {role === 'CUSTOMER' && <Card title="Tạo yêu cầu hỗ trợ">
        <Form form={createForm} layout="vertical" onFinish={input => run(async () => {
          const ticket = await writeCrm<Ticket>('POST',endpoint,input);
          setList(await getCrm(endpoint));
          await readTicket(ticket.id);
          createForm.resetFields();
        })}>
          <Form.Item label="Chủ đề" name="subject" rules={[{ required:true, whitespace:true }]}>
            <Input maxLength={160} />
          </Form.Item>
          <Form.Item label="Nhóm yêu cầu" name="category" rules={[{ required:true, whitespace:true }]}>
            <Input maxLength={80} />
          </Form.Item>
          <Form.Item label="Đơn liên quan" name="orderId">
            <Select allowClear placeholder="Có thể bỏ trống" options={orders.map(order => ({
              value:order.id,label:'Đơn '+order.id.slice(0,8),
            }))} />
          </Form.Item>
          <Form.Item label="Nội dung yêu cầu" name="message" rules={[{ required:true, whitespace:true }]}>
            <Input.TextArea maxLength={4000} />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={busy}>Gửi yêu cầu</Button>
        </Form>
      </Card>}
      <div className="helpdesk-layout"><section className="work-panel helpdesk-inbox">
      {role && <>
        <h2>{role === 'SUPPORT_MANAGER' ? 'Toàn bộ yêu cầu và hàng chờ' : 'Yêu cầu của tôi'}</h2>
        <Select className="inbox-filter" aria-label="Lọc trạng thái yêu cầu" placeholder="Tất cả trạng thái"
          value={statusFilter} allowClear onChange={setStatusFilter}
          options={Object.entries(labels).map(([value,label]) => ({value,label}))} />
        {!list.some(ticket => !statusFilter || ticket.status === statusFilter) && <p>Không có yêu cầu phù hợp.</p>}
        <div className="inbox-records">{list.filter(ticket => !statusFilter || ticket.status === statusFilter).map(ticket => <Card key={ticket.id} size="small" className={selected === ticket.id ? "ticket-selected" : undefined} title={ticket.subject}>
          <p>{ticket.category} · {labels[ticket.status]}</p>
          <Button disabled={busy} onClick={() => void run(async () => {
            setTarget(undefined);
            setResolving(false);
            replyForm.resetFields();
            await readTicket(ticket.id);
          })}>Xem yêu cầu {ticket.subject}</Button>
        </Card>)}</div>
      </>}
      </section><section className="helpdesk-thread">
      {!detail && role && <div className="work-panel"><h2>Chi tiết yêu cầu</h2><p>Chọn yêu cầu trong danh sách để xem cuộc trao đổi.</p></div>}
      {detail && <Card title={detail.subject}>
        <p>Trạng thái · {labels[detail.status]}</p>
        {detail.orderId && <p>Đơn liên quan · {detail.orderId.slice(0,8)}</p>}
        {detail.resolution && <p style={{ overflowWrap:'anywhere' }}>Kết quả · {detail.resolution}</p>}
        <h2>Trao đổi văn bản</h2>
        {detail.messages?.map(message => <div key={message.id}>
          <strong>{message.sender}</strong> · {time(message.createdAt)}
          <p style={{ overflowWrap:'anywhere', whiteSpace:'pre-wrap' }}>{message.body}</p>
        </div>)}
        {role && role !== 'SUPPORT_MANAGER' && detail.status !== 'CLOSED' &&
          <Form form={replyForm} layout="vertical" onFinish={values => submit(resolving ? 'resolve' : 'messages',values)}>
            <Form.Item label={resolving ? 'Kết quả giải quyết' : 'Tin nhắn'} name="text" rules={[{ required:true, whitespace:true }]}>
              <Input.TextArea maxLength={4000} />
            </Form.Item>
            <Space wrap>
              <Button type="primary" htmlType="submit" loading={busy}>{resolving ? 'Lưu kết quả' : 'Gửi tin nhắn'}</Button>
              {resolving && <Button onClick={() => { setResolving(false); replyForm.resetFields(); }}>Quay lại</Button>}
              {role === 'SUPPORT_STAFF' && detail.status === 'IN_PROGRESS' &&
                <Button disabled={busy} onClick={() => void submit('wait')}>Chờ khách phản hồi</Button>}
              {role === 'SUPPORT_STAFF' && ['IN_PROGRESS','WAITING_CUSTOMER'].includes(detail.status) && !resolving &&
                <Button disabled={busy} onClick={() => { replyForm.resetFields(); setResolving(true); }}>Ghi kết quả giải quyết</Button>}
              {role === 'CUSTOMER' && detail.status === 'RESOLVED' && <>
                <Button disabled={busy} onClick={() => void submit('reopen')}>Yêu cầu xử lý lại</Button>
                <Popconfirm title="Xác nhận đã giải quyết yêu cầu?" onConfirm={() => submit('close')} okText="Xác nhận" cancelText="Quay lại">
                  <Button disabled={busy}>Xác nhận đóng</Button>
                </Popconfirm>
              </>}
            </Space>
          </Form>}
        {role === 'SUPPORT_MANAGER' && detail.assigneeId && detail.status !== 'CLOSED' && <Space wrap>
          <Select aria-label="Nhân viên nhận bàn giao" value={target} onChange={setTarget} placeholder="Nhân viên nhận bàn giao"
            onOpenChange={open => { if (open) void getCrm<Recipient[]>('/support/recipients').then(setRecipients).catch(cause => setError(messageFor(cause))); }}
            style={{ minWidth:190 }} options={recipients.filter(row => row.id !== detail.assigneeId).map(row => ({
              value:row.id,label:row.name+' · '+row.code,
            }))} />
          <Button disabled={busy || !target} onClick={() => void submit('transfer',{recipientId:target})}>Chuyển giao</Button>
        </Space>}
        {role === 'CUSTOMER' && detail.status === 'CLOSED' && <ReviewPanel key={detail.id} kind="tickets" id={detail.id} />}
      </Card>}
      </section><aside className="work-panel helpdesk-history" aria-label="Lịch sử yêu cầu">
      <h2>Lịch sử xử lý</h2>
        {detail?.history?.map(row => <p key={row.id}>
          {time(row.createdAt)} · {actions[row.action] ?? row.action} · {labels[row.status]}
          {role === 'SUPPORT_MANAGER' && row.fromName && row.toName && ' · '+row.fromName+' → '+row.toName}
        </p>)}
      </aside></div>
    </section>
  </main>;
}
