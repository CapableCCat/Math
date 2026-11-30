import { NODE_MAP, NODES, ancestorClosure, descendantsOf } from '../data';
import type { Track } from '../data/tracks';
import type { NodeMastery, NodeStatus } from './mastery';
import { endOfToday, DAY_MS } from './time';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export interface GoalRef {
  id: string;
  title: string;
  value: number;
  status: NodeStatus;
}

export interface TrackStatus {
  track: Track;
  /** 闭包里最薄弱的环节 = 目标水位 */
  readiness: number;
  avg: number;
  total: number;
  solid: number;
  weak: number;
  unknown: number;
  goals: GoalRef[];
  weakest: GoalRef | null;
}

/** 目标轨道覆盖的全部节点（所有终点的前置闭包） */
export function trackClosure(track: Track): Set<string> {
  const set = new Set<string>();
  for (const goal of track.goals) for (const id of ancestorClosure(goal)) set.add(id);
  return set;
}

export function trackStatus(track: Track, mastery: Map<string, NodeMastery>): TrackStatus {
  const closure = trackClosure(track);
  let readiness = 1;
  let sum = 0;
  let solid = 0;
  let weak = 0;
  let unknown = 0;
  let weakest: GoalRef | null = null;
  let weakestValue = Infinity;

  for (const id of closure) {
    const m = mastery.get(id);
    if (!m) continue;
    readiness = Math.min(readiness, m.value);
    sum += m.value;
    if (m.status === 'solid') solid += 1;
    if (m.status === 'weak') weak += 1;
    if (m.status === 'unknown') unknown += 1;
    if (m.value < weakestValue) {
      weakestValue = m.value;
      weakest = { id, title: NODE_MAP.get(id)?.title ?? id, value: m.value, status: m.status };
    }
  }

  if (!closure.size) readiness = 0;

  return {
    track,
    readiness: closure.size ? readiness : 0,
    avg: closure.size ? sum / closure.size : 0,
    total: closure.size,
    solid,
    weak,
    unknown,
    goals: track.goals
      .filter((id) => NODE_MAP.has(id))
      .map((id) => {
        const m = mastery.get(id);
        return {
          id,
          title: NODE_MAP.get(id)!.title,
          value: m?.value ?? 0.5,
          status: m?.status ?? 'unknown',
        };
      }),
    weakest,
  };
}

export interface GapItem {
  id: string;
  title: string;
  value: number;
  status: NodeStatus;
  depth: number;
  /** 这个断层后面还压着多少个（限定在目标闭包内） */
  blocked: number;
  /** 影响分：越往后压的节点越多、自身越弱，分越高 */
  impact: number;
  reason: string;
}

/** 目标闭包内的断层清单，按「补它的收益」排序 */
export function gapReport(targetId: string, mastery: Map<string, NodeMastery>): GapItem[] {
  const closure = new Set(ancestorClosure(targetId));
  const items: GapItem[] = [];

  for (const id of closure) {
    const m = mastery.get(id);
    const node = NODE_MAP.get(id);
    if (!m || !node) continue;
    if (m.status === 'solid') continue;

    const blocked = descendantsOf(id).filter((d) => closure.has(d)).length;
    const impact = (1 - m.value) * (1 + blocked * 0.35) * (1 + node.difficulty * 0.08);

    let reason: string;
    if (!m.evidence) reason = '还没测过，先确认基础是否在';
    else if (m.status === 'weak') reason = `目前掌握 ${pct(m.value)}，属于薄弱环节`;
    else reason = `目前掌握 ${pct(m.value)}，还没到稳固线`;
    if (blocked > 0) reason += `，后面压着 ${blocked} 个节点`;

    items.push({
      id,
      title: node.title,
      value: m.value,
      status: m.status,
      depth: node.depth,
      blocked,
      impact,
      reason,
    });
  }

  return items.sort((a, b) => b.impact - a.impact || a.depth - b.depth);
}

export interface Candidate {
  id: string;
  title: string;
  value: number;
  status: NodeStatus;
  /** 前置是否全部稳固 */
  ready: boolean;
  /** 直接或间接被它挡住的节点数 */
  blocked: number;
  score: number;
  reason: string;
}

/** 可以开始学的「前沿节点」：前置没有薄弱项 */
export function frontierCandidates(
  mastery: Map<string, NodeMastery>,
  track: Track,
  limit = 6,
): Candidate[] {
  const closure = trackClosure(track);
  const out: Candidate[] = [];

  for (const node of NODES) {
    const m = mastery.get(node.id);
    if (!m || m.status === 'solid') continue;

    let ready = true;
    let blockedByWeak: string | null = null;
    for (const p of node.prereqs) {
      const pm = mastery.get(p);
      const pv = pm?.value ?? 0.5;
      if (pv < 0.5) {
        blockedByWeak = p;
        break;
      }
      if (pv < 0.75) ready = false;
    }
    if (blockedByWeak) continue;

    const inTrack = closure.has(node.id);
    const relevance = inTrack ? 1 : track.focus.includes(node.stage) ? 0.5 : 0.25;
    const blocked = descendantsOf(node.id).length;
    const depthPenalty = 1 / (1 + node.depth * 0.06);
    const need = 1 - m.value + 0.25;
    const score = relevance * (1 + blocked * 0.05) * need * depthPenalty * (ready ? 1.4 : 1);

    out.push({
      id: node.id,
      title: node.title,
      value: m.value,
      status: m.status,
      ready,
      blocked,
      score,
      reason: ready
        ? `前置已经稳固${blocked ? `，学完能解锁 ${blocked} 个节点` : ''}`
        : `前置还有没稳固的地方${blocked ? `，学完能解锁 ${blocked} 个节点` : ''}`,
    });
  }

  return out.sort((a, b) => b.score - a.score).slice(0, limit);
}

export interface PlanItem {
  kind: 'gap' | 'learn' | 'review';
  node: string;
  title: string;
  reason: string;
  meta: string;
  /** 一键进入的动作目标 */
  href: string;
}

export interface DailyPlan {
  gap: PlanItem | null;
  learn: PlanItem | null;
  review: PlanItem | null;
  /** 今天到期的复习节点数 */
  dueCount: number;
  /** 已到期的节点 */
  dueNodes: { id: string; title: string; value: number; overdueDays: number }[];
}

export function dueMasteryList(mastery: Map<string, NodeMastery>, now = Date.now()) {
  const limit = endOfToday(now);
  const list: { id: string; title: string; value: number; overdueDays: number; due: number }[] = [];
  for (const m of mastery.values()) {
    if (m.due == null || m.due > limit) continue;
    list.push({
      id: m.id,
      title: NODE_MAP.get(m.id)?.title ?? m.id,
      value: m.value,
      overdueDays: Math.max(0, Math.floor((limit - m.due) / DAY_MS)),
      due: m.due,
    });
  }
  return list.sort((a, b) => a.due - b.due || a.value - b.value);
}

export function buildDailyPlan(
  mastery: Map<string, NodeMastery>,
  track: Track,
  now = Date.now(),
): DailyPlan {
  const due = dueMasteryList(mastery, now);
  const dueCount = due.length;

  // 1) 找断层：从目标轨道里最薄弱的终点往上追
  const status = trackStatus(track, mastery);
  let target = status.weakest?.id;
  if (!target) {
    const first = track.goals.find((id) => NODE_MAP.has(id));
    target = first;
  }
  let gap: PlanItem | null = null;
  if (target) {
    const gaps = gapReport(target, mastery);
    const top = gaps[0];
    if (top && top.value < 0.7) {
      gap = {
        kind: 'gap',
        node: top.id,
        title: top.title,
        reason: top.reason,
        meta: `${top.blocked} 个后续 · 难度 ${NODE_MAP.get(top.id)?.difficulty ?? '-'}`,
        href: `/node/${top.id}`,
      };
    }
  }

  // 2) 找新学：前沿节点里最值得推进的
  const cands = frontierCandidates(mastery, track, 3);
  const learnOne = cands.find((c) => c.id !== gap?.node);
  const learn: PlanItem | null = learnOne
    ? {
        kind: 'learn',
        node: learnOne.id,
        title: learnOne.title,
        reason: learnOne.reason,
        meta: `难度 ${NODE_MAP.get(learnOne.id)?.difficulty ?? '-'} · 掌握 ${pct(learnOne.value)}`,
        href: `/node/${learnOne.id}`,
      }
    : null;

  // 3) 复习：优先逾期最久、掌握度最低的
  let review: PlanItem | null = null;
  if (due.length) {
    const pick = due[0];
    review = {
      kind: 'review',
      node: pick.id,
      title: pick.title,
      reason: pick.overdueDays > 0 ? `已经逾期 ${pick.overdueDays} 天` : '今天到期',
      meta: `掌握 ${pct(pick.value)} · 共 ${dueCount} 个到期`,
      href: `/review`,
    };
  }

  return { gap, learn, review, dueCount, dueNodes: due.map((d) => ({ ...d })) };
}

/** 按依赖顺序排列的补漏路线 */
export function repairPath(ids: string[]): string[] {
  return ids.slice().sort((a, b) => (NODE_MAP.get(a)?.depth ?? 0) - (NODE_MAP.get(b)?.depth ?? 0));
}
