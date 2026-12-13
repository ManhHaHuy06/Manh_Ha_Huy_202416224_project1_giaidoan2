import { expect, test } from '@playwright/test';
import { randomBytes, randomInt } from 'node:crypto';
import { config } from 'dotenv';

config({ quiet: true });

test('F08 member creates a request, assigned staff resolves it and the member closes it', async ({ page, request, browser, baseURL }) => {
  const tag = 'F08-' + randomBytes(4).toString('hex');
  const mobile = '034' + randomInt(1000000, 10000000);
  const password = randomBytes(20).toString('hex');
  const { proof } = await (await request.get('/api/auth/csrf')).json();
  const registered = await request.post('/api/members/register', {
    headers: { 'x-csrf-token': proof }, data: { mobile, password, name:'Hội viên hỗ trợ thử' },
  });
  expect(registered.status()).toBe(201);
  const staff = await browser.newPage({ baseURL });
  try {
    await staff.goto('/noi-bo/dang-nhap');
    await staff.getByLabel('Tên đăng nhập').fill('support.demo');
    await staff.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
    await staff.getByRole('button',{ name:'Đăng nhập' }).click();
    await staff.getByRole('link',{ name:'Hộp thư hỗ trợ' }).click();
    const readiness = staff.getByRole('switch',{ name:'Sẵn sàng nhận việc' });
    if (!(await readiness.isChecked())) await readiness.click();
    await expect(readiness).toBeChecked();

    await page.goto('/dang-nhap');
    await page.getByLabel('Số điện thoại').fill(mobile);
    await page.locator('input[autocomplete="current-password"]').fill(password);
    await page.getByRole('button',{ name:'Đăng nhập' }).click();
    await expect(page).toHaveURL(/\/danh-muc$/);
    await page.goto('/ho-tro');
    await page.getByRole('button', { name: 'Tạo yêu cầu' }).click();
    await page.getByLabel('Chủ đề').fill(tag);
    await page.getByLabel('Nhóm yêu cầu').fill('Thông tin đơn');
    await page.getByLabel('Nội dung yêu cầu').fill('Nhờ kiểm tra thông tin.');
    await page.getByRole('button',{ name:'Gửi yêu cầu' }).click();
    await staff.getByRole('button',{ name:tag, exact:true }).click();
    await expect(staff.getByText('Nhờ kiểm tra thông tin.')).toBeVisible();
    await staff.getByLabel('Tin nhắn').fill('Đã tiếp nhận yêu cầu.');
    await staff.getByRole('button',{ name:'Gửi tin nhắn' }).click();
    await expect(page.getByText('Đã tiếp nhận yêu cầu.')).toBeVisible();
    await staff.getByRole('button',{ name:'Ghi kết quả giải quyết' }).click();
    const resolution = staff.getByRole('dialog', { name: 'Ghi kết quả giải quyết' });
    await resolution.getByRole('textbox', { name: /Kết quả giải quyết/ }).fill('Đã kiểm tra xong.');
    const [resolved] = await Promise.all([
      staff.waitForResponse(response => response.request().method() === 'POST'
        && /\/api\/support\/tickets\/[^/]+\/resolve$/.test(new URL(response.url()).pathname)),
      resolution.getByRole('button',{ name:'Lưu kết quả' }).click(),
    ]);
    expect(resolved.ok(), 'API lưu kết quả giải quyết').toBe(true);
    await expect(page.getByText('Trạng thái · Đã giải quyết')).toBeVisible({ timeout: 15000 });
    await page.getByRole('button',{ name:'Xác nhận đóng' }).click();
    await page.getByRole('button',{ name:'Xác nhận', exact:true }).click();
    await expect(page.getByText('Trạng thái · Đã đóng')).toBeVisible();
    await expect(staff.getByText('Trạng thái · Đã đóng')).toBeVisible();
    for (const width of [360,768,1280]) {
      await page.setViewportSize({ width,height:780 });
      await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    }
  } finally {
    await staff.close();
  }
});
