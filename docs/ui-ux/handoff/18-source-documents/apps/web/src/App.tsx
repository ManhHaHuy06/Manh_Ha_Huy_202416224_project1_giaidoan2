import { Alert, Button, Form, Input, Spin, Tag } from 'antd';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { Account, auth, isUnauthenticated, messageFor, Portal } from './api';

import { useSessionActivity } from './useSessionActivity';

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
      <p>Supermarket CRM</p>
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

  return <main className="workspace">
    <header className="workspace-header"><span className="brand-mark" aria-hidden="true">SC</span> Supermarket CRM</header>
    <section className="workspace-content" aria-labelledby="landing-title">
      <h1 id="landing-title">{destinations[role] ?? 'Khu vực tài khoản'}</h1>
      {error && <Alert type="error" showIcon title={error} />}
      {!account && !error && <Spin aria-label="Đang tải tài khoản" />}
      {!account && error && <Link to={login}>Về trang đăng nhập</Link>}
      {account && <>
        <div className="identity"><strong>{account.name}</strong><Tag color="green">{destinations[account.role]}</Tag></div>
        <div className="actions">
          {account.role === 'SUPPORT_MANAGER' && <Link to="/bao-cao">Báo cáo hoạt động</Link>}
          {account.role === 'SUPPORT_MANAGER' && <Link to="/khuyen-mai">Quản lý khuyến mãi</Link>}
          {['CUSTOMER','CASHIER'].includes(account.role) && <Link to="/uu-dai">Kiểm tra ưu đãi</Link>}
          {account.role === 'CUSTOMER' && <Link to="/hoi-vien">Hồ sơ và địa chỉ</Link>}
          {['SUPPORT_MANAGER','SUPPORT_STAFF','CASHIER'].includes(account.role) && <Link to="/tra-cuu-hoi-vien">Tra cứu hội viên</Link>}
          {account.role === 'SUPPORT_MANAGER' && <Link to="/nhan-vien">Danh sách nhân viên</Link>}
          {['CUSTOMER', 'SUPPORT_STAFF', 'SUPPORT_MANAGER'].includes(account.role) && <Link to="/ho-tro">Hỗ trợ khách hàng</Link>}
          {account.role === 'CASHIER' && <Link to="/ban-tai-quay">Bán hàng tại quầy</Link>}
          {account.role === 'DELIVERY_STAFF' && <Link to="/giao-hang">Đơn giao hàng</Link>}
          {account.role === 'INVENTORY_STAFF' && <Link to="/ton-kho">Danh mục và tồn kho</Link>}
          {['CUSTOMER', 'CASHIER'].includes(account.role) && <Link to="/danh-muc">Xem danh mục</Link>}
          {account.role === 'CUSTOMER' && <>
            <Link to="/gio-hang">Giỏ hàng</Link><Link to="/don-hang">Đơn hàng</Link><Link to="/diem">Điểm hội viên</Link>
          </>}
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
}

export function App() {
  return <Suspense fallback={<Spin aria-label="Đang tải" />}><Routes>
    <Route path="/dang-nhap" element={<Login key="customer" portal="customer" />} />
    <Route path="/noi-bo/dang-nhap" element={<Login key="staff" portal="staff" />} />
    <Route path="/khu-vuc/:role" element={<Landing />} />
    <Route path="/bao-cao" element={<OperationalReports />} />
    <Route path="/ton-kho" element={<Inventory />} />
    <Route path="/danh-muc" element={<Catalog />} />
    <Route path="/danh-muc/:id" element={<Catalog />} />
    <Route path="/dang-ky" element={<RegisterMember />} />
    <Route path="/hoi-vien" element={<Membership />} />
    <Route path="/tra-cuu-hoi-vien" element={<Directory />} />
    <Route path="/nhan-vien" element={<Directory staff />} />
    <Route path="/khuyen-mai" element={<Campaigns />} />
    <Route path="/phan-hoi" element={<InternalReviews />} />
    <Route path="/danh-gia/tai-quay/:id" element={<PosOrderReview />} />
    <Route path="/ho-tro" element={<CustomerSupport />} />
    <Route path="/ban-tai-quay" element={<PointOfSale />} />
    <Route path="/giao-hang" element={<Delivery />} />
    <Route path="/gio-hang" element={<ShoppingCart />} />
    <Route path="/don-hang" element={<OrderList />} />
    <Route path="/don-hang/:id" element={<OrderDetail />} />
    <Route path="/diem" element={<LoyaltyPage />} />
    <Route path="/uu-dai" element={<PromotionPreview />} />
    <Route path="*" element={<Navigate to="/dang-nhap" replace />} />
  </Routes></Suspense>;
}
