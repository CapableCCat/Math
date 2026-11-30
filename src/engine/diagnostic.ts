import { NODES, NODE_MAP, QUESTIONS_BY_NODE, ancestorClosure, descendantsOf } from '../data';
import type { Question } from '../data/types';
import type { Track } from '../data/tracks';
import type { NodeMastery } from './mastery';
import { trackClosure } from './recommend';

export type DiagnosticMode = 'scan' | 'target' | 'node' | 'review' | 'mistake';

export interface DiagnosticPlan {
  mode: DiagnosticMode;
  title: string;
  subtitle: string;
  questions: Question[];
  nodeIds: string[];
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function questionsOf(nodeId: string): Question[] {
  return QUESTIONS_BY_NODE.get(nodeId) ?? [];
}

interface PickOpts {
  perNode: number;
  used: Set<string>;
  /** 优先取第几题（0 表示从最简单开始） */
  from?: number;
}

function pick(nodeId: string, opts: PickOpts): Question[] {
  const pool = questionsOf(nodeId).filter((q) => !opts.used.has(q.id));
  if (!pool.length) return [];
  const ordered = pool.slice().sort((a, b) => a.level - b.level);
  const start = Math.min(opts.from ?? 0, Math.max(0, ordered.length - 1));
  const rotated = [...ordered.slice(start), ...ordered.slice(0, start)];
  const out = rotated.slice(0, opts.perNode);
  for (const q of out) opts.used.add(q.id);
  return out;
}

function orderedNodes(ids: string[]): string[] {
  return ids.slice().sort((a, b) => (NODE_MAP.get(a)?.depth ?? 0) - (NODE_MAP.get(b)?.depth ?? 0));
}

/** 基线扫描：按学段铺开，覆盖主干与支线，优先没测过的地方 */
export function buildScan(mastery: Map<string, NodeMastery>, track: Track, count = 15): DiagnosticPlan {
  const closure = trackClosure(track);
  const scored = NODES.filter((n) => n.questionCount > 0).map((n) => {
    const m = mastery.get(n.id);
    let score = 0;
    if (!m?.evidence) score += 3;
    if (m?.status === 'weak') score += 2;
    if (m?.status === 'learning') score += 1;
    if (closure.has(n.id)) score += 2.2;
    else if (track.focus.includes(n.stage)) score += 0.8;
    score += (1 - Math.abs(n.difficulty - 3) / 4) * 0.9;
    // 太靠前的节点信息量低，稍微压一压
    score -= n.depth * 0.05;
    return { node: n, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const perStage = new Map<string, number>();
  const perBranch = new Map<string, number>();
  const chosen: string[] = [];

  for (const { node } of scored) {
    if (chosen.length >= Math.min(count, 12)) break;
    const s = perStage.get(node.stage) ?? 0;
    const b = perBranch.get(node.branch) ?? 0;
    if (s >= 3) continue;
    if (b >= 3) continue;
    chosen.push(node.id);
    perStage.set(node.stage, s + 1);
    perBranch.set(node.branch, b + 1);
  }

  // 前沿节点（能马上开始学的）优先出现在扫描里
  const used = new Set<string>();
  const questions: Question[] = [];
  const ordered = orderedNodes(chosen);
  for (const id of ordered) {
    const want = questions.length < count ? 2 : 1;
    const m = mastery.get(id);
    const from = m?.status === 'weak' ? 0 : 0;
    questions.push(...pick(id, { perNode: want, used, from }));
    if (questions.length >= count) break;
  }

  return {
    mode: 'scan',
    title: '基线扫描',
    subtitle: '15 题左右，把六个学段各摸一遍，先知道墙在哪。',
    questions: shuffle(questions).slice(0, count),
    nodeIds: [...new Set(questions.map((q) => q.node))],
  };
}

/** 目标倒推：从某个终点往回追它的前置链 */
export function buildTarget(mastery: Map<string, NodeMastery>, targetId: string, count = 12): DiagnosticPlan {
  const target = NODE_MAP.get(targetId);
  const closure = ancestorClosure(targetId);
  const withQ = closure.filter((id) => (QUESTIONS_BY_NODE.get(id)?.length ?? 0) > 0);

  const scored = withQ.map((id) => {
    const m = mastery.get(id);
    const node = NODE_MAP.get(id)!;
    let score = 0;
    if (!m?.evidence) score += 3;
    if (m?.status === 'weak') score += 2.5;
    else if (m?.status === 'learning') score += 1;
    else if (m?.status === 'solid') score -= 2;
    score += descendantsOf(id).filter((d) => closure.includes(d)).length * 0.15;
    score -= node.depth * 0.03;
    return { id, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const used = new Set<string>();
  const questions: Question[] = [];
  const chosen: string[] = [];

  for (const { id } of scored) {
    if (questions.length >= count) break;
    const remaining = count - questions.length;
    const want = Math.min(2, remaining);
    const got = pick(id, { perNode: want, used });
    if (got.length) {
      questions.push(...got);
      chosen.push(id);
    }
  }

  return {
    mode: 'target',
    title: target ? `目标倒推 · ${target.title}` : '目标倒推',
    subtitle: target
      ? `顺着「${target.title}」往前追 ${closure.length} 个前置，看断层落在哪一层。`
      : '从目标往回追前置链。',
    questions: shuffle(questions).slice(0, count),
    nodeIds: chosen,
  };
}

/** 单点体检：一个节点 + 它的直接前置 */
export function buildNode(mastery: Map<string, NodeMastery>, nodeId: string): DiagnosticPlan {
  const node = NODE_MAP.get(nodeId);
  const used = new Set<string>();
  const questions: Question[] = [];

  questions.push(...pick(nodeId, { perNode: 3, used }));
  // 前置里掌握度最低的先测：本节点答错时，最可能断在那一块
  const prereqs = (node?.prereqs ?? [])
    .filter((id) => (QUESTIONS_BY_NODE.get(id)?.length ?? 0) > 0)
    .sort((a, b) => (mastery.get(a)?.value ?? 0.5) - (mastery.get(b)?.value ?? 0.5));
  for (const p of prereqs.slice(0, 3)) {
    questions.push(...pick(p, { perNode: 1, used }));
  }

  return {
    mode: 'node',
    title: node ? `单点体检 · ${node.title}` : '单点体检',
    subtitle: '先测本节点，再抽 1 题验证直接前置还在不在。',
    questions,
    nodeIds: [...new Set(questions.map((q) => q.node))],
  };
}

/** 到期复习 */
export function buildReview(mastery: Map<string, NodeMastery>, nodeIds: string[], perNode = 2): DiagnosticPlan {
  const used = new Set<string>();
  const questions: Question[] = [];
  const ordered = orderedNodes(nodeIds);
  for (const id of ordered) {
    const m = mastery.get(id);
    const from = m && m.value < 0.6 ? 0 : 1;
    questions.push(...pick(id, { perNode, used, from }));
  }
  return {
    mode: 'review',
    title: '到期复习',
    subtitle: `${nodeIds.length} 个节点到点了，做一遍再往后推间隔。`,
    questions: shuffle(questions),
    nodeIds: ordered,
  };
}

export function buildDiagnostic(
  mode: DiagnosticMode,
  mastery: Map<string, NodeMastery>,
  opts: { track: Track; targetId?: string; nodeId?: string; nodeIds?: string[]; count?: number },
): DiagnosticPlan {
  switch (mode) {
    case 'scan':
      return buildScan(mastery, opts.track, opts.count ?? 15);
    case 'target':
      return buildTarget(mastery, opts.targetId ?? opts.track.goals[0] ?? 'c-fn-limit', opts.count ?? 12);
    case 'node':
    case 'mistake':
      return buildNode(mastery, opts.nodeId ?? opts.track.goals[0] ?? 'c-fn-limit');
    case 'review':
      return buildReview(mastery, opts.nodeIds ?? []);
  }
}

/** 答错时，从直接前置里补一道「追问」 */
export function prerequisiteFollowUp(nodeId: string, used: Set<string>): Question | null {
  const node = NODE_MAP.get(nodeId);
  if (!node) return null;
  for (const p of node.prereqs) {
    const got = pick(p, { perNode: 1, used });
    if (got.length) return got[0];
  }
  return null;
}
