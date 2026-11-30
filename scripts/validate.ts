/**
 * 内容体检：在构建前把「结构错、LaTeX 写坏、答案对不上选项」这类问题拦住。
 * 用法：npm run validate
 */
import katex from 'katex';
import { readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SKELETON } from '../src/data/skeleton';
import type { NodeContent, Question } from '../src/data/types';

/**
 * 扫内容目录而不是写死 import 列表：
 * 以后新增 extra-*.ts 之类的文件，体检会自动把它算进来（和前端 import.meta.glob 的行为一致）。
 */
const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), '../src/data/content');
const contentFiles = readdirSync(CONTENT_DIR)
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts')
  .sort();

const CONTENT: Record<string, NodeContent> = {};
const QUESTIONS: Question[] = [];
const loadedFiles: string[] = [];

for (const file of contentFiles) {
  const mod = (await import(pathToFileURL(join(CONTENT_DIR, file)).href)) as {
    content?: Record<string, NodeContent>;
    questions?: Question[];
  };
  loadedFiles.push(file);
  if (mod.content) Object.assign(CONTENT, mod.content);
  if (Array.isArray(mod.questions)) QUESTIONS.push(...mod.questions);
}

const ids = new Set(SKELETON.map((n) => n.id));
const problems: string[] = [];
const warn: string[] = [];
const push = (list: string[], msg: string) => list.push(msg);

// ---------- 骨架 ----------
const seen = new Set<string>();
for (const n of SKELETON) {
  if (seen.has(n.id)) push(problems, `节点 id 重复：${n.id}`);
  seen.add(n.id);
  for (const p of n.prereqs) {
    if (!ids.has(p)) push(problems, `节点 ${n.id} 的前置 ${p} 不存在`);
  }
  if (!n.title.trim()) push(problems, `节点 ${n.id} 没有标题`);
  if (n.difficulty < 1 || n.difficulty > 5) push(problems, `节点 ${n.id} 难度越界`);
}

// 环检测
const state = new Map<string, 0 | 1 | 2>();
const byId = new Map(SKELETON.map((n) => [n.id, n]));
const walk = (id: string, trail: string[]) => {
  const s = state.get(id) ?? 0;
  if (s === 1) {
    push(problems, `依赖成环：${[...trail, id].join(' → ')}`);
    return;
  }
  if (s === 2) return;
  state.set(id, 1);
  for (const p of byId.get(id)?.prereqs ?? []) walk(p, [...trail, id]);
  state.set(id, 2);
};
for (const n of SKELETON) walk(n.id, []);

// ---------- 内容 ----------
const mathRe = /\$\$?([\s\S]+?)\$\$?/g;
const checkMath = (text: string, where: string) => {
  const dollars = (text.match(/\$/g) ?? []).length;
  if (dollars % 2 !== 0) push(problems, `${where}：$ 没有配对`);
  let m: RegExpExecArray | null;
  mathRe.lastIndex = 0;
  while ((m = mathRe.exec(text))) {
    const expr = m[1];
    if (/[\u4e00-\u9fa5]/.test(expr)) push(problems, `${where}：公式里混进了中文 → ${expr.slice(0, 40)}`);
    try {
      katex.renderToString(expr, { throwOnError: true, displayMode: expr.length > 40 });
    } catch (e) {
      push(problems, `${where}：LaTeX 渲染失败 → ${expr.slice(0, 60)}（${(e as Error).message.slice(0, 80)}）`);
    }
  }
};

for (const node of SKELETON) {
  const c = CONTENT[node.id];
  if (!c) {
    if (!node.aliases?.length) warn.push(`节点 ${node.id}（${node.title}）还没有内容`);
    else warn.push(`节点 ${node.id}（${node.title}）还没有内容`);
    continue;
  }
  if (!c.summary?.trim()) push(problems, `节点 ${node.id} 缺少 summary`);
  if (!c.keyPoints?.length) push(problems, `节点 ${node.id} 缺少 keyPoints`);
  checkMath([c.summary, ...(c.keyPoints ?? []), ...(c.formulas ?? []), ...(c.pitfalls ?? [])].join('\n'), `节点 ${node.id}`);
  for (const ex of c.examples ?? []) {
    checkMath(`${ex.q}\n${ex.solution}`, `节点 ${node.id} 的例题`);
  }
}

// ---------- 题目 ----------
const qIds = new Set<string>();
const byNode = new Map<string, number>();
for (const q of QUESTIONS) {
  if (qIds.has(q.id)) push(problems, `题目 id 重复：${q.id}`);
  qIds.add(q.id);
  if (!ids.has(q.node)) push(problems, `题目 ${q.id} 挂在不存在的节点 ${q.node} 上`);
  byNode.set(q.node, (byNode.get(q.node) ?? 0) + 1);
  if (!q.stem?.trim()) push(problems, `题目 ${q.id} 没有题干`);
  checkMath(`${q.stem}\n${(q.options ?? []).join('\n')}\n${q.explain ?? ''}`, `题目 ${q.id}`);

  if (q.type === 'single') {
    if (!q.options || q.options.length < 2) push(problems, `题目 ${q.id}（单选）选项不足`);
    if (q.options && q.options.length !== 4) warn.push(`题目 ${q.id}（单选）有 ${q.options.length} 个选项，通常是 4 个`);
    if (!/^[A-Z]$/.test(q.answer)) push(problems, `题目 ${q.id}（单选）答案不是单个字母：${q.answer}`);
    else if (q.options && q.options[q.answer.charCodeAt(0) - 65] === undefined) push(problems, `题目 ${q.id}（单选）答案 ${q.answer} 超出选项范围`);
  }
  if (q.type === 'multi') {
    if (!/^[A-Z]{2,}$/.test(q.answer)) push(problems, `题目 ${q.id}（多选）答案格式不对：${q.answer}`);
  }
  if (q.type === 'judge') {
    if (!/^(正确|错误|对|错|T|F|true|false)$/.test(q.answer)) push(problems, `题目 ${q.id}（判断）答案看不懂：${q.answer}`);
  }
  if (q.type === 'fill') {
    if (!q.answer.trim()) push(problems, `题目 ${q.id}（填空）没有答案`);
  }
  if (!q.explain?.trim()) push(problems, `题目 ${q.id} 没有解析`);
  if (q.level < 1 || q.level > 5) push(problems, `题目 ${q.id} 难度越界`);
  for (const alt of q.also ?? []) if (!ids.has(alt)) push(problems, `题目 ${q.id} 的 also 节点 ${alt} 不存在`);
}

for (const node of SKELETON) {
  const n = byNode.get(node.id) ?? 0;
  if (CONTENT[node.id] && n === 0) warn.push(`节点 ${node.id}（${node.title}）有内容但没有题目`);
}

// ---------- 汇总 ----------
const stages = new Map<string, number>();
for (const n of SKELETON) stages.set(n.stage, (stages.get(n.stage) ?? 0) + 1);

console.log('——— 内容体检 ———');
console.log(`节点 ${SKELETON.length} 个，有内容 ${Object.keys(CONTENT).length} 个，题目 ${QUESTIONS.length} 道`);
for (const [k, v] of stages) console.log(`  ${k}: ${v} 个节点`);
if (warn.length) {
  console.log(`\n提醒 ${warn.length} 条：`);
  for (const w of warn.slice(0, 20)) console.log(`  · ${w}`);
  if (warn.length > 20) console.log(`  ...还有 ${warn.length - 20} 条`);
}
if (problems.length) {
  console.log(`\n错误 ${problems.length} 条：`);
  for (const p of problems.slice(0, 60)) console.log(`  ✗ ${p}`);
  if (problems.length > 60) console.log(`  ...还有 ${problems.length - 60} 条`);
  process.exit(1);
}
console.log('\n✓ 结构和公式都没有问题');
