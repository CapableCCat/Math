/** 节点页「读→测→记」流程截图 + 自评交互验证 */
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';

const BASE = process.argv[2] ?? 'http://localhost:5183/';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));

await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
for (let i = 0; i < 2; i++) {
  const next = page.getByRole('button', { name: '下一步' }).first();
  if (await next.count()) { await next.click(); await page.waitForTimeout(250); }
}
const skip = page.getByRole('button', { name: /先随便看看/ });
if (await skip.count()) await skip.click();
await page.waitForTimeout(500);

const chooser = page.waitForEvent('filechooser');
await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: '数据' }).click();
await page.getByRole('button', { name: '选择文件' }).click();
(await chooser).setFiles(resolve('shots/seed.json'));
await page.waitForTimeout(900);

await page.goto(BASE + '#/node/c-fn-limit', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.screenshot({ path: 'shots/flow/1-read.png', fullPage: true });

// 点「测我 3 题」
await page.getByRole('button', { name: /测我 3 题/ }).first().click();
await page.waitForTimeout(700);
await page.screenshot({ path: 'shots/flow/2-quiz.png' });
const qCount = await page.locator('text=/^\\d+ \\/ \\d+$/').count();

// 依次作答
for (let i = 0; i < 4; i++) {
  const opt = page.locator('div.mt-3\\.5.flex.flex-col.gap-1\\.5 > button');
  const judge = page.locator('div.mt-3\\.5.flex.gap-2 > button');
  const submit = page.getByRole('button', { name: /^提交$/ });
  if (await opt.count()) await opt.first().click();
  else if (await judge.count()) await judge.first().click();
  else {
    const fill = page.locator('form input.field');
    if (await fill.count()) await fill.first().fill('0');
  }
  await page.waitForTimeout(200);
  if (await submit.count()) { await submit.click(); await page.waitForTimeout(300); }
  const next = page.getByRole('button', { name: /下一题|完成，看结果/ });
  if (await next.count()) { await next.first().click(); await page.waitForTimeout(500); }
  else break;
}
await page.waitForTimeout(800);
await page.screenshot({ path: 'shots/flow/3-reflect.png', fullPage: true });

// 自评：点「有把握」，检查选中态与提示
const confident = page.getByRole('button', { name: '有把握' });
if (await confident.count()) {
  await confident.click();
  await page.waitForTimeout(600);
  const active = await page.locator('button[data-active="true"]').count();
  const msg = await page.locator('text=/已记为「有把握」/').count();
  console.log('self-assess active chips:', active, '| feedback shown:', msg > 0);
  await page.screenshot({ path: 'shots/flow/4-selfassess.png', fullPage: true });
  // 撤销
  await confident.click();
  await page.waitForTimeout(500);
  const undone = await page.locator('button[data-active="true"]').count();
  console.log('after undo, active chips:', undone);
}

console.log('progress locators:', qCount);
console.log('--- errors ---');
console.log(errs.length ? errs.join('\n') : '(none)');
await browser.close();
