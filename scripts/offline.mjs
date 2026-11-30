/** 验证 PWA：装好 Service Worker 后断网重开还能用 */
import { chromium } from 'playwright-core';

const BASE = process.argv[2] ?? 'http://localhost:5184/';
const browser = await chromium.launch({
  executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  headless: true,
});
const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 } });
const page = await ctx.newPage();
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));

await page.goto(BASE, { waitUntil: 'networkidle' });
// 等 Service Worker 接管
const swState = await page.evaluate(async () => {
  if (!('serviceWorker' in navigator)) return 'no-sw-api';
  const reg = await navigator.serviceWorker.ready;
  return reg.active ? reg.active.state : 'no-active';
});
await page.waitForTimeout(1500);
const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
console.log('sw:', swState, 'controlled:', controlled);

// 断网后重新加载
await ctx.setOffline(true);
let ok = true;
try {
  await page.reload({ waitUntil: 'domcontentloaded' });
} catch (e) {
  ok = false;
  errs.push('offline reload failed: ' + e.message);
}
await page.waitForTimeout(1200);
const title = await page.title();
const hasApp = await page.locator('text=数学查缺补漏').count();
const hasNav = await page.locator('text=知识树').count();
await page.screenshot({ path: 'shots/offline.png', fullPage: false });
console.log('offline reload ok:', ok, '| title:', title, '| brand:', hasApp, '| nav:', hasNav);
console.log('errors:', errs.length ? errs.join(' | ') : '(none)');
await browser.close();
