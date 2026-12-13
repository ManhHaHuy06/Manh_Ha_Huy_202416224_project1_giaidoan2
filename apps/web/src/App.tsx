import { Alert, Button, Form, Input, Spin, Tag } from 'antd';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { Account, auth, isUnauthenticated, messageFor, Portal } from './api';

import { useSessionActivity } from './useSessionActivity';
import { links, ProtectedWorkspace, StorefrontShell, WorkspaceShell } from './WorkspaceShell';

const OperationalReports = lazy(() => import('./OperationalReports').then(module => ({ default: module.OperationalReports })));
const Inventory = lazy(() => import('./Inventory').then(module => ({ default: module.Inventory })));
const Catalog = lazy(() => import('./Catalog').then(module => ({ default: module.Catalog })));

const RegisterMember = lazy(() => import('./Membership').then(module => ({ default: module.RegisterMember })));
const Membership = lazy(() => import('./Membership').then(module => ({ default: module.Membership })));
const Directory = lazy(() => import('./Membership').then(module => ({ default: module.Directory })));

const Campaigns = lazy(() => import('./Promotion').then(module => ({ default: module.Campaigns })));
const PosOrderReview = lazy(() => import('./Reviews').then(module => ({ default: module.PosOrderReview })));
const InternalReviews = lazy(() => import('./Reviews').then(module => ({ default: module.InternalReviews })));
const CustomerSupport = lazy(() => import('./CustomerSupport').then(module => ({ default: module.CustomerSupport })));
const PointOfSale = lazy(() => import('./PointOfSale').then(module => ({ default: module.PointOfSale })));
const Delivery = lazy(() => import('./Delivery').then(module => ({ default: module.Delivery })));
const ShoppingCart = lazy(() => import('./Sales').then(module => ({ default: module.ShoppingCart })));
const OrderList = lazy(() => import('./Sales').then(module => ({ default: module.OrderList })));
const OrderDetail = lazy(() => import('./Sales').then(module => ({ default: module.OrderDetail })));
const LoyaltyPage = lazy(() => import('./Sales').then(module => ({ default: module.LoyaltyPage })));

const PromotionPreview = lazy(() => import('./Promotion').then(module => ({ default: module.PromotionPreview })));

const destinations: Record<string, string> = {
  CUSTOMER: 'Mua sắm',
  SUPPORT_STAFF: 'Chăm sóc khách hàng',
  SUPPORT_MANAGER: 'Quản lý',
  DELIVERY_STAFF: 'Giao hàng',
  CASHIER: 'Bán hàng tại quầy',
  INVENTORY_STAFF: 'Quản lý hàng hóa',
};

function portalFor(role: string): Portal { return role === 'CUSTOMER' ? 'customer' : 'staff'; }
function loginPath(portal: Portal) { return portal === 'customer' ? '/dang-nhap' : '/noi-bo/dang-nhap'; }
function landingPath(role: string) { return '/khu-vuc/' + role; }

function Login({ portal }: { portal: Portal }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const customer = portal === 'customer';

  async function submit(values: { identifier: string; password: string }) {
    setBusy(true);
    setError('');
    try {
      const account = await auth.login(portal, values);
      navigate(landingPath(account.role), { replace: true });
    } catch (cause) {
      setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }

  return <main className="entry">
    <aside className="entry-brand" aria-label="Supermarket CRM">
      <span className="brand-mark" aria-hidden="true">SC</span>
      <span className="entry-brand-name">Supermarket CRM</span>
      <p>{customer ? 'Mua sắm thuận tiện. Chăm sóc tận tâm.' : 'Không gian làm việc của siêu thị'}</p>
      <span>{customer ? 'Quản lý đơn hàng, điểm hội viên và yêu cầu hỗ trợ ở cùng một nơi.' : 'Truy cập khu vực nghiệp vụ theo quyền của tài khoản nội bộ.'}</span>
    </aside>
    <section className="entry-content" aria-labelledby="login-title">
      <div className="entry-form">
        <h1 id="login-title">{customer ? 'Đăng nhập hội viên' : 'Đăng nhập nội bộ'}</h1>
        {error && <Alert type="error" showIcon title={error} />}
        <Form layout="vertical" onFinish={submit} requiredMark={false}>
          <Form.Item name="identifier" label={customer ? 'Số điện thoại' : 'Tên đăng nhập'}
            rules={[{ required: true, message: 'Vui lòng nhập định danh đăng nhập.' }]}>
            <Input autoComplete="username" inputMode={customer ? 'tel' : 'text'} maxLength={128} size="large" />
          </Form.Item>
          <Form.Item name="password" label="Mật khẩu" rules={[{ required: true, message: 'Vui lòng nhập mật khẩu.' }]}>
            <Input.Password autoComplete="current-password" maxLength={256} size="large" />
          </Form.Item>
          <Button type="primary" htmlType="submit" loading={busy} block size="large">Đăng nhập</Button>
        </Form>
        <Link to={loginPath(customer ? 'staff' : 'customer')}>
          {customer ? 'Dành cho nhân viên và quản lý' : 'Dành cho hội viên'}
        </Link>
        {customer && <p style={{ marginTop: 12 }}><Link to="/danh-muc">Xem danh mục mua sắm</Link> · <Link to="/dang-ky">Đăng ký hội viên</Link></p>}
      </div>
    </section>
  </main>;
}

function Landing() {
  const { role = '' } = useParams<{ role: string }>();
  const navigate = useNavigate();
  const [account, setAccount] = useState<Account>();
  const [error, setError] = useState('');
  const [changing, setChanging] = useState(false);
  const [busy, setBusy] = useState(false);
  const login = loginPath(portalFor(role));

  useEffect(() => {
    let active = true;
    setAccount(undefined);
    setError('');
    void auth.landing(role).then(value => { if (active) setAccount(value); })
      .catch(cause => {
        if (!active) return;
        if (isUnauthenticated(cause)) navigate(login, { replace: true });
        else setError(messageFor(cause));
      });
    return () => { active = false; };
  }, [role, login, navigate]);

  useSessionActivity(Boolean(account), login);

  async function action(run: () => Promise<void>) {
    setError('');
    setBusy(true);
    try {
      await run();
      navigate(login, { replace: true });
    } catch (cause) {
      if (isUnauthenticated(cause)) navigate(login, { replace: true });
      else setError(messageFor(cause));
    } finally {
      setBusy(false);
    }
  }

  const workspace = <main className="workspace landing-page">
    <header className="workspace-header"><span className="brand-mark" aria-hidden="true">SC</span> Supermarket CRM</header>
    <section className="workspace-content" aria-labelledby="landing-title">
      <h1 id="landing-title">{destinations[role] ?? 'Khu vực tài khoản'}</h1>
      {error && <Alert type="error" showIcon title={error} />}
      {!account && !error && <Spin aria-label="Đang tải tài khoản" />}
      {!account && error && <Link to={login}>Về trang đăng nhập</Link>}
      {account && <>
        <div className="identity"><strong>{account.name}</strong><Tag color="green">{destinations[account.role]}</Tag></div>
        <nav className="landing-links" aria-label="Lối tắt nghiệp vụ">
          {(links[account.role] ?? []).map(([to, title]) => <Link key={to} to={to}>{title}<span aria-hidden="true">→</span></Link>)}
        </nav>
        <div className="actions account-actions">
          <Button onClick={() => setChanging(!changing)} disabled={busy}>{changing ? 'Đóng' : 'Đổi mật khẩu'}</Button>
          <Button type="primary" onClick={() => void action(auth.logout)} loading={busy && !changing}>Đăng xuất</Button>
        </div>
        {changing && <Form className="password-form" layout="vertical" requiredMark={false}
          onFinish={values => action(() => auth.changePassword(values))}>
          <Form.Item name="currentPassword" label="Mật khẩu hiện tại" rules={[{ required: true }]}>
            <Input.Password autoComplete="current-password" />
          </Form.Item>
          <Form.Item name="newPassword" label="Mật khẩu mới" extra="Sử dụng từ 15 đến 64 ký tự."
            rules={[{ required: true }]}>
            <Input.Password autoComplete="new-password" />
          </Form.Item>
          <Button htmlType="submit" type="primary" loading={busy}>Lưu mật khẩu</Button>
        </Form>}
      </>}
    </section>
  </main>;
  return account ? <WorkspaceShell account={account} landing>{workspace}</WorkspaceShell> : workspace;
}

export function App() {
  return <Suspense fallback={<Spin aria-label="Đang tải" />}><Routes>
    <Route path="/dang-nhap" element={<Login key="customer" portal="customer" />} />
    <Route path="/noi-bo/dang-nhap" element={<Login key="staff" portal="staff" />} />
    <Route path="/khu-vuc/:role" element={<Landing />} />
    <Route path="/bao-cao" element={<ProtectedWorkspace key="OperationalReports" roles={["SUPPORT_MANAGER"]}><OperationalReports /></ProtectedWorkspace>} />
    <Route path="/ton-kho" element={<ProtectedWorkspace key="Inventory" roles={["INVENTORY_STAFF"]}><Inventory /></ProtectedWorkspace>} />
    <Route path="/danh-muc" element={<StorefrontShell><Catalog /></StorefrontShell>} />
    <Route path="/danh-muc/:id" element={<StorefrontShell><Catalog /></StorefrontShell>} />
    <Route path="/dang-ky" element={<StorefrontShell><RegisterMember /></StorefrontShell>} />
    <Route path="/hoi-vien" element={<ProtectedWorkspace key="Membership" roles={["CUSTOMER"]}><Membership /></ProtectedWorkspace>} />
    <Route path="/tra-cuu-hoi-vien" element={<ProtectedWorkspace key="Directory" roles={["CASHIER","SUPPORT_STAFF","SUPPORT_MANAGER"]}><Directory /></ProtectedWorkspace>} />
    <Route path="/nhan-vien" element={<ProtectedWorkspace key="Directory staff" roles={["SUPPORT_MANAGER"]}><Directory staff /></ProtectedWorkspace>} />
    <Route path="/khuyen-mai" element={<ProtectedWorkspace key="Campaigns" roles={["SUPPORT_MANAGER"]}><Campaigns /></ProtectedWorkspace>} />
    <Route path="/phan-hoi" element={<ProtectedWorkspace key="InternalReviews" roles={["SUPPORT_STAFF","SUPPORT_MANAGER"]}><InternalReviews /></ProtectedWorkspace>} />
    <Route path="/danh-gia/tai-quay/:id" element={<ProtectedWorkspace key="PosOrderReview" roles={["CUSTOMER"]}><PosOrderReview /></ProtectedWorkspace>} />
    <Route path="/ho-tro" element={<ProtectedWorkspace key="CustomerSupport" roles={["CUSTOMER","SUPPORT_STAFF","SUPPORT_MANAGER"]}><CustomerSupport /></ProtectedWorkspace>} />
    <Route path="/ban-tai-quay" element={<ProtectedWorkspace key="PointOfSale" roles={["CASHIER"]}><PointOfSale /></ProtectedWorkspace>} />
    <Route path="/giao-hang" element={<ProtectedWorkspace key="Delivery" roles={["DELIVERY_STAFF"]}><Delivery /></ProtectedWorkspace>} />
    <Route path="/gio-hang" element={<ProtectedWorkspace key="ShoppingCart" roles={["CUSTOMER"]}><ShoppingCart /></ProtectedWorkspace>} />
    <Route path="/don-hang" element={<ProtectedWorkspace key="OrderList" roles={["CUSTOMER"]}><OrderList /></ProtectedWorkspace>} />
    <Route path="/don-hang/:id" element={<ProtectedWorkspace key="OrderDetail" roles={["CUSTOMER"]}><OrderDetail /></ProtectedWorkspace>} />
    <Route path="/diem" element={<ProtectedWorkspace key="LoyaltyPage" roles={["CUSTOMER"]}><LoyaltyPage /></ProtectedWorkspace>} />
    <Route path="/uu-dai" element={<ProtectedWorkspace key="PromotionPreview" roles={["CUSTOMER","CASHIER"]}><PromotionPreview /></ProtectedWorkspace>} />
    <Route path="*" element={<Navigate to="/dang-nhap" replace />} />
  </Routes></Suspense>;
}
