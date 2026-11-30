/**
 * 造一份「已经用了三周」的存档，用来验收有数据时的界面，也顺带测试导入功能。
 * 输出：shots/seed.json
 */
import { writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SKELETON } from '../src/data/skeleton';
import type { NodeContent, Question } from '../src/data/types';

// 和前端一样扫目录，别写死 import 列表（否则新增 extra-*.ts 会被漏掉）
const CONTENT_DIR = join(dirname(fileURLToPath(import.meta.url)), '../src/data/content');
const files = readdirSync(CONTENT_DIR).filter((f) => f.endsWith('.ts') && f !== 'index.ts').sort();

const CONTENT: Record<string, NodeContent> = {};
const QUESTIONS: Question[] = [];
for (const file of files) {
  const mod = (await import(pathToFileURL(join(CONTENT_DIR, file)).href)) as {
    content?: Record<string, NodeContent>;
    questions?: Question[];
  };
  if (mod.content) Object.assign(CONTENT, mod.content);
  if (Array.isArray(mod.questions)) QUESTIONS.push(...mod.questions);
}

const DAY = 86_400_000;
const NOW = Date.now();

let seed = 20261130;
const rnd = () => {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
};

const attempts: {
  id: string;
  qid: string;
  node: string;
  correct: boolean;
  chosen: string;
  ts: number;
  mode: string;
  elapsed?: number;
}[] = [];

const reviews: Record<string, { node: string; due: number; interval: number; reps: number; lastAt: number }> = {};
const sessions: {
  id: string;
  startedAt: number;
  endedAt: number;
  mode: string;
  answered: number;
  correct: number;
  nodeIds: string[];
  label: string;
}[] = [];
const notes: Record<string, { text: string; updatedAt: number }> = {};

const byNode = new Map<string, Question[]>();
for (const q of QUESTIONS) {
  if (!byNode.has(q.node)) byNode.set(q.node, []);
  byNode.get(q.node)!.push(q);
}

// 学过的节点：小学 12 个 + 初中 14 个 + 高中 6 个 + 大学 5 个
const stageList = SKELETON.slice().sort((a, b) => a.difficulty - b.difficulty);
const studied = [
  ...stageList.filter((n) => n.stage === 'primary').slice(0, 12),
  ...stageList.filter((n) => n.stage === 'junior').slice(0, 14),
  ...stageList.filter((n) => n.stage === 'senior').slice(0, 6),
  ...stageList.filter((n) => n.stage === 'college').slice(0, 5),
];
const studiedIds = new Set(studied.map((n) => n.id));

let seq = 0;
for (const node of studied) {
  const qs = byNode.get(node.id) ?? [];
  if (!qs.length) continue;
  // 越靠近当前学习前沿，正确率越低（模拟「越往上越虚」）
  const frontier = studied.findIndex((n) => n.id === node.id) / studied.length;
  const p = 0.9 - frontier * 0.45;
  const rounds = rnd() < 0.35 ? 1 : rnd() < 0.7 ? 2 : 3;
  const baseDay = 26 - Math.round(frontier * 22);
  for (let r = 0; r < rounds; r += 1) {
    const q = qs[Math.floor(rnd() * qs.length)];
    const correct = rnd() < p;
    const ts = NOW - (baseDay + r * 3 + Math.floor(rnd() * 2)) * DAY + Math.floor(rnd() * 8) * 3_600_000;
    if (ts > NOW - 6 * 3_600_000) continue;
    seq += 1;
    attempts.push({
      id: `a-seed-${seq}`,
      qid: q.id,
      node: q.node,
      correct,
      chosen: correct ? (typeof q.answer === 'string' ? q.answer : 'A') : q.type === 'judge' ? '错误' : 'B',
      ts,
      mode: r <= 1 ? 'diagnose' : 'practice',
      elapsed: 20_000 + Math.floor(rnd() * 90_000),
    });
  }
}

// 复习计划：一部分已到期（含逾期），一部分排在将来
const reviewed = studied.filter((n) => byNode.has(n.id)).slice(-22);
reviewed.forEach((n, i) => {
  const last = attempts.filter((a) => a.node === n.id).map((a) => a.ts).sort((a, b) => b - a)[0] ?? NOW - 3 * DAY;
  const overdue = i % 3 === 0 ? -1 : i % 3 === 1 ? 0 : 2;
  reviews[n.id] = {
    node: n.id,
    due: NOW + overdue * DAY,
    interval: [1, 2, 4, 7][i % 4],
    reps: 1 + (i % 3),
    lastAt: last,
  };
});

for (let i = 0; i < 9; i += 1) {
  const day = NOW - i * 2 * DAY;
  const nodeIds = studied.slice(i * 2, i * 2 + 4).map((n) => n.id);
  const answered = 4 + (i % 3) * 2;
  const correct = Math.max(1, answered - ((i % 4) - 1));
  sessions.push({
    id: `s-seed-${i}`,
    startedAt: day - 1_200_000,
    endedAt: day,
    mode: i === 0 ? 'diagnose' : i % 3 === 0 ? 'review' : 'practice',
    answered,
    correct,
    nodeIds,
    label:
      i === 0
        ? '基线扫描 · 15 题'
        : i % 3 === 0
          ? `复习 · ${nodeIds.length} 个节点`
          : `练习 · ${nodeIds[0] ? (SKELETON.find((n) => n.id === nodeIds[0])?.title ?? '') : ''}`,
  });
}

notes['j-quad-fn'] = {
  text: '配方法老是漏掉 a 的符号：$a<0$ 时开口向下，最值要取相反数。回头再拿两道题验一下。',
  updatedAt: NOW - 2 * DAY,
};
notes['c-fn-limit'] = {
  text: '$\\varepsilon$-$\\delta$ 的顺序我一直记反：先给误差、再找范围。用「先给精度」这句话提醒自己。',
  updatedAt: NOW - 5 * DAY,
};
notes['s-sequence'] = { text: '错位相减最后一项别忘减；等差乘等比是固定套路。', updatedAt: NOW - 9 * DAY };

const selfAssess: Record<string, { level: 1 | 2 | 3; at: number }> = {};
for (const id of ['p-count', 'p-add', 'j-quad-eq', 'j-sim']) {
  selfAssess[id] = { level: id.startsWith('p-') ? 3 : 2, at: NOW - 12 * DAY };
}

const flags: Record<string, string[]> = {
  'q-j-word-3': ['wrong-answer'],
};

const shape = {
  version: 1,
  settings: {
    track: 'foundation',
    onboarded: true,
    solidAt: 0.8,
    dailyTarget: 8,
    hintFirst: false,
    instantFeedback: true,
  },
  attempts,
  reviews,
  selfAssess,
  notes,
  sessions,
  flags,
  snapshots: [],
};

mkdirSync('shots', { recursive: true });
writeFileSync('shots/seed.json', JSON.stringify(shape, null, 2), 'utf-8');
console.log(
  `seed: nodes content=${Object.keys(CONTENT).length} questions=${QUESTIONS.length} attempts=${attempts.length} reviews=${Object.keys(reviews).length} studied=${studiedIds.size}`,
);
