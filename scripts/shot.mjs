/**
 * 视觉验收：用本机 Edge 走一遍主要页面并截图。
 * 用法：node scripts/shot.mjs [baseUrl] [outDir]
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.argv[2] ?? 'http://localhost:5183/';
const OUT = process.argv[3] ?? 'shots';
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';

mkdirSync(OUT, { recursive: true });

const errors = [];
const browser = await chromium.launch({ executablePath: EDGE, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1440, height: 980 }, deviceScaleFactor: 1, locale: 'zh-CN' });
const page = await ctx.newPage();
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(`[console] ${m.text()}`);
});
page.on('pageerror', (e) => errors.push(`[pageerror] ${e.message}`));

const shot = async (name, opts = {}) => {
  await page.waitForTimeout(opts.settle ?? 350);
  await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: opts.full ?? false });
  console.log('shot', name);
};

// 1. 引导
await page.goto(BASE, { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await shot('01-start', { full: true });

// 走完引导 → 基线扫描
await page.getByRole('button', { name: '下一步' }).first().click();
await page.waitForTimeout(300);
await shot('02-start-step2');
await page.getByRole('button', { name: '下一步' }).first().click();
await page.waitForTimeout(300);
await shot('03-start-step3', { full: true });
await page.getByRole('button', { name: /开始基线扫描/ }).click();
await page.waitForTimeout(900);
await shot('04-diagnose-question');

// 答一道题：选中第一个选项并提交
const firstOption = page.locator('button', { hasText: /^[A-D][\s、.]/ }).first();
if (await firstOption.count()) {
  await firstOption.click();
  await page.waitForTimeout(200);
  const submit = page.getByRole('button', { name: /提交|确认/ }).first();
  if (await submit.count()) {
    await submit.click();
    await page.waitForTimeout(600);
    await shot('05-diagnose-feedback');
  }
}

// 2. 首页
await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await shot('06-dashboard', { full: true });

// 3. 知识树（图谱 + 列表）
await page.goto(BASE + '#/tree', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
await shot('07-tree-graph');
const q = page.locator('input[type="search"], input[placeholder*="搜索"]').first();
if (await q.count()) {
  await q.fill('导数');
  await page.waitForTimeout(500);
  await shot('08-tree-search');
}

// 4. 节点页
await page.goto(BASE + '#/node/s-deriv-intro', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await shot('09-node', { full: true });

// 5. 诊断入口
await page.goto(BASE + '#/diagnose', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot('10-diagnose-home', { full: true });

// 6. 复习
await page.goto(BASE + '#/review', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot('11-review', { full: true });

// 7. 错题
await page.goto(BASE + '#/mistakes', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot('12-mistakes', { full: true });

// 8. 统计
await page.goto(BASE + '#/stats', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);
await shot('13-stats', { full: true });

// 9. 设置
await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.waitForTimeout(500);
await shot('14-settings', { full: true });

// 10. 移动端
const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: 'zh-CN' });
const mp = await mobile.newPage();
mp.on('pageerror', (e) => errors.push(`[mobile pageerror] ${e.message}`));
await mp.goto(BASE + '#/', { waitUntil: 'networkidle' });
await mp.waitForTimeout(700);
await mp.screenshot({ path: `${OUT}/15-mobile-dashboard.png`, fullPage: true });
await mp.goto(BASE + '#/tree', { waitUntil: 'networkidle' });
await mp.waitForTimeout(900);
await mp.screenshot({ path: `${OUT}/16-mobile-tree.png` });
await mp.goto(BASE + '#/node/c-fn-limit', { waitUntil: 'networkidle' });
await mp.waitForTimeout(700);
await mp.screenshot({ path: `${OUT}/17-mobile-node.png`, fullPage: true });

console.log('\n--- errors ---');
console.log(errors.length ? errors.join('\n') : '(none)');

await browser.close();
