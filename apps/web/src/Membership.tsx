import { Alert, Button, Card, Form, Input, Popconfirm, Select, Space, Switch, Table, Drawer } from 'antd';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { auth, getCrm, messageFor, writeCrm } from './api';
import { useSessionActivity } from './useSessionActivity';

const roles = [
  { value: 'SUPPORT_STAFF', label: 'Chăm sóc khách hàng' },
  { value: 'DELIVERY_STAFF', label: 'Giao hàng' },
  { value: 'CASHIER', label: 'Thu ngân' },
  { value: 'INVENTORY_STAFF', label: 'Hàng hóa' },
];
const wards = ['Hoàng Mai', 'Hai Bà Trưng', 'Đống Đa'].map(value => ({ value, label: value }));
const required = [{ required: true, message: 'Vui lòng điền trường này.' }];
type Address = { id: string; recipientName: string; recipientPhone: string; ward: string; detail: string; isDefault: boolean };
type Profile = { name: string; memberCode: string; mobile: string; email: string | null; birthDate: string | null; availablePoints: number };
type RecordView = { id: string; name: string; memberCode?: string; mobile?: string; availablePoints?: number; username?: string; role?: string; status?: 'ACTIVE' | 'LOCKED' };

function Layout({ title, role, children }: { title: string; role?: string; children: React.ReactNode }) {
  return <main className="workspace">
    <header className="workspace-header"><Link to={role ? '/khu-vuc/' + role : '/dang-nhap'} style={{color:'white'}}>Supermarket CRM</Link></header>
    <section className="workspace-content"><h1>{title}</h1>{children}</section>
  </main>;
}

function useOperation() {
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [notice,setNotice] = useState('');
  async function run(action: () => Promise<void>, success = '') {
    setBusy(true); setError(''); setNotice('');
    try { await action(); setNotice(success); }
    catch (cause) { setError(messageFor(cause)); }
    finally { setBusy(false); }
  }
  return { busy,run, feedback: <>{error && <Alert type="error" showIcon title={error} />}{notice && <Alert type="success" showIcon title={notice} />}</> };
}

export function RegisterMember() {
  const operation = useOperation();
  const navigate = useNavigate();
  return <Layout title="Đăng ký hội viên">
    {operation.feedback}
    <Form layout="vertical" style={{maxWidth:420}} onFinish={values => operation.run(async () => {
      await writeCrm('POST','/members/register',values); navigate('/dang-nhap',{replace:true});
    })}>
      <Form.Item label="Họ và tên" name="name" rules={required}><Input autoComplete="name" /></Form.Item>
      <Form.Item label="Số điện thoại" name="mobile" rules={required}><Input autoComplete="tel" inputMode="tel" /></Form.Item>
      <Form.Item label="Mật khẩu" name="password" rules={required} extra="Từ 15 đến 64 ký tự."><Input.Password autoComplete="new-password" /></Form.Item>
      <Button htmlType="submit" type="primary" loading={operation.busy}>Tạo tài khoản</Button>
    </Form>
  </Layout>;
}

export function Membership() {
  const operation = useOperation();
  const [profile,setProfile] = useState<Profile>();
  const [addresses,setAddresses] = useState<Address[]>([]);
  const [editing,setEditing] = useState<Address | 'new'>();
  const [profileForm] = Form.useForm();
  useSessionActivity(Boolean(profile),'/dang-nhap');

  async function refreshAddresses() { setAddresses(await getCrm('/members/me/addresses')); }
  useEffect(() => {
    void operation.run(async () => {
      const [current,next] = await Promise.all([getCrm<Profile>('/members/me'),getCrm<Address[]>('/members/me/addresses')]);
      setProfile(current); setAddresses(next); profileForm.setFieldsValue(current);
    });
  }, [profileForm]);

  return <Layout title="Hồ sơ hội viên" role="CUSTOMER">
    {operation.feedback}
    {profile && <>
      <Card title="Thông tin cá nhân">
        <p>{profile.memberCode} · {profile.mobile} · Điểm khả dụng: {profile.availablePoints}</p>
        <Form form={profileForm} layout="vertical" onFinish={values => operation.run(async () => {
          await writeCrm('PATCH','/members/me',{name:values.name,email:values.email || null,birthDate:values.birthDate || null});
        },'Đã lưu hồ sơ.')}>
          <Form.Item label="Họ và tên" name="name" rules={required}><Input /></Form.Item>
          <Form.Item label="Email" name="email"><Input type="email" /></Form.Item>
          <Form.Item label="Ngày sinh" name="birthDate"><Input type="date" /></Form.Item>
          <Button htmlType="submit" type="primary" loading={operation.busy}>Lưu hồ sơ</Button>
        </Form>
      </Card>
      <Card title="Địa chỉ nhận hàng" style={{marginTop:16}} extra={<Button onClick={() => setEditing('new')}>Thêm địa chỉ</Button>}>
        {!addresses.length && <p>Chưa có địa chỉ.</p>}
        {addresses.map(address => <div key={address.id} style={{marginBottom:12}}>
          <p>{address.recipientName} · {address.recipientPhone} · {address.detail}, {address.ward}{address.isDefault && ' · Mặc định'}</p>
          <Space wrap><Button onClick={() => setEditing(address)}>Sửa địa chỉ</Button>
            <Popconfirm title="Xóa địa chỉ này?" okText="Xóa" cancelText="Hủy" onConfirm={() => operation.run(async () => {
              await writeCrm('DELETE','/members/me/addresses/' + address.id); await refreshAddresses(); setEditing(undefined);
            },'Đã xóa địa chỉ.')}><Button danger>Xóa địa chỉ</Button></Popconfirm></Space>
        </div>)}
        {editing && <Form key={editing === 'new' ? 'new' : editing.id} layout="vertical"
          initialValues={editing === 'new' ? {isDefault:false} : editing} onFinish={values => operation.run(async () => {
            await writeCrm(editing === 'new' ? 'POST' : 'PATCH','/members/me/addresses' + (editing === 'new' ? '' : '/' + editing.id),values);
            await refreshAddresses(); setEditing(undefined);
          },'Đã lưu địa chỉ.')}>
          <Form.Item label="Người nhận" name="recipientName" rules={required}><Input /></Form.Item>
          <Form.Item label="Điện thoại người nhận" name="recipientPhone" rules={required}><Input inputMode="tel" /></Form.Item>
          <Form.Item label="Phường" name="ward" rules={required}><Select options={wards} /></Form.Item>
          <Form.Item label="Địa chỉ chi tiết" name="detail" rules={required}><Input /></Form.Item>
          <Form.Item label="Địa chỉ mặc định" name="isDefault" valuePropName="checked"><Switch /></Form.Item>
          <Space><Button type="primary" htmlType="submit" loading={operation.busy}>Lưu địa chỉ</Button><Button onClick={() => setEditing(undefined)}>Hủy</Button></Space>
        </Form>}
      </Card>
    </>}
  </Layout>;
}

export function Directory({ staff = false }: { staff?: boolean }) {
  const operation = useOperation();
  const [role,setRole] = useState('');
  const [rows,setRows] = useState<RecordView[]>([]);
  const [editing,setEditing] = useState<RecordView | 'new'>();
  const [target,setTarget] = useState<RecordView>();
  const [staffFilter,setStaffFilter] = useState('');
  const [query,setQuery] = useState('');
  const [ready,setReady] = useState(false);
  useSessionActivity(ready,'/noi-bo/dang-nhap');

  async function load(q = query) {
    const path = staff ? '/staff' : '/members/search';
    setRows(await getCrm(path,staff ? undefined : {q}));
  }
  useEffect(() => {
    setReady(false); setRows([]); setTarget(undefined); setEditing(undefined);
    void operation.run(async () => {
      const current = await auth.me();
      setRole(current.role);
      await load('');
      setReady(true);
    });
  }, [staff]);

  return <Layout title={staff ? 'Danh sách nhân viên' : 'Tra cứu hội viên'} role={role}>
    {operation.feedback}
    {ready && <>
      {staff ? <div className="workspace-toolbar">
        <Input.Search aria-label="Lọc nhân viên" placeholder="Tìm theo tên hoặc tên đăng nhập"
          value={staffFilter} onChange={event => setStaffFilter(event.target.value)} allowClear />
        <Button type="primary" onClick={() => {setEditing('new');setTarget(undefined);}}>Thêm nhân viên</Button>
      </div> :
        <Form layout="inline" onFinish={({q}) => {setQuery(q);setTarget(undefined);void operation.run(() => load(q));}}>
          <Form.Item label="Mã, tên hoặc số điện thoại" name="q" rules={required}><Input /></Form.Item>
          <Button type="primary" htmlType="submit" loading={operation.busy}>Tìm hội viên</Button>
        </Form>}
      <Table className="directory-table" rowKey="id" dataSource={staff ? rows.filter(row =>
          (row.name + " " + (row.username ?? "")).toLocaleLowerCase("vi-VN").includes(staffFilter.trim().toLocaleLowerCase("vi-VN"))) : rows}
        pagination={{ pageSize: 10 }} scroll={{ x: 620 }} locale={{ emptyText: 'Không có kết quả.' }}
        columns={[
          { title: 'Họ và tên', dataIndex: 'name', render: name => <strong>{name}</strong> },
          { title: staff ? 'Tên đăng nhập' : 'Mã hội viên', render: (_, row) => staff ? row.username : row.memberCode },
          { title: staff ? 'Vai trò' : 'Thông tin hội viên', render: (_, row) => staff
            ? roles.find(item => item.value === row.role)?.label
            : [row.mobile, row.availablePoints == null ? '' : 'Điểm khả dụng: ' + row.availablePoints].filter(Boolean).join(' · ') },
          { title: 'Trạng thái', render: (_, row) => row.status && (row.status === 'LOCKED' ? 'Đã khóa' : 'Hoạt động') },
          { title: 'Thao tác', render: (_, row) => <Space wrap>
            {staff && <Button onClick={() => {setEditing(row);setTarget(undefined);}}>Sửa nhân viên</Button>}
            {role === 'SUPPORT_MANAGER' && row.status && <Button onClick={() => {setTarget(row);setEditing(undefined);}}>
              {row.status === 'LOCKED' ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}</Button>}
          </Space> },
        ]} />
      {editing && <Drawer open width="min(560px, 100vw)" onClose={() => setEditing(undefined)}
        maskClosable={!operation.busy} closable={!operation.busy} keyboard={!operation.busy} title={editing === 'new' ? 'Thêm nhân viên' : 'Sửa nhân viên'}>
        <Form key={editing === 'new' ? 'new' : editing.id} layout="vertical" initialValues={editing === 'new' ? undefined : editing}
          onFinish={values => operation.run(async () => {
            await writeCrm(editing === 'new' ? 'POST' : 'PATCH', '/staff' + (editing === 'new' ? '' : '/' + editing.id),values);
            await load();setEditing(undefined);
          },'Đã lưu nhân viên.')}>
          <Form.Item label="Họ và tên" name="name" rules={required}><Input /></Form.Item>
          <Form.Item label="Tên đăng nhập nội bộ" name="username" rules={required}><Input /></Form.Item>
          <Form.Item label="Vai trò" name="role" rules={required}><Select options={roles} /></Form.Item>
          {editing === 'new' && <Form.Item label="Mật khẩu ban đầu" name="password" rules={required}><Input.Password autoComplete="new-password" /></Form.Item>}
          <Space><Button type="primary" htmlType="submit" loading={operation.busy}>Lưu nhân viên</Button><Button onClick={() => setEditing(undefined)}>Hủy</Button></Space>
        </Form>
      </Drawer>}
      {target && <Drawer open width="min(520px, 100vw)" onClose={() => setTarget(undefined)}
        maskClosable={!operation.busy} closable={!operation.busy} keyboard={!operation.busy} title={(target.status === 'LOCKED' ? 'Mở khóa' : 'Khóa')+' — '+target.name}>
        <Form key={target.id} layout="vertical" onFinish={({reason}) => operation.run(async () => {
          await writeCrm('PATCH',(staff ? '/staff/' : '/members/')+target.id+'/status',
            {reason,status:target.status === 'LOCKED' ? 'ACTIVE' : 'LOCKED'});
          await load();setTarget(undefined);
        },'Đã cập nhật trạng thái.')}>
          <Form.Item label="Lý do" name="reason" rules={required}><Input.TextArea /></Form.Item>
          <Space><Button type="primary" htmlType="submit" loading={operation.busy}>Xác nhận trạng thái</Button><Button onClick={() => setTarget(undefined)}>Hủy</Button></Space>
        </Form>
      </Drawer>}
    </>}
  </Layout>;
}
