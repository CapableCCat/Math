/**
 * 端到端验收：走真实交互（引导 / 答题 / 导入备份），并对有数据的状态截图。
 * 用法：node scripts/e2e.mjs [baseUrl]
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

const BASE = process.argv[2] ?? 'http://localhost:5183/';
const OUT = 'shots/data';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
mkdirSync(OUT, { recursive: true });

const errors = [];
const browser = await chromium.launch({ executablePath: EDGE, headless: true });

const ctx = await browser.newContext({ viewport: { width: 1440, height: 980 }, locale: 'zh-CN' });
const page = await ctx.newPage();
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`[console] ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));

const shot = async (name, full = false, target = page) => {
  await target.waitForTimeout(320);
  await target.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
  console.log('shot', name);
};

// ---------- 1. 真实交互：引导 → 答题 ----------
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.getByRole('button', { name: '下一步' }).first().click();
await page.waitForTimeout(250);
await page.getByRole('button', { name: '下一步' }).first().click();
await page.waitForTimeout(250);
await page.getByRole('button', { name: /开始基线扫描/ }).click();
await page.waitForTimeout(800);

// 答 3 道题（点第一个选项即提交）
for (let i = 0; i < 3; i += 1) {
  const opts = page.locator('div.mt-3\\.5.flex.flex-col.gap-1\\.5 > button');
  if (await opts.count()) {
    await opts.first().click();
    await page.waitForTimeout(400);
    if (i === 0) await shot('00-answer-feedback');
    const judge = page.locator('div.mt-3\\.5.flex.gap-2 > button');
    if (await judge.count()) {
      await judge.first().click();
      await page.waitForTimeout(400);
    }
    const fill = page.locator('form input.field');
    if (await fill.count()) {
      await fill.first().fill('0');
      await page.getByRole('button', { name: '提交' }).first().click();
      await page.waitForTimeout(400);
    }
    const next = page.getByRole('button', { name: /下一题|完成，看结果/ }).first();
    if (await next.count()) {
      await next.click();
      await page.waitForTimeout(500);
    }
  }
}
await shot('01-diagnose-progress');

// ---------- 2. 导入「已学三周」的存档 ----------
await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await page.getByRole('button', { name: '数据' }).click();
await page.waitForTimeout(300);
const chooser = page.waitForEvent('filechooser');
await page.getByRole('button', { name: '选择文件' }).click();
const fc = await chooser;
await fc.setFiles(resolve('shots/seed.json'));
await page.waitForTimeout(900);
await shot('02-settings-imported', true);

// ---------- 3. 有数据时的各页 ----------
await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await shot('03-dashboard', true);

await page.goto(BASE + '#/tree', { waitUntil: 'networkidle' });
await page.waitForTimeout(1000);
await shot('04-tree-graph');

// 列表视图
await page.getByRole('button', { name: '列表' }).click();
await page.waitForTimeout(500);
await shot('05-tree-list', true);

// 点一个节点看图谱详情
await page.getByRole('button', { name: '图谱' }).click();
await page.waitForTimeout(700);
const hit = page.locator('svg g[transform] rect').nth(40);
if (await hit.count()) {
  await hit.click();
  await page.waitForTimeout(600);
  await shot('06-tree-selected');
}

await page.goto(BASE + '#/node/c-fn-limit', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await shot('07-node-content', true);

await page.goto(BASE + '#/review', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await shot('08-review', true);

await page.goto(BASE + '#/mistakes', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await shot('09-mistakes', true);

await page.goto(BASE + '#/stats', { waitUntil: 'networkidle' });
await page.waitForTimeout(800);
await shot('10-stats', true);

await page.goto(BASE + '#/diagnose', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await shot('11-diagnose-home', true);

// ---------- 4. 移动端（导入同一份存档） ----------
const mctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' });
const mp = await mctx.newPage();
mp.on('pageerror', (e) => errors.push(`[mobile pageerror] ${e.message}`));
await mp.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await mp.waitForTimeout(600);
await mp.getByRole('button', { name: '下一步' }).first().click();
await mp.waitForTimeout(300);
await mp.getByRole('button', { name: '下一步' }).first().click();
await mp.waitForTimeout(300);
await mp.getByRole('button', { name: /先随便看看/ }).click();
await mp.waitForTimeout(700);
await mp.screenshot({ path: `${OUT}/12-mobile-dashboard.png`, fullPage: true });
await mp.goto(BASE + '#/tree', { waitUntil: 'networkidle' });
await mp.waitForTimeout(900);
await mp.screenshot({ path: `${OUT}/13-mobile-tree.png` });
await mp.goto(BASE + '#/node/c-fn-limit', { waitUntil: 'networkidle' });
await mp.waitForTimeout(700);
await mp.screenshot({ path: `${OUT}/14-mobile-node.png`, fullPage: true });
await mp.goto(BASE + '#/review', { waitUntil: 'networkidle' });
await mp.waitForTimeout(600);
await mp.screenshot({ path: `${OUT}/15-mobile-review.png` });

console.log('\n--- errors ---');
console.log(errors.length ? errors.join('\n') : '(none)');
await browser.close();
