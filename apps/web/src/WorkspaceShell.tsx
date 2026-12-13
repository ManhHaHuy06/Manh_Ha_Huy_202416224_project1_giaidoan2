import { Alert, Button, Drawer, Dropdown, Form, Input, Spin } from 'antd';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router';
import { auth, isUnauthenticated, messageFor, type Account } from './api';

export const roleTitles: Record<string, string> = {
  CUSTOMER: 'Hội viên', CASHIER: 'Thu ngân', INVENTORY_STAFF: 'Nhân viên kho',
  DELIVERY_STAFF: 'Nhân viên giao hàng', SUPPORT_STAFF: 'Nhân viên CSKH', SUPPORT_MANAGER: 'Quản lý',
};

export const workspaceHome: Record<string, string> = {
  CUSTOMER: '/danh-muc', CASHIER: '/ban-tai-quay', INVENTORY_STAFF: '/ton-kho',
  DELIVERY_STAFF: '/giao-hang', SUPPORT_STAFF: '/ho-tro', SUPPORT_MANAGER: '/bao-cao',
};

const accountLinks = [
  ['/don-hang', 'Đơn hàng'], ['/diem', 'Điểm & lịch sử mua'],
  ['/hoi-vien', 'Hồ sơ & địa chỉ'], ['/ho-tro', 'Hỗ trợ'],
];

const links: Record<string, { heading?: string; items: string[][] }[]> = {
  CASHIER: [{ items: [['/ban-tai-quay', 'Bán tại quầy'], ['/tra-cuu-hoi-vien', 'Tra cứu hội viên'],
    ['/uu-dai', 'Kiểm tra ưu đãi'], ['/danh-muc', 'Danh mục sản phẩm']] }],
  INVENTORY_STAFF: [{ items: [['/ton-kho', 'Kho hàng']] }],
  DELIVERY_STAFF: [{ items: [['/giao-hang', 'Công việc giao hàng']] }],
  SUPPORT_STAFF: [{ items: [['/ho-tro', 'Hộp thư hỗ trợ'], ['/tra-cuu-hoi-vien', 'Tra cứu hội viên'], ['/phan-hoi', 'Phản hồi khách hàng']] }],
  SUPPORT_MANAGER: [
    { items: [['/bao-cao', 'Báo cáo hoạt động']] },
    { heading: 'Quản trị', items: [['/tra-cuu-hoi-vien', 'Hội viên'], ['/nhan-vien', 'Nhân viên'], ['/khuyen-mai', 'Khuyến mãi']] },
    { heading: 'Dịch vụ khách hàng', items: [['/ho-tro', 'Giám sát hỗ trợ'], ['/phan-hoi', 'Phản hồi']] },
  ],
};

function AccountMenu({ account }: { account: Account }) {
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
        ...(account.role === 'CUSTOMER' ? [{ key: 'account', label: 'Hồ sơ & địa chỉ' }] : []),
        { key: 'password', label: 'Đổi mật khẩu' },
        { key: 'logout', label: 'Đăng xuất' },
      ],
      onClick: ({ key }) => {
        if (key === 'account') navigate('/hoi-vien');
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

function StoreHeader({ account }: { account?: Account }) {
  const navigate = useNavigate();
  return <header className="storefront-topbar">
    <Link className="app-brand" to="/danh-muc"><span className="brand-mark" aria-hidden="true">SC</span><strong>Supermarket CRM</strong></Link>
    <form className="storefront-search" role="search" onSubmit={event => {
      event.preventDefault();
      const q = String(new FormData(event.currentTarget).get('q') ?? '').trim();
      navigate({ pathname: '/danh-muc', search: q ? new URLSearchParams({ q }).toString() : '' });
    }}>
      <Input name="q" aria-label="Tìm trong danh mục" placeholder="Tên, SKU hoặc mã vạch" />
      <Button htmlType="submit">Tìm</Button>
    </form>
    <nav aria-label="Mua sắm và hội viên">
      <NavLink to="/danh-muc">{account ? 'Mua sắm' : 'Danh mục'}</NavLink>
      {account ? <>
        <NavLink to="/uu-dai">Kiểm tra ưu đãi</NavLink>
        <NavLink to="/gio-hang">Giỏ hàng</NavLink>
        <AccountMenu account={account} />
      </> : <>
        <NavLink to="/dang-nhap">Đăng nhập</NavLink>
        <NavLink to="/dang-ky">Đăng ký</NavLink>
      </>}
    </nav>
  </header>;
}

export function WorkspaceShell({ account, children }: { account: Account; children: ReactNode }) {
  const [menu, setMenu] = useState(false);
  const location = useLocation();
  const home = workspaceHome[account.role];
  if (account.role === 'CUSTOMER') {
    const accountArea = accountLinks.some(([to]) => location.pathname === to || location.pathname.startsWith(to + '/'))
      || location.pathname.startsWith('/danh-gia/tai-quay/');
    return <div className="storefront-shell">
      <StoreHeader account={account} />
      {accountArea ? <div className="customer-account-layout">
        <nav aria-label="Khu vực tài khoản">
          {accountLinks.map(([to, title]) => <NavLink key={to} to={to}
            className={({ isActive }) => isActive || to === '/diem' && location.pathname.startsWith('/danh-gia/tai-quay/') ? 'active' : undefined}
          >{title}</NavLink>)}
        </nav>
        <div className="app-shell-body">{children}</div>
      </div> : children}
    </div>;
  }
  const groups = links[account.role] ?? [];
  const title = groups.flatMap(group => group.items).find(([path]) =>
    location.pathname === path || location.pathname.startsWith(path + '/'))?.[1];
  return <div className="app-shell">
    <aside className={'app-sidebar' + (menu ? ' is-open' : '')} id="workspace-navigation">
      <Link to={home} className="app-brand" onClick={() => setMenu(false)}>
        <span className="brand-mark" aria-hidden="true">SC</span>
        <strong>Supermarket CRM</strong>
      </Link>
      <nav aria-label="Điều hướng nghiệp vụ">
        {groups.map(({ heading, items }) => <div className="app-nav-group" key={items[0][0]}>
          {heading && <p>{heading}</p>}
          {items.map(([to, label]) => <NavLink key={to} to={to} onClick={() => setMenu(false)}>{label}</NavLink>)}
        </div>)}
      </nav>
    </aside>
    <div className="app-shell-body">
      <header className="app-topbar">
        <Button className="app-menu-toggle" aria-controls="workspace-navigation" aria-expanded={menu}
          aria-label="Danh mục chức năng" onClick={() => setMenu(!menu)}>Menu</Button>
        <span className="app-breadcrumb">{roleTitles[account.role]}{title && <> <span aria-hidden="true">/</span> {title}</>}</span>
        <AccountMenu account={account} />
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
    <p><Link to={account ? workspaceHome[account.role] : login} state={{ from: location.pathname }}>
      {account ? 'Về khu vực tài khoản' : 'Về trang đăng nhập'}
    </Link></p>
  </main>;

  return <WorkspaceShell account={account}>{children}</WorkspaceShell>;
}

export function StorefrontShell({ children }: { children: ReactNode }) {
  const [account, setAccount] = useState<Account>();
  useEffect(() => {
    let current = true;
    void auth.me().then(value => { if (current) setAccount(value); }).catch(() => undefined);
    return () => { current = false; };
  }, []);
  return account && ['CUSTOMER', 'CASHIER'].includes(account.role)
    ? <WorkspaceShell account={account}>{children}</WorkspaceShell>
    : <div className="storefront-shell"><StoreHeader />{children}</div>;
}
