import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const {
  BROWSER_PATH,
  E2E_EMAIL,
  E2E_PASSWORD,
  E2E_BASE_URL = 'http://localhost:5173',
} = process.env;
assert.ok(
  E2E_EMAIL && E2E_PASSWORD,
  'Supply credentials for a disposable Super Admin account',
);
const browser = await chromium.launch({
  executablePath: BROWSER_PATH || '/usr/bin/chromium',
});
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const views = [];
  page.on('request', (request) => {
    if (new URL(request.url()).pathname === '/api/public/visits')
      views.push(request.postDataJSON());
  });
  const firstView = page.waitForResponse(
    (response) => new URL(response.url()).pathname === '/api/public/visits',
  );
  await page.goto(E2E_BASE_URL + '/?campaign=sample#intro');
  assert.equal((await firstView).status(), 204);
  assert.deepEqual(views[0].events, [{ path: '/' }]);
  assert.equal(await page.locator('.consent').count(), 0);
  assert.equal(
    await page.locator('.hero-slide.active a.outline').getAttribute('href'),
    '/quote',
  );
  await page.locator('.hero-slide.active h1').waitFor();
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl');
  await page
    .getByRole('heading', {
      name: 'خشک‌کردن کنترل‌شده، سنگ آماده‌تر برای فروش',
    })
    .waitFor();
  await page.getByRole('button', { name: 'جستجوی محصولات' }).click();
  await page.locator('.finder input').fill('تهویه');
  await page.locator('.finder strong').first().waitFor();
  await page.keyboard.press('Escape');
  await page.getByText('EN', { exact: true }).click();
  await page.locator('html[lang="en-US"]').waitFor();
  const englishRadio = page.getByRole('radio', { name: 'EN', exact: true });
  await englishRadio.waitFor({ state: 'attached' });
  assert.equal(await englishRadio.isChecked(), true);
  await page
    .getByRole('heading', { name: /Industrial drying and heating/ })
    .waitFor();
  assert.equal(await page.locator('html').getAttribute('dir'), 'ltr');
  await page
    .getByRole('heading', {
      name: 'Controlled drying helps prepare stone for sale',
    })
    .waitFor();
  const image = page.locator('.hero-slide.active img');
  await image.evaluate((element) => element.decode());
  assert.ok(await image.evaluate((element) => element.naturalWidth > 0));
  assert.equal(await page.getByText('Analytics preferences').count(), 0);
  assert.deepEqual(
    views.map((view) => view.events[0].path),
    ['/', '/en/'],
  );
  assert.equal(views[0].visitor, views[1].visitor);
  await page.getByRole('link', { name: 'Explore products' }).click();
  await page.getByRole('link', { name: 'Indirect stone dryer' }).click();
  await page.getByRole('heading', { name: 'Indirect stone dryer' }).waitFor();
  await page
    .getByRole('heading', { name: 'Offer buyers more consistent batches' })
    .waitFor();
  const downloadLink = page.getByRole('link', {
    name: 'Download catalog (PDF)',
    exact: true,
  });
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    downloadLink.click(),
  ]);
  assert.equal(await download.failure(), null);
  assert.match(download.suggestedFilename(), /\.pdf$/);
  await page.getByRole('link', { name: 'Get help choosing a dryer' }).click();
  assert.equal(
    new URL(page.url()).searchParams.get('product'),
    'indirect-stone-dryer',
  );
  await page.locator('.choose-product img').waitFor();
  assert.equal(
    await page.locator('.choose-product select').inputValue(),
    'indirect-stone-dryer',
  );
  await page.getByLabel('Name').fill('Browser test');
  await page.getByLabel('Phone number').fill('09192414110');
  await page
    .getByLabel('Delivery or installation address')
    .fill('Isfahan, Iran');
  await page.getByRole('radio', { name: 'WhatsApp' }).check();
  await page
    .getByLabel('What products or services do you need?')
    .fill('Quotation form validation from a disposable browser test.');
  await page.getByRole('button', { name: 'Request a quotation' }).click();
  await page.getByText(/Request received/).waitFor();
  await page.goto(E2E_BASE_URL + '/super-admin');
  await page.getByLabel('ایمیل').fill(E2E_EMAIL);
  await page.getByLabel('رمز عبور').fill(E2E_PASSWORD);
  await page.getByRole('button', { name: 'ورود', exact: true }).click();
  await page.getByRole('heading', { name: 'نمای کلی سامانه' }).waitFor();
  await page.getByRole('button', { name: 'منو', exact: true }).click();
  await page.getByRole('link', { name: 'سلامت سامانه', exact: true }).click();
  await page.getByText('available', { exact: true }).waitFor();
  await page.goto(E2E_BASE_URL + '/admin/inquiries');
  const request = page
    .getByRole('article')
    .filter({
      hasText: 'Quotation form validation from a disposable browser test.',
    })
    .first();
  await request.getByText('09192414110', { exact: true }).waitFor();
  await request.getByText('Isfahan, Iran', { exact: true }).waitFor();
  await request.getByText('واتس‌اپ', { exact: true }).waitFor();
  await page.goto(E2E_BASE_URL + '/admin/content/PAGE');
  await page.getByRole('heading', { name: 'صفحات' }).waitFor();
  await page.getByRole('button', { name: 'افزودن مورد جدید' }).click();
  await page.getByRole('button', { name: 'تصاویر', exact: true }).click();
  const add = page.getByRole('button', { name: 'افزودن عکس' });
  for (const name of ['جوشکاری', 'کارگاه 1']) {
    await add.click();
    await page.getByRole('button', { name, exact: true }).click();
  }
  await page.getByRole('button', { name: 'عکس کامل', exact: true }).click();
  await page.getByRole('button', { name: 'انتقال به قبل' }).click();
  assert.match(
    await page.locator('.film img').first().getAttribute('src'),
    /IMG_2476/,
  );
  assert.equal(
    await page
      .locator('.crop img')
      .evaluate((img) => getComputedStyle(img).objectFit),
    'contain',
  );
  await page.getByRole('button', { name: 'بخش‌های صفحه' }).click();
  await page.getByRole('button', { name: 'افزودن بخش', exact: true }).click();
  await page.getByRole('button', { name: 'تکثیر', exact: true }).click();
  assert.equal(
    await page.getByRole('button', { name: 'تکثیر', exact: true }).count(),
    2,
  );
  await page.goto(E2E_BASE_URL + '/en/missing-page');
  await page.getByRole('heading', { name: '404' }).waitFor();
  console.log(
    'Browser smoke passed: localization, navigation, media, quotation, sign-in, health and builder.',
  );
} finally {
  await browser.close();
}
