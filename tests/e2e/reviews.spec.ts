import { expect, test, type APIRequestContext } from '@playwright/test';
import { randomBytes, randomInt } from 'node:crypto';
import { config } from 'dotenv';

config({ quiet:true });

async function write(request: APIRequestContext, path: string, data: object, method: 'POST' | 'PATCH' = 'POST') {
  const { proof } = await (await request.get('/api/auth/csrf')).json();
  const response = await request.fetch(path, { method,headers:{'x-csrf-token':proof},data });
  expect(response.status(),path).toBeLessThan(400);
  return response.json();
}

test('F09 member submits a closed-ticket review and manager reads it in the support list', async ({ page, request }) => {
  const mobile='034'+randomInt(1000000,10000000);
  const password=randomBytes(20).toString('hex');
  const tag='F09-'+randomBytes(4).toString('hex');
  const text='Phản hồi '+tag;
  const member={ portal:'customer',identifier:mobile,password };
  await write(request,'/api/members/register',{name:'Hội viên đánh giá',mobile,password});
  await write(request,'/api/auth/login',member);
  const ticket=await write(request,'/api/support/tickets',{subject:tag,category:'Đánh giá',message:'Yêu cầu thử'});
  await write(request,'/api/auth/login',{portal:'staff',identifier:'support.demo',password:process.env.DEMO_PASSWORD});
  await write(request,'/api/support/availability',{available:true},'PATCH');
  const path='/api/support/tickets/'+ticket.id;
  await expect.poll(async () => (await request.get(path)).status()).toBe(200);
  await write(request,path+'/resolve',{text:'Đã giải quyết yêu cầu'});
  await write(request,'/api/auth/login',member);
  await write(request,path+'/close',{});

  await page.goto('/dang-nhap');
  await page.getByLabel('Số điện thoại').fill(mobile);
  await page.locator('input[autocomplete="current-password"]').fill(password);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await page.getByRole('link',{name:'Hỗ trợ khách hàng'}).click();
  await page.getByRole('button',{name:'Xem yêu cầu '+tag}).click();
  await page.getByRole('radio',{name:'5 sao'}).check();
  await page.getByLabel('Nhận xét (tùy chọn)').fill(text);
  await page.getByRole('button',{name:'Gửi đánh giá'}).click();
  await expect(page.getByText(text,{exact:true})).toBeVisible();
  await expect(page.getByRole('button',{name:'Gửi đánh giá'})).toHaveCount(0);

  await page.goto('/noi-bo/dang-nhap');
  await page.getByLabel('Tên đăng nhập').fill('manager.demo');
  await page.locator('input[autocomplete="current-password"]').fill(process.env.DEMO_PASSWORD!);
  await page.getByRole('button',{name:'Đăng nhập'}).click();
  await page.getByRole('link',{name:'Hỗ trợ khách hàng'}).click();
  await page.getByRole('link',{name:'Tra cứu phản hồi'}).click();
  await page.getByRole('radio',{name:'Đánh giá hỗ trợ'}).check();
  await expect(page.getByText(text,{exact:true})).toBeVisible();
  for (const width of [360,768,1280]) {
    await page.setViewportSize({width,height:780});
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});
