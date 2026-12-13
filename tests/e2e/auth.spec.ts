import { expect, test } from '@playwright/test';
import { config } from 'dotenv';
import { randomBytes } from 'node:crypto';
config({ quiet: true });
const password = process.env.DEMO_PASSWORD;
if (!password) throw new Error('Set DEMO_PASSWORD in the environment before running the demo E2E tests');

const cases = [
  ['CUSTOMER', '0300000001', '/danh-muc', 'Danh mục mua sắm'],
  ['SUPPORT_STAFF', 'support.demo', '/ho-tro', 'Hộp thư hỗ trợ'],
  ['SUPPORT_MANAGER', 'manager.demo', '/bao-cao', 'Báo cáo hoạt động'],
  ['DELIVERY_STAFF', 'delivery.demo', '/giao-hang', 'Giao hàng'],
  ['CASHIER', 'cashier.demo', '/ban-tai-quay', 'Bán hàng tại quầy'],
  ['INVENTORY_STAFF', 'inventory.demo', '/ton-kho', 'Danh mục và tồn kho'],
];

for (const [role, identifier, workspace, heading] of cases) {
  test(`F01 six role portals: ${role}`, async ({ page }) => {
    const customer = role === 'CUSTOMER';
    await page.goto(customer ? '/dang-nhap' : '/noi-bo/dang-nhap');
    await page.getByLabel(customer ? 'Số điện thoại' : 'Tên đăng nhập').fill(identifier);
    await page.locator('input[autocomplete="current-password"]').fill(password);
    await page.getByRole('button', { name: 'Đăng nhập' }).click();
    await expect(page).toHaveURL(new RegExp(workspace + '$'));
    await expect(page.getByRole('heading', { name: heading, exact: true })).toBeVisible();
    await page.goto('/khu-vuc/' + role);
    await expect(page).toHaveURL(new RegExp(workspace + '$'));
    await page.getByRole('banner').getByRole('button', { name: /demo/i }).click();
    await page.getByRole('menuitem', { name: 'Đăng xuất' }).click();
    await expect(page.getByRole('heading', { name: customer ? 'Đăng nhập hội viên' : 'Đăng nhập nội bộ' })).toBeVisible();
  });
}

for (const width of [360, 768, 1280]) {
  test(`NFR-06 keyboard and fit at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/dang-nhap');
    const phone = page.getByLabel('Số điện thoại');
    const secret = page.locator('input[autocomplete="current-password"]');
    await phone.focus();
    await expect(phone).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(secret).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test('UX-AUTH-01 confines cashier navigation and opens account actions within POS', async ({ page }) => {
  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('cashier.demo');
  await page.getByLabel('Mật khẩu', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page).toHaveURL(/\/ban-tai-quay$/);
  await expect(page.getByRole('heading', { name: 'Bán hàng tại quầy' })).toBeVisible();
  await page.getByRole('button', { name: 'Thu ngân demo' }).click();
  await page.getByRole('menuitem', { name: 'Đổi mật khẩu' }).click();
  await expect(page.getByRole('dialog', { name: 'Đổi mật khẩu' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Đổi mật khẩu' })).toHaveCount(0);
  await page.goto('/bao-cao');
  await expect(page.getByRole('heading', { name: 'Không có quyền truy cập' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Xem báo cáo' })).toHaveCount(0);
});

test('E2E-34 excludes OTP and recovery and requires the current password', async ({ page, request }) => {
  const fresh = randomBytes(24).toString('hex');
  await page.goto('/dang-nhap');
  await expect(page.getByText(/quên mật khẩu|OTP/i)).toHaveCount(0);
  await page.getByLabel('Số điện thoại').fill('0300000001');
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('heading', { name: 'Danh mục mua sắm' })).toBeVisible();
  await page.getByRole('banner').getByRole('button', { name: /demo/i }).click();
  await page.getByRole('menuitem', { name: 'Đổi mật khẩu' }).click();
  await page.getByLabel('Mật khẩu hiện tại').fill(fresh);
  await page.getByLabel('Mật khẩu mới').fill(fresh);
  await page.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  await expect(page.getByRole('alert')).toContainText('không hợp lệ');
  await page.getByLabel('Mật khẩu hiện tại').fill(password);
  await page.getByRole('button', { name: 'Lưu mật khẩu' }).click();
  try {
    await expect(page.getByRole('heading', { name: 'Đăng nhập hội viên' })).toBeVisible();
  } finally {
    const csrf = (await (await request.get('/api/auth/csrf')).json()).proof;
    const signin = await request.post('/api/auth/login', {
      headers: { 'x-csrf-token': csrf },
      data: { portal: 'customer', identifier: '0300000001', password: fresh },
    });
    expect(signin.ok()).toBeTruthy();
    const nextProof = (await (await request.get('/api/auth/csrf')).json()).proof;
    const reset = await request.post('/api/auth/password', {
      headers: { 'x-csrf-token': nextProof },
      data: { currentPassword: fresh, newPassword: password },
    });
    expect(reset.status()).toBe(204);
  }
});
