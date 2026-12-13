import { expect, test, type APIRequestContext } from '@playwright/test';
import { execFileSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { config } from 'dotenv';

config({ quiet: true });

async function post(request: APIRequestContext, path: string, data: object) {
  const csrf = await (await request.get('/api/auth/csrf')).json();
  const response = await request.post(path, { headers: { 'x-csrf-token': csrf.proof }, data });
  expect(response.status(), path).toBeLessThan(400);
  return response.json();
}

test('F07 cashier issues guest invoices for cash and simulated transfer', async ({ page, request }) => {
  const tag = 'F07-' + randomBytes(4).toString('hex');
  await post(request, '/api/auth/login', { portal: 'staff', identifier: 'inventory.demo', password: process.env.DEMO_PASSWORD });
  const category = await post(request, '/api/inventory/categories', { code: tag, name: tag, active: true });
  const product = await post(request, '/api/inventory/products', {
    categoryId: category.id, sku: tag, barcode: tag, name: 'Sản phẩm ' + tag, price: 60000, threshold: 0, unit: 'hộp', active: true,
  });
  await post(request, '/api/inventory/products/' + product.id + '/movements', {
    kind: 'REPLENISH', delta: 3, reason: 'Nhập để kiểm thử POS',
  });
  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('cashier.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.getByRole('link', { name: 'Bán hàng tại quầy' }).click();
  const select = page.getByRole('combobox', { name: 'Sản phẩm POS' });
  const add = async () => {
    await page.getByLabel('Tên, SKU hoặc mã vạch').fill(tag);
    await page.getByRole('button', { name: 'Tìm sản phẩm' }).click();
    await select.fill(tag);
    await select.press('Enter');
    await page.getByRole('button', { name: 'Thêm vào giao dịch' }).click();
    await expect(page.getByText(/Tổng dự kiến 60\.000/)).toBeVisible();
  };
  await add();
  await page.getByRole('button', { name: 'Bắt đầu thanh toán' }).click();
  await page.getByLabel('Tiền mặt thực nhận').fill('60000');
  const cashResult = page.waitForResponse(response =>
    new URL(response.url()).pathname.endsWith('/cash') && response.request().method() === 'POST',
  );
  await page.getByRole('button', { name: 'Ghi nhận tiền mặt' }).click();
  const cash = await cashResult;
  expect(cash.status(), 'Kết quả ghi nhận tiền mặt').toBe(201);
  const { invoiceId } = await cash.json();
  expect(invoiceId).toEqual(expect.any(String));
  await expect(page.getByRole('heading', { name: 'Chi tiết hóa đơn' })).toBeVisible();
  await expect(page.getByText('Thanh toán · Đã thanh toán')).toBeVisible();
  const attemptUrl = cash.url().replace(/\/cash$/, '');
  const attempt = await page.request.get(attemptUrl);
  expect(attempt.ok()).toBeTruthy();
  expect(await attempt.json()).toMatchObject({ invoiceId, status: 'COMPLETED', paymentStatus: 'PAID' });

  await add();
  await page.getByLabel('Phương thức thu').click();
  await page.getByText('Chuyển khoản mô phỏng', { exact: true }).last().click();
  await page.getByRole('button', { name: 'Bắt đầu thanh toán' }).click();
  await expect(page.getByText('Thanh toán · Chờ kết quả thanh toán')).toBeVisible();
  const restart = process.env.F07_VERIFY_WORKER_RESTART === '1';
  if (restart) execFileSync('docker', ['compose', 'stop', 'sales-worker']);
  try {
    const queued = page.waitForResponse(response => response.url().endsWith('/simulate') && response.status() === 201);
    await page.getByRole('button', { name: 'Mô phỏng đã thu' }).click();
    await queued;
    if (restart) await expect(page.getByText('Thanh toán · Chờ kết quả thanh toán')).toBeVisible();
  } finally {
    if (restart) execFileSync('docker', ['compose', 'start', 'sales-worker']);
  }
  await expect(page.getByText('Thanh toán · Đã thanh toán')).toBeVisible();
  await page.getByRole('tab', { name: 'Hóa đơn', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Hóa đơn của tôi' })).toBeVisible();
  await page.getByRole('button', { name: /^Hóa đơn .*60\.000/ }).first().click();
  const invoice = page.getByRole('dialog', { name: 'Hóa đơn tại quầy' });
  await expect(invoice.getByText('Thanh toán · Đã thanh toán')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(invoice).toBeHidden();
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
