import type { ReviewState } from './types';
import { DAY_MS, daysBetween } from './time';

/** 掌握度 → 下次复习间隔（天） */
export function intervalDays(mastery: number): number {
  if (mastery < 0.4) return 1;
  if (mastery < 0.55) return 2;
  if (mastery < 0.7) return 4;
  if (mastery < 0.8) return 7;
  if (mastery < 0.9) return 16;
  return 35;
}

export function scheduleReview(prev: ReviewState | undefined, mastery: number, node = '', now = Date.now()): ReviewState {
  const base = intervalDays(mastery);
  const reps = (prev?.reps ?? 0) + 1;
  // 连续复习做对了，间隔略微加长（最多 +60%）
  const bonus = Math.min(0.6, Math.max(0, reps - 1) * 0.15);
  const interval = Math.max(1, Math.round(base * (1 + bonus)));
  return {
    node: prev?.node ?? node,
    due: now + interval * DAY_MS,
    interval,
    reps,
    lastAt: now,
  };
}

export function fmtDue(due: number | null, now = Date.now()): string {
  if (due == null) return '未安排';
  const diff = due - now;
  if (diff <= 0) {
    const overdue = Math.abs(daysBetween(due, now));
    return overdue <= 0 ? '今天' : `逾期 ${overdue} 天`;
  }
  if (diff < DAY_MS) return '今天';
  if (diff < 2 * DAY_MS) return '明天';
  const d = Math.ceil(diff / DAY_MS);
  if (d <= 30) return `${d} 天后`;
  return `${Math.round(d / 30)} 个月后`;
}

/** 距离下次复习还有几天（负数表示逾期） */
export function daysUntil(due: number | null, now = Date.now()): number | null {
  if (due == null) return null;
  return Math.round((due - now) / DAY_MS);
}
