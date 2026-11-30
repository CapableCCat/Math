/** 错题本：错因标记 / 备注 / 订正 / 塞回复习 */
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

await page.goto(BASE + '#/start', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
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

await page.goto(BASE + '#/mistakes', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await page.screenshot({ path: 'shots/mistakes/1-list.png', fullPage: true });

// 第一行标「概念不清」
const rowsBox = page.locator('.card.divide-y').first();
const firstReason = rowsBox.getByRole('button', { name: '概念不清' }).first();
await firstReason.click();
await page.waitForTimeout(400);
console.log('reason active:', await page.locator('span:has-text("概念不清")').count());

// 写备注
await rowsBox.getByRole('button', { name: /写一句/ }).first().click();
await page.waitForTimeout(300);
await page.locator('input.field').first().fill('把 x 从 0 到 1 的区间记反了');
await page.keyboard.press('Enter');
await page.waitForTimeout(400);

// 标为已订正
await rowsBox.getByRole('button', { name: /标为已订正/ }).first().click();
await page.waitForTimeout(400);

// 塞回复习
await rowsBox.getByRole('button', { name: /塞回复习/ }).first().click();
await page.waitForTimeout(500);
const toast = await page.locator('text=/已塞进今天的复习队列/').count();
console.log('toast shown:', toast > 0);
await page.screenshot({ path: 'shots/mistakes/2-marked.png', fullPage: true });

// 按错因筛选
await page.locator('div.mt-3, body').getByRole('button', { name: /^概念不清/ }).first().click();
await page.waitForTimeout(400);
const rows = await page.locator('.card.divide-y > div').count();
console.log('rows after reason filter:', rows);

// 刷新后仍在（持久化）
await page.reload({ waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await page.getByRole('button', { name: /^已订正/ }).first().click();
await page.waitForTimeout(500);
const stillThere = await page.locator('text=/把 x 从 0 到 1 的区间记反了/').count();
const reasonKept = await page.locator('.card.divide-y span:has-text("概念不清")').count();
console.log('note persisted after reload:', stillThere > 0, '| reason persisted:', reasonKept > 0);
await page.screenshot({ path: 'shots/mistakes/3-fixed.png', fullPage: true });

// 按知识点聚合视图
await page.goto(BASE + '#/mistakes', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
const openTab = page.getByRole('button', { name: /^待订正/ }).first();
if (await openTab.count()) { await openTab.click(); await page.waitForTimeout(300); }
await page.getByRole('button', { name: '按知识点' }).click();
await page.waitForTimeout(600);
const nodeRows = await page.locator('.card.divide-y > div').count();
console.log('node groups:', nodeRows);
await page.screenshot({ path: 'shots/mistakes/4-bynode.png', fullPage: true });

// 从聚合里重做一批
const redo = page.getByRole('button', { name: /^重做 \d 题$/ }).first();
if (await redo.count()) {
  await redo.click();
  await page.waitForTimeout(700);
  console.log('quiz opened from node view:', (await page.locator('text=/\\d\\d \\/ \\d\\d/').count()) > 0);
  await page.getByRole('button', { name: '退出' }).click();
  await page.waitForTimeout(500);
  console.log('back to node view:', (await page.getByRole('button', { name: '按知识点' }).count()) > 0);
}

console.log('--- errors ---');
console.log(errs.length ? errs.join('\n') : '(none)');
await browser.close();
