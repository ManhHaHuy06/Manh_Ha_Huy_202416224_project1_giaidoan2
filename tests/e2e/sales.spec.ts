import { expect, test, type APIRequestContext } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { randomBytes, randomInt } from 'node:crypto';
import { config } from 'dotenv';

config({ quiet: true });

async function post(context: APIRequestContext, path: string, data: object) {
  const csrf = await (await context.get('/api/auth/csrf')).json();
  const response = await context.post(path, { headers: { 'x-csrf-token': csrf.proof }, data });
  expect(response.status(), path).toBeLessThan(400);
  return response.json();
}

test('F05 customer pays, cancels and sees the worker refund', async ({ page, request }) => {
  const tag = 'F05-' + randomBytes(4).toString('hex');
  const productName = 'Sản phẩm thử ' + tag;
  const phone = '034' + randomInt(1000000, 10000000);
  const password = randomBytes(20).toString('hex');
  await post(request, '/api/auth/login', { portal: 'staff', identifier: 'inventory.demo', password: process.env.DEMO_PASSWORD });
  const category = await post(request, '/api/inventory/categories', { code: tag, name: tag, active: true });
  const product = await post(request, '/api/inventory/products', {
    categoryId: category.id, sku: tag, barcode: tag, name: productName, unit: 'hộp', price: 60000, threshold: 0, active: true,
  });
  await post(request, '/api/inventory/products/' + product.id + '/movements', {
    kind: 'REPLENISH', delta: 2, reason: 'Nhập kiểm thử F05',
  });
  await post(request, '/api/members/register', { name: 'Hội viên thử nghiệm', mobile: phone, password });
  await post(request, '/api/auth/login', { portal: 'customer', identifier: phone, password });
  await post(request, '/api/members/me/addresses', {
    recipientName: 'Người nhận thử nghiệm', recipientPhone: phone, ward: 'Đống Đa', detail: '12 đường mẫu', isDefault: true,
  });

  await page.goto('/dang-nhap');
  await page.getByLabel('Số điện thoại').fill(phone);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await expect(page.getByRole('link', { name: 'Giỏ hàng', exact: true })).toBeVisible();
  await page.goto('/danh-muc/' + product.id);
  await page.getByRole('button', { name: 'Thêm vào giỏ' }).click();
  await expect(page.getByText('Đã thêm ' + productName + ' vào giỏ.')).toBeVisible();
  await page.getByRole('link', { name: 'Xem giỏ hàng' }).click();
  await page.getByRole('radio', { name: 'Trả trước mô phỏng' }).check();
  await page.getByRole('button', { name: 'Xác nhận đặt hàng' }).click();
  await expect(page.getByRole('heading', { name: 'Chi tiết đơn hàng' })).toBeVisible();
  await expect(page.getByText(/Tổng 75\.000/)).toBeVisible();
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.getByRole('button', { name: 'Mô phỏng thất bại' }).click();
  await expect(page.getByText('Thanh toán · Thất bại')).toBeVisible();
  await page.getByRole('button', { name: 'Thanh toán mô phỏng' }).click();
  await expect(page.getByText('Thanh toán · Đã thanh toán')).toBeVisible();
  const verifyRestart = process.env.F05_VERIFY_WORKER_RESTART === '1';
  if (verifyRestart) execFileSync('docker', ['compose', 'stop', 'sales-worker']);
  try {
    await page.getByRole('button', { name: 'Hủy đơn hàng' }).click();
    await page.getByRole('button', { name: 'Xác nhận', exact: true }).click();
    if (verifyRestart) await expect(page.getByText('Thanh toán · Đang hoàn tiền')).toBeVisible();
  } finally {
    if (verifyRestart) execFileSync('docker', ['compose', 'start', 'sales-worker']);
  }
  await expect(page.getByText('Thanh toán · Đã hoàn tiền')).toBeVisible();
  await page.getByRole('main').getByRole('link', { name: 'Điểm hội viên' }).click();
  await expect(page.getByText('Tổng điểm 0 · Đang giữ 0 · Khả dụng 0')).toBeVisible();
});
