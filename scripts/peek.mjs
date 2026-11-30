/** 只截某一页，快速看效果：node scripts/peek.mjs hash out.png [w] [h] */
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';

const hash = process.argv[2] ?? '#/';
const out = process.argv[3] ?? 'shots/peek.png';
const w = Number(process.argv[4] ?? 1440);
const h = Number(process.argv[5] ?? 980);
const BASE = 'http://localhost:5183/';

const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: w, height: h }, locale: 'zh-CN' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));

await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.getByRole('button', { name: '下一步' }).first().click();
await page.waitForTimeout(250);
await page.getByRole('button', { name: '下一步' }).first().click();
await page.waitForTimeout(250);
const skip = page.getByRole('button', { name: /先随便看看/ });
if (await skip.count()) await skip.click();
await page.waitForTimeout(600);

const chooser = page.waitForEvent('filechooser');
await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: '数据' }).click();
await page.getByRole('button', { name: '选择文件' }).click();
(await chooser).setFiles(resolve('shots/seed.json'));
await page.waitForTimeout(900);

await page.goto(BASE + hash, { waitUntil: 'networkidle' });
await page.waitForTimeout(1200);
await page.screenshot({ path: out, fullPage: process.argv[6] === 'full' });
console.log('saved', out, errs.length ? errs.join(' | ') : '(no errors)');
await browser.close();
