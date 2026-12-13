import { Alert, Button, Form, Input, Spin } from 'antd';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router';
import { auth, isUnauthenticated, messageFor, Portal } from './api';

import { ProtectedWorkspace, StorefrontShell, workspaceHome } from './WorkspaceShell';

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
  const [failure, setFailure] = useState<{ role: string; message: string }>();
  const login = loginPath(portalFor(role));

  useEffect(() => {
    let active = true;
    void auth.landing(role).then(account => {
      if (!active) return;
      if (account.role !== role || !Object.hasOwn(workspaceHome, account.role)) {
        setFailure({ role, message: 'Tài khoản hiện tại không được phép mở trang này.' });
        return;
      }
      navigate(workspaceHome[account.role], { replace: true });
    }).catch(cause => {
      if (!active) return;
      if (isUnauthenticated(cause)) navigate(login, { replace: true });
      else setFailure({ role, message: messageFor(cause) });
    });
    return () => { active = false; };
  }, [role, login, navigate]);

  return <main className="access-state">
    {failure?.role === role ? <>
      <h1>Không thể mở khu vực làm việc</h1>
      <Alert type="error" title={failure.message} showIcon />
      <Link to={login}>Về trang đăng nhập</Link>
    </> : <Spin aria-label="Đang tải tài khoản" />}
  </main>;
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
