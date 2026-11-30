import type { Attempt, MistakeMeta, MistakeReason } from './types';

/** 连对几次才算订正。一次对容易是蒙的，两次才算是真的会了 */
export const CORRECT_STREAK_TO_FIX = 2;

export interface WrongItem {
  qid: string;
  node: string;
  /** 答过几次 */
  count: number;
  /** 答错几次 */
  wrong: number;
  /** 末尾连续答对几次（最近一次在前算） */
  tailCorrect: number;
  lastAt: number;
  lastCorrect: boolean;
  reason?: MistakeReason;
  correctedAt?: number;
  note?: string;
}

/**
 * 把作答记录聚合成「错题」列表。判错的题只要后来没连着答对两次，就还算待订正。
 * 只看有错过的题；一次就对的不进错题本。
 */
export function collectWrongItems(
  attempts: Attempt[],
  mistakes: Record<string, MistakeMeta>,
): WrongItem[] {
  const map = new Map<
    string,
    { node: string; count: number; wrong: number; lastAt: number; lastCorrect: boolean; tailCorrect: number }
  >();

  const sorted = [...attempts].sort((a, b) => a.ts - b.ts);
  for (const a of sorted) {
    const cur =
      map.get(a.qid) ??
      { node: a.node, count: 0, wrong: 0, lastAt: 0, lastCorrect: false, tailCorrect: 0 };
    cur.node = a.node || cur.node;
    cur.count += 1;
    if (a.correct) {
      cur.tailCorrect += 1;
      cur.lastCorrect = true;
    } else {
      cur.wrong += 1;
      cur.tailCorrect = 0;
      cur.lastCorrect = false;
    }
    cur.lastAt = Math.max(cur.lastAt, a.ts);
    map.set(a.qid, cur);
  }

  const out: WrongItem[] = [];
  for (const [qid, cur] of map) {
    if (!cur.wrong) continue;
    const meta = mistakes[qid];
    out.push({
      qid,
      node: cur.node,
      count: cur.count,
      wrong: cur.wrong,
      tailCorrect: cur.tailCorrect,
      lastAt: cur.lastAt,
      lastCorrect: cur.lastCorrect,
      reason: meta?.reason,
      correctedAt: meta?.correctedAt,
      note: meta?.note,
    });
  }
  return out.sort((a, b) => b.lastAt - a.lastAt);
}

/** 手动标了已订正，或者连着答对够次数 */
export function isCorrected(item: WrongItem): boolean {
  return Boolean(item.correctedAt) || item.tailCorrect >= CORRECT_STREAK_TO_FIX;
}

/** 还差几次才算订正（已订正返回 0） */
export function remainingToFix(item: WrongItem): number {
  if (item.correctedAt) return 0;
  return Math.max(0, CORRECT_STREAK_TO_FIX - item.tailCorrect);
}
