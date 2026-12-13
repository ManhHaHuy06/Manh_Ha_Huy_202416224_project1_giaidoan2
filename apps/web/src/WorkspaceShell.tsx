import { Alert, Button, Drawer, Dropdown, Form, Input, Spin } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { auth, isUnauthenticated, messageFor, type Account } from './api';

export const roleTitles: Record<string, string> = {
  CUSTOMER: 'Hội viên', CASHIER: 'Thu ngân', INVENTORY_STAFF: 'Nhân viên kho',
  DELIVERY_STAFF: 'Nhân viên giao hàng', SUPPORT_STAFF: 'Nhân viên CSKH', SUPPORT_MANAGER: 'Quản lý',
};

export const links: Record<string, [string, string][]> = {
  CUSTOMER: [['/danh-muc','Xem danh mục'],['/gio-hang','Giỏ hàng'],['/don-hang','Đơn hàng'],
    ['/hoi-vien','Hồ sơ và địa chỉ'],['/diem','Điểm hội viên'],['/uu-dai','Kiểm tra ưu đãi'],['/ho-tro','Hỗ trợ khách hàng']],
  CASHIER: [['/ban-tai-quay','Bán hàng tại quầy'],['/tra-cuu-hoi-vien','Tra cứu hội viên'],
    ['/uu-dai','Kiểm tra ưu đãi'],['/danh-muc','Xem danh mục']],
  INVENTORY_STAFF: [['/ton-kho','Danh mục và tồn kho']],
  DELIVERY_STAFF: [['/giao-hang','Đơn giao hàng']],
  SUPPORT_STAFF: [['/ho-tro','Hỗ trợ khách hàng'],['/tra-cuu-hoi-vien','Tra cứu hội viên'],['/phan-hoi','Phản hồi khách hàng']],
  SUPPORT_MANAGER: [['/bao-cao','Báo cáo hoạt động'],['/ho-tro','Hỗ trợ khách hàng'],['/phan-hoi','Phản hồi khách hàng'],
    ['/tra-cuu-hoi-vien','Tra cứu hội viên'],['/nhan-vien','Danh sách nhân viên'],['/khuyen-mai','Quản lý khuyến mãi']],
};

function AccountMenu({ account, home }: { account: Account; home: string }) {
  const navigate = useNavigate();
  const [passwordOpen, setPasswordOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const login = account.role === 'CUSTOMER' ? '/dang-nhap' : '/noi-bo/dang-nhap';

  async function submit(action: () => Promise<unknown>) {
    setError('');
    setPending(true);
    try {
      await action();
      navigate(login, { replace: true });
    } catch (cause) {
      if (isUnauthenticated(cause)) navigate(login, { replace: true });
      else setError(messageFor(cause));
    } finally {
      setPending(false);
    }
  }

  return <>
    <Dropdown trigger={['click']} menu={{
      items: [
        { key: 'account', label: 'Khu vực tài khoản' },
        { key: 'password', label: 'Đổi mật khẩu' },
        { key: 'logout', label: 'Đăng xuất' },
      ],
      onClick: ({ key }) => {
        if (key === 'account') navigate(home);
        if (key === 'password') { setError(''); setPasswordOpen(true); }
        if (key === 'logout') void submit(auth.logout);
      },
    }}>
      <Button className="app-account" loading={pending && !passwordOpen}>{account.name}</Button>
    </Dropdown>
    {error && !passwordOpen && <Alert type="error" title={error} showIcon />}
    {passwordOpen && <Drawer title="Đổi mật khẩu" open width="min(440px, 100vw)"
      onClose={() => setPasswordOpen(false)} closable={!pending} keyboard={!pending} maskClosable={!pending}>
      {error && <Alert type="error" title={error} showIcon />}
      <Form layout="vertical" onFinish={(values: { currentPassword: string; newPassword: string }) =>
        submit(() => auth.changePassword(values))}>
        <Form.Item label="Mật khẩu hiện tại" name="currentPassword" rules={[{ required: true }]}>
          <Input.Password autoComplete="current-password" />
        </Form.Item>
        <Form.Item label="Mật khẩu mới" name="newPassword" extra="Sử dụng từ 15 đến 64 ký tự."
          rules={[{ required: true }]}>
          <Input.Password autoComplete="new-password" />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={pending}>Lưu mật khẩu</Button>
      </Form>
    </Drawer>}
  </>;
}

export function WorkspaceShell({ account, children, landing = false }: {
  account: Account; children: ReactNode; landing?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const home = '/khu-vuc/' + account.role;
  const navigation = links[account.role] ?? [];
  return <div className="app-shell">
    <aside className={'app-sidebar' + (menu ? ' is-open' : '')} id="workspace-navigation">
      <Link to={home} className="app-brand" onClick={() => setMenu(false)}>
        <span className="brand-mark" aria-hidden="true">SC</span>
        <strong>Supermarket CRM</strong>
      </Link>
      <nav aria-label="Điều hướng nghiệp vụ">
        <NavLink end to={home} onClick={() => setMenu(false)}>Tổng quan</NavLink>
        {!landing && navigation.map(([to, title]) => <NavLink key={to} to={to} onClick={() => setMenu(false)}>{title}</NavLink>)}
      </nav>
    </aside>
    <div className="app-shell-body">
      <header className="app-topbar">
        <Button className="app-menu-toggle" aria-controls="workspace-navigation" aria-expanded={menu}
          aria-label="Danh mục chức năng" onClick={() => setMenu(!menu)}>Menu</Button>
        <span className="app-breadcrumb">{roleTitles[account.role]} <span aria-hidden="true">/</span> {
          navigation.find(([to]) => location.pathname === to || location.pathname.startsWith(to + '/'))?.[1] ?? 'Tổng quan'
        }</span>
        {landing ? <Link className="app-account" to={home}>{account.name}</Link> : <AccountMenu account={account} home={home} />}
      </header>
      {children}
    </div>
  </div>;
}

export function ProtectedWorkspace({ roles, children }: { roles: string[]; children: ReactNode }) {
  const [account, setAccount] = useState<Account>();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const login = roles.length === 1 && roles[0] === 'CUSTOMER' ? '/dang-nhap' : '/noi-bo/dang-nhap';
  const location = useLocation();

  useEffect(() => {
    let active = true;
    void auth.me().then(value => { if (active) setAccount(value); }).catch(cause => {
      if (active) setError(isUnauthenticated(cause) ? 'Vui lòng đăng nhập để tiếp tục.' : messageFor(cause));
    }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  if (loading) return <main className="access-state" aria-busy="true"><Spin aria-label="Đang kiểm tra phiên" /></main>;
  if (!account || !roles.includes(account.role)) return <main className="access-state">
    <h1>{account ? 'Không có quyền truy cập' : 'Kiểm tra phiên đăng nhập'}</h1>
    <Alert type={account ? 'warning' : 'error'} title={error || 'Tài khoản hiện tại không được phép mở trang này.'} showIcon />
    <p><Link to={account ? '/khu-vuc/' + account.role : login} state={{ from: location.pathname }}>
      {account ? 'Về khu vực tài khoản' : 'Về trang đăng nhập'}
    </Link></p>
  </main>;

  return <WorkspaceShell account={account}>{children}</WorkspaceShell>;
}

export function StorefrontShell({ children }: { children: ReactNode }) {
  return <div className="storefront-shell">
    <header className="storefront-topbar">
      <Link className="app-brand" to="/danh-muc"><span className="brand-mark" aria-hidden="true">SC</span><strong>Supermarket CRM</strong></Link>
      <nav aria-label="Mua sắm và hội viên"><NavLink to="/danh-muc">Danh mục</NavLink><NavLink to="/dang-nhap">Hội viên</NavLink></nav>
    </header>
    {children}
  </div>;
}
