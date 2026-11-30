/** 暗色主题：走完引导 + 导入种子数据 + 逐页截图
 *  用法：node scripts/dark.mjs [base]
 */
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';

const BASE = process.argv[2] ?? 'http://localhost:5183/';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'zh-CN' });
await ctx.addInitScript(() => {
  try {
    localStorage.setItem('ds-math-theme', 'dark');
  } catch {}
});
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => m.type() === 'error' && errs.push(m.text()));

const shot = async (hash, name, full = false) => {
  await page.goto(BASE + hash, { waitUntil: 'networkidle' });
  await page.waitForTimeout(900);
  await page.screenshot({ path: `shots/dark/${name}.png`, fullPage: full });
  console.log('shot', name);
};

await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
await page.waitForTimeout(600);

// 引导
for (let i = 0; i < 2; i++) {
  const next = page.getByRole('button', { name: '下一步' }).first();
  if (await next.count()) {
    await next.click();
    await page.waitForTimeout(250);
  }
}
const skip = page.getByRole('button', { name: /先随便看看/ });
if (await skip.count()) await skip.click();
await page.waitForTimeout(600);

// 导入种子数据
const chooser = page.waitForEvent('filechooser');
await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: '数据' }).click();
await page.getByRole('button', { name: '选择文件' }).click();
(await chooser).setFiles(resolve('shots/seed.json'));
await page.waitForTimeout(900);

await shot('#/', 'dashboard');
await shot('#/tree', 'tree');
await shot('#/node/c-fn-limit', 'node', true);
await shot('#/diagnose', 'diagnose');
await shot('#/review', 'review');
await shot('#/session', 'session', true);
await shot('#/mistakes', 'mistakes');
await page.getByRole('button', { name: '按知识点' }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: 'shots/dark/mistakes-bynode.png', fullPage: true });
await page.getByRole('button', { name: '按题' }).click();
await page.waitForTimeout(300);
await shot('#/stats', 'stats');
await shot('#/settings', 'settings');

// 外观 tab
await page.getByRole('button', { name: '外观', exact: true }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: 'shots/dark/settings-look.png' });
console.log('shot settings-look');

// 亮色对照：切回浅色再拍一张首页
await page.getByRole('button', { name: '浅色', exact: true }).click();
await page.waitForTimeout(500);
await page.goto(BASE + '#/', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await page.screenshot({ path: 'shots/dark/light-dashboard.png' });
console.log('shot light-dashboard');

console.log('--- errors ---');
console.log(errs.length ? errs.join('\n') : '(none)');
await browser.close();
