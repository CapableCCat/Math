import type { Attempt } from './types';
import { DAY_MS, startOfToday, dateKey } from './time';

export { dateKey };

export interface DayBucket {
  key: string;
  ts: number;
  answered: number;
  correct: number;
}

export function dailyBuckets(attempts: Attempt[], days: number, now = Date.now()): DayBucket[] {
  const map = new Map<string, DayBucket>();
  const today = startOfToday(now);
  for (let i = days - 1; i >= 0; i -= 1) {
    const ts = today - i * DAY_MS;
    map.set(dateKey(ts), { key: dateKey(ts), ts, answered: 0, correct: 0 });
  }
  for (const a of attempts) {
    const b = map.get(dateKey(a.ts));
    if (!b) continue;
    b.answered += 1;
    if (a.correct) b.correct += 1;
  }
  return [...map.values()];
}

export interface StreakInfo {
  current: number;
  best: number;
  todayAnswered: number;
}

export function streakInfo(attempts: Attempt[], now = Date.now()): StreakInfo {
  const days = new Set(attempts.map((a) => dateKey(a.ts)));
  const today = startOfToday(now);

  let current = 0;
  // 今天还没做题时，从昨天开始算，保留连击
  let cursor = days.has(dateKey(today)) ? today : today - DAY_MS;
  while (days.has(dateKey(cursor))) {
    current += 1;
    cursor -= DAY_MS;
  }

  const sorted = [...days].sort();
  let best = 0;
  let run = 0;
  let prev = 0;
  for (const key of sorted) {
    const ts = new Date(`${key}T00:00:00`).getTime();
    if (prev && Math.round((ts - prev) / DAY_MS) === 1) run += 1;
    else run = 1;
    best = Math.max(best, run);
    prev = ts;
  }

  return {
    current,
    best,
    todayAnswered: attempts.filter((a) => dateKey(a.ts) === dateKey(now)).length,
  };
}

export interface AccuracyStat {
  answered: number;
  correct: number;
  rate: number;
}

export function accuracy(attempts: Attempt[]): AccuracyStat {
  const answered = attempts.length;
  const correct = attempts.filter((a) => a.correct).length;
  return { answered, correct, rate: answered ? correct / answered : 0 };
}

/** 最近 N 次作答的滚动正确率（用于成长曲线） */
export function rollingAccuracy(attempts: Attempt[], window = 10): { ts: number; rate: number }[] {
  const sorted = attempts.slice().sort((a, b) => a.ts - b.ts);
  const out: { ts: number; rate: number }[] = [];
  let correct = 0;
  for (let i = 0; i < sorted.length; i += 1) {
    if (sorted[i].correct) correct += 1;
    if (i >= window && sorted[i - window].correct) correct -= 1;
    const n = Math.min(i + 1, window);
    out.push({ ts: sorted[i].ts, rate: correct / n });
  }
  return out;
}

/** 连续答对的最大串 */
export function bestCorrectRun(attempts: Attempt[]): number {
  const sorted = attempts.slice().sort((a, b) => a.ts - b.ts);
  let best = 0;
  let run = 0;
  for (const a of sorted) {
    run = a.correct ? run + 1 : 0;
    best = Math.max(best, run);
  }
  return best;
}

/** 周环比：本周 vs 上周 */
export interface WeeklyComparison {
  thisWeek: AccuracyStat;
  lastWeek: AccuracyStat;
  change: number; // 百分点变化，thisWeek.rate - lastWeek.rate
  changePercent: number; // 相对变化百分比
}

export function weeklyComparison(buckets: DayBucket[]): WeeklyComparison {
  // buckets 应该至少包含 14 天的数据（本周 + 上周）
  // 假设 buckets 是按时间顺序排列的，最后 7 天是本周，前面 7 天是上周
  
  const thisWeekBuckets = buckets.slice(-7);
  const lastWeekBuckets = buckets.length >= 14 ? buckets.slice(-14, -7) : [];
  
  const calculateStat = (bs: DayBucket[]): AccuracyStat => {
    const answered = bs.reduce((sum, b) => sum + b.answered, 0);
    const correct = bs.reduce((sum, b) => sum + b.correct, 0);
    return { answered, correct, rate: answered ? correct / answered : 0 };
  };
  
  const thisWeek = calculateStat(thisWeekBuckets);
  const lastWeek = calculateStat(lastWeekBuckets);
  const change = thisWeek.rate - lastWeek.rate;
  const changePercent = lastWeek.rate > 0 ? (change / lastWeek.rate) * 100 : (thisWeek.rate > 0 ? 100 : 0);
  
  return { thisWeek, lastWeek, change, changePercent };
}