import { expect, test } from '@playwright/test';
import { randomBytes, randomInt } from 'node:crypto';
import { config } from 'dotenv';

config({ quiet: true });

test('F02 registers a member, edits own profile and saves an address', async ({ page }) => {
  const phone = '034' + randomInt(1000000, 10000000);
  const password = randomBytes(20).toString('hex');
  await page.goto('/dang-nhap');
  await page.getByRole('link', { name:'Đăng ký hội viên' }).click();
  await page.getByLabel('Họ và tên').fill('Hội viên thử nghiệm');
  await page.getByLabel('Số điện thoại').fill(phone);
  await page.locator('input[autocomplete="new-password"]').fill(password);
  await page.getByRole('button', { name:'Tạo tài khoản' }).click();
  await expect(page).toHaveURL(/\/dang-nhap$/);
  await page.getByLabel('Số điện thoại').fill(phone);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole('button', { name:'Đăng nhập' }).click();
  await page.getByRole('link', { name:'Hồ sơ và địa chỉ' }).click();
  await expect(page.getByText(/Điểm khả dụng: 0/)).toBeVisible();
  await page.getByLabel('Email').fill('member@example.test');
  await page.getByRole('button', { name:'Lưu hồ sơ' }).click();
  await expect(page.getByText('Đã lưu hồ sơ.')).toBeVisible();
  await page.getByRole('button', { name:'Thêm địa chỉ' }).click();
  await page.getByLabel('Người nhận', { exact:true }).fill('Người nhận thử nghiệm');
  await page.getByLabel('Điện thoại người nhận').fill(phone);
  await page.getByLabel('Phường', { exact:true }).click();
  await page.getByText('Đống Đa',{exact:true}).last().click();
  await page.getByLabel('Địa chỉ chi tiết').fill('12 đường mẫu');
  await page.getByRole('button', { name:'Lưu địa chỉ' }).click();
  await expect(page.getByText('Đã lưu địa chỉ.')).toBeVisible();
  await expect(page.getByText(/12 đường mẫu, Đống Đa/)).toBeVisible();
});

test('F02 manager creates and locks an inventory staff account', async ({ page }) => {
  const suffix = randomBytes(4).toString('hex');
  const name = 'Nhân viên kiểm thử ' + suffix;
  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('manager.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button', { name:'Đăng nhập' }).click();
  await page.getByRole('link', { name:'Danh sách nhân viên' }).click();
  await page.getByRole('button', { name:'Thêm nhân viên' }).click();
  await page.getByLabel('Họ và tên').fill(name);
  await page.getByLabel('Tên đăng nhập nội bộ').fill('staff.' + suffix);
  await page.getByLabel('Vai trò', { exact:true }).click();
  await page.getByText('Hàng hóa',{exact:true}).last().click();
  await page.getByLabel('Mật khẩu ban đầu').fill(randomBytes(20).toString('hex'));
  await page.getByRole('button', { name:'Lưu nhân viên' }).click();
  await expect(page.getByText('Đã lưu nhân viên.')).toBeVisible();
  await page.getByLabel('Lọc nhân viên').fill(name);
  const card = page.getByRole('row').filter({hasText:name});
  await card.getByRole('button', { name:'Khóa tài khoản',exact:true }).click();
  await page.getByLabel('Lý do').fill('Nghiệm thu khóa thông thường');
  await page.getByRole('button', { name:'Xác nhận trạng thái' }).click();
  await expect(card.getByText('Đã khóa',{exact:true})).toBeVisible();
});
