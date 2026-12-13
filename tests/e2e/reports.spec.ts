import { expect, test } from '@playwright/test';
import { config } from 'dotenv';

config({ quiet:true });

test('F10 E2E-16 displays empty-period figures, filters and current indicators', async ({ page }) => {
  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('manager.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button', { name:'Đăng nhập' }).click();
  await page.getByRole('link', { name:'Báo cáo hoạt động' }).click();
  await page.getByLabel('Từ ngày').fill('2000-01-01');
  await page.getByLabel('Đến hết ngày').fill('2000-01-02');
  await page.getByLabel('Kênh bán hàng').selectOption('POS');
  const response = page.waitForResponse(result => result.url().includes('/api/reports/operations'));
  await page.getByRole('button', { name:'Xem báo cáo' }).click();
  const result = await response;
  expect(result.ok()).toBeTruthy();
  const filters = new URL(result.url()).searchParams;
  expect(Object.fromEntries(filters)).toEqual({ start:'2000-01-01',end:'2000-01-03',channel:'POS' });
  await expect(page.locator('[data-metric="M07"]')).toContainText('0');
  await expect(page.locator('[data-metric="M08"]')).toContainText('N/A');
  await expect(page.locator('[data-metric="M24"]')).toHaveCount(2);
  await expect(page.locator('[data-metric="M25"]')).toContainText('tại thời điểm xem');
  for (const width of [360, 768, 1280]) {
    await page.setViewportSize({ width, height:900 });
    await expect(page.getByRole('heading', { name:'Báo cáo hoạt động' })).toBeVisible();
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
  await page.getByRole('link', { name:'Về trang quản lý' }).click();
  await expect(page.getByRole('link', { name:'Báo cáo hoạt động' })).toBeVisible();
});
