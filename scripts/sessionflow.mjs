/** 「今天这一串」流程截图：开场 → 读 → 测 → 单步结果 → 收尾 */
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

const OPT = 'div.mt-3\\.5.flex.flex-col.gap-1\\.5 > button';
const JUDGE = 'div.mt-3\\.5.flex.gap-2 > button';
const FILL = 'form input.field';
const NEXT_Q = /下一题|完成，看结果/;
const NEXT_STEP = /^下一步：|收工，看今天的结果/;

async function optionCount() {
  return (await page.locator(OPT).count()) + (await page.locator(JUDGE).count());
}

/** 等一道题出现：选项、判断题、填空题三选一 */
async function waitQuestion(timeout = 8000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    if ((await optionCount()) > 0) return 'choice';
    if ((await page.locator(FILL).count()) > 0) return 'fill';
    await page.waitForTimeout(150);
  }
  return null;
}

async function answerOne() {
  const kind = await waitQuestion();
  if (!kind) return false;
  if (kind === 'choice') {
    const opt = page.locator(OPT);
    if (await opt.count()) await opt.first().click();
    else await page.locator(JUDGE).first().click();
  } else {
    const fill = page.locator(FILL).first();
    await fill.click();
    await page.keyboard.type('-3');
    await page.waitForTimeout(200);
    const submit = page.getByRole('button', { name: /^提交$/ }).first();
    if (!(await submit.isDisabled())) await submit.click();
    else await fill.press('Enter');
  }
  await page.waitForTimeout(400);
  const next = page.getByRole('button', { name: NEXT_Q }).first();
  if (await next.count()) {
    await next.click();
    await page.waitForTimeout(450);
    return true;
  }
  return true;
}

async function runQuiz() {
  for (let i = 0; i < 8; i++) {
    const before = await page.locator('text=/\\d\\d \\/ 0\\d/').first().textContent().catch(() => null);
    await answerOne();
    const after = await page.locator('text=/\\d\\d \\/ 0\\d/').first().textContent().catch(() => null);
    if (await page.getByRole('button', { name: NEXT_STEP }).count()) break;
    if (!after && !before) break;
    if (after === before && !(await page.locator(`text=${after}`).count())) break;
  }
}

// —— 引导 + 种子
await page.goto(BASE + '#/start', { waitUntil: 'networkidle' });
await page.waitForTimeout(400);
for (let i = 0; i < 2; i++) {
  const next = page.getByRole('button', { name: '下一步' }).first();
  if (await next.count()) {
    await next.click();
    await page.waitForTimeout(250);
  }
}
const skip = page.getByRole('button', { name: /先随便看看/ });
if (await skip.count()) await skip.click();
await page.waitForTimeout(500);

const chooser = page.waitForEvent('filechooser');
await page.goto(BASE + '#/settings', { waitUntil: 'networkidle' });
await page.getByRole('button', { name: '数据' }).click();
await page.getByRole('button', { name: '选择文件' }).click();
(await chooser).setFiles(resolve('shots/seed.json'));
await page.waitForTimeout(1000);

// —— 开场
await page.goto(BASE + '#/session', { waitUntil: 'networkidle' });
await page.waitForTimeout(700);
await page.screenshot({ path: 'shots/session/1-intro.png', fullPage: true });
const stepCount = await page.locator('ol > li').count();
console.log('steps on intro:', stepCount);

await page.getByRole('button', { name: /开始这一串/ }).click();
await page.waitForTimeout(600);
await page.screenshot({ path: 'shots/session/2-brief.png', fullPage: true });

for (let s = 0; s < 4; s++) {
  const go = page.getByRole('button', { name: /读完了，测/ });
  if (await go.count()) {
    await go.click();
    await page.waitForTimeout(500);
  }
  await runQuiz();
  await page.waitForTimeout(700);
  if (s === 0) await page.screenshot({ path: 'shots/session/3-stepend.png', fullPage: true });
  const nextStep = page.getByRole('button', { name: NEXT_STEP });
  if (!(await nextStep.count())) break;
  await nextStep.first().click();
  await page.waitForTimeout(700);
  if (await page.getByText('今天这一串 · 收工').count()) break;
}

const reached = (await page.getByText('今天这一串 · 收工').count()) > 0;
console.log('summary reached:', reached);
if (!reached) {
  const btns = await page.locator('button').allTextContents();
  console.log('buttons:', JSON.stringify(btns.filter(Boolean)));
  await page.screenshot({ path: 'shots/session/5-stuck.png', fullPage: true });
}
if (reached) await page.screenshot({ path: 'shots/session/4-summary.png', fullPage: true });

console.log('--- errors ---');
console.log(errs.length ? errs.join('\n') : '(none)');
await browser.close();
