import { BRANCHES, NODES, QUESTION_MAP, STAGES } from '../data';
import type { BranchId, Stage } from '../data/types';
import type { Attempt, ReviewState, SelfAssess, Settings } from './types';
import { intervalDays } from './srs';
import { DAY_MS } from './time';

export type NodeStatus = 'unknown' | 'weak' | 'learning' | 'solid';

export interface NodeMastery {
  id: string;
  /** 0–1 的掌握度估计 */
  value: number;
  status: NodeStatus;
  /** 主节点作答次数 */
  attempts: number;
  correct: number;
  /** 最近一次作答/自评时间 */
  lastAt: number | null;
  /** 是否有任何证据（答题或自评） */
  evidence: boolean;
  /** 下次复习时间，null 表示还没开始 */
  due: number | null;
  reps: number;
}

/** 新节点的先验：0.5，权重 1.5（相当于「答对 1.5 题」的份量） */
const PRIOR_VALUE = 0.5;
const PRIOR_WEIGHT = 1.5;
/** 记忆保鲜：100 天衰减到 1/e */
const RECENCY_TAU = 100;

export const STATUS_LABEL: Record<NodeStatus, string> = {
  unknown: '未测',
  weak: '薄弱',
  learning: '在学',
  solid: '稳固',
};

export function statusOf(value: number, evidence: boolean, solidAt: number): NodeStatus {
  if (!evidence) return 'unknown';
  if (value < 0.5) return 'weak';
  if (value < solidAt) return 'learning';
  return 'solid';
}

export interface MasteryInput {
  attempts: Attempt[];
  reviews?: Record<string, ReviewState>;
  selfAssess?: Record<string, SelfAssess[]>;
  settings?: Pick<Settings, 'solidAt'>;
  now?: number;
}

export function computeMastery(input: MasteryInput): Map<string, NodeMastery> {
  const { attempts, reviews = {}, selfAssess = {}, settings, now = Date.now() } = input;
  const solidAt = settings?.solidAt ?? 0.8;

  const acc = new Map<string, { w: number; c: number; n: number; ok: number; last: number }>();

  const ensure = (id: string) => {
    let a = acc.get(id);
    if (!a) {
      a = { w: 0, c: 0, n: 0, ok: 0, last: 0 };
      acc.set(id, a);
    }
    return a;
  };

  for (const at of attempts) {
    const q = QUESTION_MAP.get(at.qid);
    const primary = at.node || q?.node;
    if (!primary) continue;
    const ageDays = Math.max(0, (now - at.ts) / DAY_MS);
    const recency = Math.exp(-ageDays / RECENCY_TAU);
    const score = at.correct ? 1 : 0;

    const p = ensure(primary);
    p.w += recency;
    p.c += recency * score;
    p.n += 1;
    if (at.correct) p.ok += 1;
    p.last = Math.max(p.last, at.ts);

    for (const alt of q?.also ?? []) {
      if (alt === primary) continue;
      const a = ensure(alt);
      const w = 0.45 * recency;
      a.w += w;
      a.c += w * score;
      a.last = Math.max(a.last, at.ts);
    }
  }

  const out = new Map<string, NodeMastery>();

  for (const node of NODES) {
    const a = acc.get(node.id);
    let value = PRIOR_VALUE;
    let evidence = false;
    let lastAt: number | null = null;

    if (a && a.w > 0) {
      value = (a.c + PRIOR_VALUE * PRIOR_WEIGHT) / (a.w + PRIOR_WEIGHT);
      evidence = true;
      lastAt = a.last || null;
    }

    const self = selfAssess[node.id];
    if (self && self.length) {
      const latest = self[self.length - 1];
      evidence = true;
      lastAt = Math.max(lastAt ?? 0, latest.at);
      if (latest.level >= 3) value = Math.max(value, 0.72);
      else if (latest.level <= 1) value = Math.min(value, 0.4);
    }

    // 长期不碰，能力会「回潮」
    if (lastAt) {
      const ageDays = Math.max(0, (now - lastAt) / DAY_MS);
      if (ageDays > 45) {
        const decay = Math.min(0.22, ((ageDays - 45) / 120) * 0.22);
        value = Math.max(PRIOR_VALUE * 0.8, value - decay);
      }
    }

    value = Math.max(0, Math.min(1, value));

    const rs = reviews[node.id];
    let due: number | null = null;
    if (rs) due = rs.due;
    else if (lastAt) due = lastAt + intervalDays(value) * DAY_MS;

    out.set(node.id, {
      id: node.id,
      value,
      status: statusOf(value, evidence, solidAt),
      attempts: a?.n ?? 0,
      correct: a?.ok ?? 0,
      lastAt,
      evidence,
      due,
      reps: rs?.reps ?? 0,
    });
  }

  return out;
}

export function averageMastery(ids: Iterable<string>, mastery: Map<string, NodeMastery>): number {
  let sum = 0;
  let n = 0;
  for (const id of ids) {
    const m = mastery.get(id);
    if (!m) continue;
    sum += m.value;
    n += 1;
  }
  return n ? sum / n : 0;
}

export function minMastery(ids: Iterable<string>, mastery: Map<string, NodeMastery>): { id: string; value: number } | null {
  let best: { id: string; value: number } | null = null;
  for (const id of ids) {
    const m = mastery.get(id);
    if (!m) continue;
    if (!best || m.value < best.value) best = { id, value: m.value };
  }
  return best;
}

export function countByStatus(mastery: Map<string, NodeMastery>): Record<NodeStatus, number> {
  const out: Record<NodeStatus, number> = { unknown: 0, weak: 0, learning: 0, solid: 0 };
  for (const m of mastery.values()) out[m.status] += 1;
  return out;
}

export interface GroupStat {
  key: string;
  label: string;
  total: number;
  solid: number;
  weak: number;
  unknown: number;
  avg: number;
}

export function groupByStage(mastery: Map<string, NodeMastery>): GroupStat[] {
  return STAGES.map((stage: Stage) => {
    const nodes = NODES.filter((n) => n.stage === stage);
    return {
      key: stage,
      label: '',
      total: nodes.length,
      solid: nodes.filter((n) => mastery.get(n.id)?.status === 'solid').length,
      weak: nodes.filter((n) => mastery.get(n.id)?.status === 'weak').length,
      unknown: nodes.filter((n) => !mastery.get(n.id)?.evidence).length,
      avg: averageMastery(nodes.map((n) => n.id), mastery),
    };
  });
}

export function groupByBranch(mastery: Map<string, NodeMastery>): GroupStat[] {
  return BRANCHES.map((branch: BranchId) => {
    const nodes = NODES.filter((n) => n.branch === branch);
    return {
      key: branch,
      label: '',
      total: nodes.length,
      solid: nodes.filter((n) => mastery.get(n.id)?.status === 'solid').length,
      weak: nodes.filter((n) => mastery.get(n.id)?.status === 'weak').length,
      unknown: nodes.filter((n) => !mastery.get(n.id)?.evidence).length,
      avg: averageMastery(nodes.map((n) => n.id), mastery),
    } as GroupStat;
  });
}
