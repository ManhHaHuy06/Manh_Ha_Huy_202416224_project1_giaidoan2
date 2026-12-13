import { expect, test } from '@playwright/test';
import { randomBytes } from 'node:crypto';
import { config } from 'dotenv';
config({quiet:true});

test('F04 manager publishes a campaign and a member sees the real calculated discount',async ({page,request}) => {
  const tag = 'F04-' + randomBytes(4).toString('hex');
  const productName = 'Sản phẩm thử ' + tag;
  const promoName = 'Ưu đãi thử ' + tag;
  async function post(path:string,data:object) {
    const csrf = await (await request.get('/api/auth/csrf')).json();
    const saved = await request.post(path,{headers:{'x-csrf-token':csrf.proof},data});
    expect(saved.ok()).toBeTruthy();
    return saved.json();
  }
  await post('/api/auth/login',{portal:'staff',identifier:'inventory.demo',password:process.env.DEMO_PASSWORD});
  const category = await post('/api/inventory/categories',{code:tag,name:tag,active:true});
  await post('/api/inventory/products',{categoryId:category.id,sku:tag,barcode:tag,name:productName,
    unit:'hộp',price:10001,threshold:0,active:true});

  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('manager.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await page.getByRole('link',{name:'Quản lý khuyến mãi'}).click();
  await page.getByRole('button',{name:'Thêm chương trình'}).click();
  await page.getByLabel('Tên chương trình').fill(promoName);
  await page.getByLabel('Mức giảm cố định (VNĐ)').fill('2000');
  const dates = await page.evaluate(() => [-12,12].map(hours => {
    const date = new Date(Date.now()+hours*3600000);
    return new Date(date.valueOf()-date.getTimezoneOffset()*60000).toISOString().slice(0,16);
  }));
  await page.getByLabel('Bắt đầu').fill(dates[0]);
  await page.getByLabel('Kết thúc').fill(dates[1]);
  await page.getByRole('button',{name:'Lưu chương trình'}).click();
  await expect(page.getByText('Đã lưu chương trình.')).toBeVisible();
  await expect(page.getByRole('dialog', { name: 'Chương trình mới' })).toBeHidden();
  await page.getByLabel('Lọc chương trình').fill(promoName);
  const card = page.getByRole('row').filter({hasText:promoName});
  await card.getByRole('button',{name:'Kích hoạt',exact:true}).click();
  await expect(card.getByText('Đã kích hoạt')).toBeVisible();

  await page.goto('/dang-nhap');
  await page.getByLabel('Số điện thoại').fill('0300000001');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await page.getByRole('link',{name:'Kiểm tra ưu đãi'}).click();
  const select = page.getByRole('combobox',{name:'Sản phẩm 1'});
  await select.fill(tag);
  await page.getByText(tag+' · '+productName,{exact:true}).last().click();
  await page.getByRole('button',{name:'Xem ưu đãi'}).click();
  await expect(page.getByText(/Tiền hàng: 10\.001/)).toBeVisible();
  await page.getByRole('radio',{name:new RegExp(promoName)}).check();
  await expect(page.getByRole('radio',{name:new RegExp(promoName)})).toBeChecked();
  await page.getByLabel('Số lượng 1').fill('2');
  await expect(page.getByText('Ưu đãi dự kiến')).toHaveCount(0);
  await page.getByRole('button',{name:'Xem ưu đãi'}).click();
  await expect(page.getByRole('radio',{name:new RegExp(promoName)})).not.toBeChecked();
});
