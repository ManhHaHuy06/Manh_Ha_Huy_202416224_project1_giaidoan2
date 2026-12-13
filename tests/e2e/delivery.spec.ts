import { expect, test, type APIRequestContext } from '@playwright/test';
import { randomBytes, randomInt } from 'node:crypto';
import { config } from 'dotenv';

config({ quiet: true });

async function write(context: APIRequestContext, path: string, data: object, method: 'POST' | 'PUT' = 'POST') {
  const csrf = await (await context.get('/api/auth/csrf')).json();
  const response = await context.fetch(path, { method, headers: { 'x-csrf-token': csrf.proof }, data });
  expect(response.status(), path).toBeLessThan(400);
  return response.json();
}

test('F06 confirms COD and keeps delivery assigned until failed stock is returned', async ({ page, request }) => {
  const tag = 'F06-' + randomBytes(4).toString('hex');
  const phone = '034' + randomInt(1000000, 10000000);
  const password = randomBytes(20).toString('hex');
  await write(request, '/api/auth/login', { portal: 'staff', identifier: 'inventory.demo', password: process.env.DEMO_PASSWORD });
  const category = await write(request, '/api/inventory/categories', { code: tag, name: tag, active: true });
  const product = await write(request, '/api/inventory/products', {
    categoryId: category.id, sku: tag, barcode: tag, name: tag, unit: 'hộp', price: 60000, threshold: 0, active: true,
  });
  await write(request, '/api/inventory/products/' + product.id + '/movements', {
    kind: 'REPLENISH', delta: 2, reason: 'Nhập kiểm thử F06',
  });
  await write(request, '/api/members/register', { name: 'Khách giao thử', mobile: phone, password });
  await write(request, '/api/auth/login', { portal: 'customer', identifier: phone, password });
  const address = await write(request, '/api/members/me/addresses', {
    recipientName: 'Người nhận F06', recipientPhone: phone, ward: 'Đống Đa', detail: '12 đường mẫu', isDefault: true,
  });
  const makeOrder = async () => {
    await write(request, '/api/sales/cart/items/' + product.id, { quantity: 1 }, 'PUT');
    return write(request, '/api/sales/orders', { addressId: address.id, method: 'COD' });
  };
  const completed = await makeOrder();
  const failed = await makeOrder();

  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('delivery.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button', { name: 'Đăng nhập' }).click();
  await page.getByRole('link', { name: 'Công việc giao hàng' }).click();
  await expect(page.getByRole('heading', { name: 'Giao hàng', exact: true })).toBeVisible();
  await expect(page.getByText('Người nhận F06', { exact: false })).toHaveCount(0);
  const card = (id: string) => page.locator('.ant-card:visible').filter({ hasText: 'Đơn ' + id.slice(0, 8) });
  const row = (id: string) => page.getByRole('row').filter({ hasText: 'Đơn ' + id.slice(0, 8) });
  const begin = async (id: string) => {
    await page.getByRole('tab', { name: /^Chờ nhận/ }).click();
    await page.getByLabel('Lọc theo mã đơn').fill(id.slice(0, 8));
    await row(id).getByRole('button', { name: 'Nhận đơn' }).click();
    await expect(card(id).getByText(/Người nhận F06/)).toBeVisible();
    await card(id).getByRole('button', { name: 'Bắt đầu giao' }).click();
    await expect(card(id).getByText('Đang giao · Lần 1')).toBeVisible();
  };
  await begin(completed.id);
  await card(completed.id).getByRole('button', { name: 'Xác nhận giao thành công' }).click();
  const confirmation = page.getByRole('dialog', { name: /Xác nhận giao thành công/ });
  await confirmation.getByLabel('Số tiền COD đã thu').fill(String(completed.total - 1));
  await confirmation.getByRole('button', { name: 'Lưu kết quả giao' }).click();
  await expect(confirmation.getByText('Số tiền COD chưa đủ hoặc không khớp.')).toBeVisible();
  await expect(card(completed.id).getByText('Đang giao · Lần 1')).toBeVisible();
  await confirmation.getByLabel('Số tiền COD đã thu').fill(String(completed.total));
  await confirmation.getByRole('button', { name: 'Lưu kết quả giao' }).click();
  await expect(row(completed.id).getByText(/Giao thành công/)).toBeVisible();

  await begin(failed.id);
  await card(failed.id).getByRole('button', { name: 'Báo giao thất bại' }).click();
  const failure = page.getByRole('dialog', { name: /Báo giao thất bại/ });
  await failure.getByLabel('Lý do giao thất bại').fill('Khách vắng mặt');
  await failure.getByRole('button', { name: 'Lưu kết quả giao' }).click();
  await expect(failure.getByText('Hàng phải về kho trước khi xác nhận.')).toBeVisible();
  await failure.getByRole('checkbox', { name: 'Hàng đã về kho' }).check();
  await failure.getByRole('button', { name: 'Lưu kết quả giao' }).click();
  await expect(row(failed.id).getByText(/Hàng đã về kho/)).toBeVisible();
  await page.getByRole('tab', { name: /^Chờ nhận/ }).click();
  await expect(row(failed.id).getByRole('button', { name: 'Nhận đơn' })).toBeVisible();

  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height: 780 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
