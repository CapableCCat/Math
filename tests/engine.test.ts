import { describe, expect, it } from 'vitest';
import { averageMastery, computeMastery, statusOf } from '../src/engine/mastery';
import { daysUntil, fmtDue, intervalDays, scheduleReview } from '../src/engine/srs';
import { accuracy, dailyBuckets, rollingAccuracy, streakInfo } from '../src/engine/stats';
import { buildScan, buildTarget } from '../src/engine/diagnostic';
import { buildDailyPlan, frontierCandidates, gapReport, trackStatus } from '../src/engine/recommend';
import { getTrack } from '../src/data/tracks';
import { ancestorClosure, NODE_MAP } from '../src/data';
import type { Attempt, SelfAssess } from '../src/engine/types';
import { DEFAULT_SETTINGS } from '../src/engine/types';
import { collectWrongItems, isCorrected, remainingToFix } from '../src/engine/mistakes';

const DAY = 86_400_000;
const NOW = Date.UTC(2026, 10, 30, 4, 0, 0);

function attempt(qid: string, node: string, correct: boolean, daysAgo: number): Attempt {
  return { id: `${qid}-${daysAgo}`, qid, node, correct, chosen: correct ? 'A' : 'B', ts: NOW - daysAgo * DAY, mode: 'practice' };
}

function build(attempts: Attempt[], extra: { selfAssess?: Record<string, SelfAssess[]> } = {}) {
  return computeMastery({ attempts, selfAssess: extra.selfAssess ?? {}, settings: DEFAULT_SETTINGS, now: NOW });
}

const passed = (node: string, n = 3) => Array.from({ length: n }, (_, i) => attempt(`x-${node}-${i}`, node, true, 1));

describe('mastery', () => {
  it('没有作答的节点是未测', () => {
    const m = build([]);
    const node = m.get('j-quad-fn')!;
    expect(node.evidence).toBe(false);
    expect(node.status).toBe('unknown');
  });

  it('连对会上到稳固，连错会掉到薄弱', () => {
    const good = build(passed('j-quad-fn', 2));
    const bad = build([0, 1, 2, 3].map((i) => attempt(`b${i}`, 'j-quad-fn', false, 1)));
    expect(good.get('j-quad-fn')!.value).toBeGreaterThan(0.65);
    expect(bad.get('j-quad-fn')!.value).toBeLessThan(0.4);
    expect(good.get('j-quad-fn')!.status).toBe('learning');
    expect(bad.get('j-quad-fn')!.status).toBe('weak');
    // 做更多题、隔得更近才会上到稳固
    const solid = build(Array.from({ length: 12 }, (_, i) => attempt(`s${i}`, 'j-quad-fn', true, 0)));
    expect(solid.get('j-quad-fn')!.status).toBe('solid');
  });

  it('statusOf 的三个分界点', () => {
    expect(statusOf(0.9, false, 0.8)).toBe('unknown');
    expect(statusOf(0.4, true, 0.8)).toBe('weak');
    expect(statusOf(0.6, true, 0.8)).toBe('learning');
    expect(statusOf(0.85, true, 0.8)).toBe('solid');
  });

  it('同样的作答放久了会衰减', () => {
    const fresh = build(passed('j-quad-fn'));
    const stale = build([0, 1, 2].map((i) => attempt(`q${i}`, 'j-quad-fn', true, 200)));
    expect(stale.get('j-quad-fn')!.value).toBeLessThan(fresh.get('j-quad-fn')!.value);
  });

  it('自评「有把握」会记录证据并抬到及格线', () => {
    const m = build([], { selfAssess: { 'p-count': [{ level: 3, at: NOW }] } });
    const node = m.get('p-count')!;
    expect(node.evidence).toBe(true);
    expect(node.value).toBeGreaterThanOrEqual(0.7);
  });

  it('averageMastery 按给定节点求均值', () => {
    const m = build(passed('p-count'));
    expect(averageMastery(['p-count'], m)).toBeGreaterThan(0.5);
    expect(averageMastery([], m)).toBe(0);
  });
});

describe('srs', () => {
  it('掌握得越好，间隔越长', () => {
    expect(intervalDays(0.2)).toBeLessThan(intervalDays(0.6));
    expect(intervalDays(0.6)).toBeLessThan(intervalDays(0.95));
  });

  it('排期在未来，重复复习会拉长间隔', () => {
    const first = scheduleReview(undefined, 0.8, 'j-sim', NOW);
    expect(first.due).toBeGreaterThan(NOW);
    const second = scheduleReview({ ...first, due: NOW }, 0.8, 'j-sim', NOW);
    expect(second.interval).toBeGreaterThanOrEqual(first.interval);
    expect(second.reps).toBe(2);
  });

  it('fmtDue / daysUntil 的措辞', () => {
    expect(fmtDue(null, NOW)).toContain('未安排');
    expect(daysUntil(NOW + 2 * DAY, NOW)).toBe(2);
    expect(fmtDue(NOW - DAY, NOW)).toContain('逾期');
  });
});

describe('stats', () => {
  it('连击按天算，今天没做就从昨天续', () => {
    const s = streakInfo([attempt('a', 'p-count', true, 1), attempt('b', 'p-count', true, 2)], NOW);
    expect(s.current).toBe(2);
    expect(s.todayAnswered).toBe(0);
  });

  it('准确率与滚动窗口', () => {
    const list = [true, true, false, false].map((c, i) => attempt(`q${i}`, 'p-count', c, 0));
    expect(accuracy(list).rate).toBe(0.5);
    expect(rollingAccuracy(list, 2).at(-1)!.rate).toBe(0);
  });

  it('每日分桶长度固定，最后一格是今天', () => {
    const buckets = dailyBuckets([attempt('a', 'p-count', true, 0)], 7, NOW);
    expect(buckets).toHaveLength(7);
    expect(buckets.at(-1)!.answered).toBe(1);
  });
});

describe('diagnostic', () => {
  it('基线扫描：题量受控、不重复、只出有题的节点', () => {
    const m = build([]);
    const plan = buildScan(m, getTrack('foundation'), 15);
    expect(plan.mode).toBe('scan');
    expect(plan.questions.length).toBeGreaterThan(5);
    expect(plan.questions.length).toBeLessThanOrEqual(15);
    expect(new Set(plan.questions.map((q) => q.id)).size).toBe(plan.questions.length);
  });

  it('目标倒推只从目标闭包里出题', () => {
    const m = build([]);
    const plan = buildTarget(m, 'j-quad-fn', 12);
    expect(plan.questions.length).toBeGreaterThan(0);
    const allowed = new Set([...ancestorClosure('j-quad-fn'), 'j-quad-fn']);
    for (const q of plan.questions) expect(allowed.has(q.node)).toBe(true);
  });
});

describe('recommend', () => {
  const foundation = getTrack('foundation');

  it('目标就绪度不超过闭包里最弱的一环', () => {
    const m = build(passed('j-quad-fn'));
    const st = trackStatus(foundation, m);
    expect(st.total).toBeGreaterThan(1);
    expect(st.readiness).toBeLessThanOrEqual(st.weakest?.value ?? 1);
  });

  it('断层按收益从高到低排', () => {
    const m = build([]);
    const gaps = gapReport('c-series', m);
    expect(gaps.length).toBeGreaterThan(2);
    expect(gaps[0].impact).toBeGreaterThanOrEqual(gaps[gaps.length - 1].impact);
  });

  it('前沿候选的前置都过线了', () => {
    const m = build(passed('p-count', 6));
    const list = frontierCandidates(m, foundation, 6);
    expect(list.length).toBeGreaterThan(0);
    for (const c of list) {
      const node = NODE_MAP.get(c.id)!;
      for (const p of node.prereqs) expect(m.get(p)?.value ?? 0).toBeGreaterThanOrEqual(0.5);
    }
  });

  it('今日计划能给出至少一件事', () => {
    const m = build(passed('p-count'));
    const plan = buildDailyPlan(m, foundation, NOW);
    expect(Boolean(plan.learn || plan.gap || plan.review)).toBe(true);
    expect(Array.isArray(plan.dueNodes)).toBe(true);
  });
});

describe('错题聚合', () => {
  const at = (qid: string, correct: boolean, ts: number) => ({
    id: `${qid}-${ts}`,
    qid,
    node: 'c-fn-limit',
    correct,
    chosen: 'A',
    ts,
    mode: 'practice' as const,
  });

  it('没答错的题不进错题本', () => {
    const items = collectWrongItems([at('q1', true, 1), at('q2', true, 2)], {});
    expect(items).toHaveLength(0);
  });

  it('错两次记两次，末尾连对数按最近的算', () => {
    const items = collectWrongItems(
      [at('q1', false, 1), at('q1', false, 2), at('q1', true, 3)],
      {},
    );
    expect(items[0].wrong).toBe(2);
    expect(items[0].count).toBe(3);
    expect(items[0].tailCorrect).toBe(1);
    expect(items[0].lastCorrect).toBe(true);
  });

  it('连对一次还不算订正，连对两次才算', () => {
    const once = collectWrongItems([at('q1', false, 1), at('q1', true, 2)], {});
    expect(isCorrected(once[0])).toBe(false);
    expect(remainingToFix(once[0])).toBe(1);

    const twice = collectWrongItems([at('q1', false, 1), at('q1', true, 2), at('q1', true, 3)], {});
    expect(isCorrected(twice[0])).toBe(true);
    expect(remainingToFix(twice[0])).toBe(0);
  });

  it('对一次又错，连对数清零', () => {
    const items = collectWrongItems(
      [at('q1', false, 1), at('q1', true, 2), at('q1', false, 3)],
      {},
    );
    expect(items[0].tailCorrect).toBe(0);
    expect(remainingToFix(items[0])).toBe(2);
  });

  it('手动标了订正就算订正', () => {
    const items = collectWrongItems([at('q1', false, 1)], {
      q1: { correctedAt: 10, at: 10 },
    });
    expect(isCorrected(items[0])).toBe(true);
    expect(remainingToFix(items[0])).toBe(0);
  });
});
