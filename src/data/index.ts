import { SKELETON } from './skeleton';
import { CONTENT, QUESTIONS } from './content';
import type { KnowledgeNode, NodeContent, Question, Stage, BranchId } from './types';
import { STAGE_META, BRANCH_META } from './types';

const emptyContent: NodeContent = {
  summary: '',
  keyPoints: [],
};

/** 补齐缺失字段，保证界面永远拿得到可用结构 */
function normalizeContent(raw?: NodeContent): NodeContent {
  if (!raw) return emptyContent;
  return {
    ...raw,
    summary: raw.summary ?? '',
    keyPoints: Array.isArray(raw.keyPoints) ? raw.keyPoints : [],
    formulas: raw.formulas ?? [],
    pitfalls: raw.pitfalls ?? [],
    examples: raw.examples ?? [],
  };
}

const childrenMap = new Map<string, string[]>();
for (const s of SKELETON) {
  for (const p of s.prereqs) {
    const arr = childrenMap.get(p);
    if (arr) arr.push(s.id);
    else childrenMap.set(p, [s.id]);
  }
}

const questionsByNode = new Map<string, Question[]>();
for (const q of QUESTIONS) {
  const arr = questionsByNode.get(q.node);
  if (arr) arr.push(q);
  else questionsByNode.set(q.node, [q]);
}
for (const arr of questionsByNode.values()) arr.sort((a, b) => a.level - b.level);

const depthCache = new Map<string, number>();
function computeDepth(id: string, guard = new Set<string>()): number {
  const cached = depthCache.get(id);
  if (cached !== undefined) return cached;
  if (guard.has(id)) return 0;
  guard.add(id);
  const node = SKELETON.find((n) => n.id === id);
  if (!node) return 0;
  let d = 0;
  for (const p of node.prereqs) d = Math.max(d, computeDepth(p, guard) + 1);
  depthCache.set(id, d);
  return d;
}

export const NODES: KnowledgeNode[] = SKELETON.map((s) => {
  const content = normalizeContent(CONTENT[s.id]);
  const qs = questionsByNode.get(s.id) ?? [];
  return {
    ...s,
    content,
    children: (childrenMap.get(s.id) ?? []).slice().sort(),
    depth: computeDepth(s.id),
    questionCount: qs.length,
    missingContent: !CONTENT[s.id] || content.keyPoints.length === 0,
  };
});

export const NODE_MAP = new Map(NODES.map((n) => [n.id, n]));
export const QUESTION_MAP = new Map(QUESTIONS.map((q) => [q.id, q]));
export const QUESTIONS_BY_NODE = questionsByNode;

export function getNode(id: string): KnowledgeNode | undefined {
  return NODE_MAP.get(id);
}

export function nodeTitle(id: string): string {
  return NODE_MAP.get(id)?.title ?? id;
}

/** 所有节点按「依赖深度 → 学段 → 标题」排序，天然是合法的拓扑序 */
export const TOPO_NODES: KnowledgeNode[] = NODES.slice().sort(
  (a, b) =>
    a.depth - b.depth ||
    STAGE_META[a.stage].order - STAGE_META[b.stage].order ||
    a.branch.localeCompare(b.branch) ||
    a.title.localeCompare(b.title, 'zh-CN'),
);

const ancestorCache = new Map<string, string[]>();
/** 全部前置（传递闭包，不含自身） */
export function ancestorsOf(id: string): string[] {
  const hit = ancestorCache.get(id);
  if (hit) return hit;
  const out = new Set<string>();
  const stack = [...(NODE_MAP.get(id)?.prereqs ?? [])];
  const guard = new Set<string>();
  while (stack.length) {
    const cur = stack.pop()!;
    if (guard.has(cur)) continue;
    guard.add(cur);
    out.add(cur);
    for (const p of NODE_MAP.get(cur)?.prereqs ?? []) stack.push(p);
  }
  const arr = [...out].sort((a, b) => (NODE_MAP.get(a)?.depth ?? 0) - (NODE_MAP.get(b)?.depth ?? 0));
  ancestorCache.set(id, arr);
  return arr;
}

/** 全部后继（传递闭包，不含自身） */
export function descendantsOf(id: string): string[] {
  const out = new Set<string>();
  const stack = [...(NODE_MAP.get(id)?.children ?? [])];
  const guard = new Set<string>();
  while (stack.length) {
    const cur = stack.pop()!;
    if (guard.has(cur)) continue;
    guard.add(cur);
    out.add(cur);
    for (const c of NODE_MAP.get(cur)?.children ?? []) stack.push(c);
  }
  return [...out].sort((a, b) => (NODE_MAP.get(a)?.depth ?? 0) - (NODE_MAP.get(b)?.depth ?? 0));
}

/** 闭包：自身 + 全部前置 */
export function ancestorClosure(id: string): string[] {
  return [...ancestorsOf(id), id];
}

export function sortByDepth(ids: string[]): string[] {
  return ids
    .slice()
    .sort(
      (a, b) =>
        (NODE_MAP.get(a)?.depth ?? 0) - (NODE_MAP.get(b)?.depth ?? 0) ||
        a.localeCompare(b),
    );
}

// ── 检索 ─────────────────────────────────────────────

function norm(s: string): string {
  return s.toLowerCase().replace(/\s+/g, '');
}

export function searchNodes(query: string, limit = 12): KnowledgeNode[] {
  const q = norm(query);
  if (!q) return [];
  const scored: { node: KnowledgeNode; score: number }[] = [];
  for (const node of NODES) {
    let score = 0;
    const title = norm(node.title);
    if (title === q) score = 100;
    else if (title.startsWith(q)) score = 80;
    else if (title.includes(q)) score = 60;
    if (node.aliases?.some((a) => norm(a).includes(q))) score = Math.max(score, 55);
    if (norm(node.id).includes(q)) score = Math.max(score, 40);
    if (node.content.summary && norm(node.content.summary).includes(q)) score = Math.max(score, 20);
    if (score > 0) scored.push({ node, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.node.depth - b.node.depth)
    .slice(0, limit)
    .map((s) => s.node);
}

// ── 分组 ─────────────────────────────────────────────

export const STAGES: Stage[] = (Object.keys(STAGE_META) as Stage[]).sort(
  (a, b) => STAGE_META[a].order - STAGE_META[b].order,
);

export const BRANCHES: BranchId[] = (
  ['number', 'algebra', 'function', 'geometry', 'stat', 'calculus', 'linear', 'prob', 'counting', 'gongkao'] as BranchId[]
).filter((b) => NODES.some((n) => n.branch === b));

export function nodesByStage(stage: Stage): KnowledgeNode[] {
  return TOPO_NODES.filter((n) => n.stage === stage);
}

export function nodesByBranch(branch: BranchId): KnowledgeNode[] {
  return TOPO_NODES.filter((n) => n.branch === branch);
}

export const DATA_STATS = {
  nodes: NODES.length,
  questions: QUESTIONS.length,
  missingContent: NODES.filter((n) => n.missingContent).length,
  nodesWithoutQuestions: NODES.filter((n) => n.questionCount === 0).length,
  stages: STAGES.length,
  branches: BRANCHES.length,
};

export { SKELETON, CONTENT, QUESTIONS };
export { STAGE_META, BRANCH_META };
export type { KnowledgeNode, NodeContent, Question, Stage, BranchId };
