import { expect, test } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { config } from 'dotenv';
config({ quiet: true });

test('F03 warehouse workflows and public search use real data', async ({ page }) => {
  const prefix = 'F03-' + randomBytes(4).toString('hex');
  const itemName = 'Cam mẫu ' + prefix;
  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('inventory.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button', { name:'Đăng nhập' }).click();
  await page.getByRole('link', { name:'Kho hàng' }).click();
  await page.getByRole('tab', { name:'Danh mục', exact:true }).click();
  await page.getByRole('button', { name:'Thêm danh mục' }).click();
  await page.getByLabel('Mã danh mục').fill(prefix);
  await page.getByLabel('Tên danh mục').fill('Trái cây ' + prefix);
  await page.getByRole('button', { name:'Lưu danh mục' }).click();
  await expect(page.getByText('Đã lưu thay đổi.')).toBeVisible();

  await page.getByRole('tab', { name:'Sản phẩm và tồn kho' }).click();
  await page.getByRole('button', { name:'Thêm sản phẩm' }).click();
  const category = page.getByRole('combobox', { name:'Danh mục sản phẩm' });
  await category.fill(prefix);
  await category.press('Enter');
  await page.getByLabel('SKU', { exact:true }).fill(prefix);
  await page.getByLabel('Mã vạch', { exact:true }).fill('B-'+prefix);
  await page.getByLabel('Tên sản phẩm').fill(itemName);
  await page.getByLabel('Đơn vị', { exact:true }).fill('quả');
  await page.getByLabel('Giá VNĐ').fill('12000');
  await page.getByLabel('Ngưỡng cảnh báo').fill('2');
  const saveProduct = page.getByRole('button', { name:'Lưu sản phẩm' });
  await saveProduct.click();
  await expect(saveProduct).toHaveCount(0);
  const product = page.getByRole('row').filter({ hasText:itemName });
  const next = page.getByRole('button', { name:'Trang Kế', exact:true });
  while (!(await product.isVisible()) && await next.isVisible() && await next.isEnabled()) {
    await next.click();
  }
  await expect(product.getByText('Tồn thấp')).toBeVisible();

  await product.getByRole('button', { name:'Biến động' }).click();
  await page.getByLabel('Số lượng thay đổi').fill('2');
  await page.getByLabel('Lý do', { exact:true }).fill('Nhập kiểm thử');
  await page.getByRole('button', { name:'Lưu biến động' }).click();
  await expect(page.getByText('Đã lưu thay đổi.')).toBeVisible();
  await expect(product.getByText('Tồn thấp')).toBeVisible();
  await product.getByRole('button', { name:'Lịch sử' }).click();
  await expect(page.getByText('Nhập kiểm thử')).toBeVisible();

  await page.goto('/danh-muc');
  await page.getByRole('search').getByRole('textbox', { name: 'Tìm trong danh mục' }).fill(prefix);
  await page.getByRole('search').getByRole('button', { name: 'Tìm', exact: true }).click();
  await expect(page).toHaveURL(/\?q=/);
  await expect(page.getByRole('link', { name: itemName })).toBeVisible();
  await page.getByLabel('Tìm sản phẩm').fill(prefix);
  await page.getByRole('button', { name:'Tìm kiếm' }).click();
  await page.getByRole('link', { name:itemName }).click();
  await expect(page.getByRole('heading', { name:'Chi tiết sản phẩm' })).toBeVisible();
  await expect(page.getByText(/Khả dụng: 2/)).toBeVisible();
  await page.setViewportSize({ width:360,height:800 });
  await expect(page.getByRole('heading', { name:'Chi tiết sản phẩm' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.goto('/ton-kho');
  await page.getByRole('tab', { name:'Danh mục', exact:true }).click();
  await expect(page.getByRole('button', { name:'Thêm danh mục' })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
