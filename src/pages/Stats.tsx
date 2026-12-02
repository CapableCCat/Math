import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { BRANCH_META, BRANCHES, NODES, STAGE_META, STAGES } from '../data';
import { STATUS_LABEL, type NodeStatus } from '../engine/mastery';
import { accuracy, bestCorrectRun, dailyBuckets, streakInfo, weeklyComparison } from '../engine/stats';
import { fmtRelative, DAY_MS, weekdayCN } from '../engine/time';
import { useApp } from '../store';
import { useMastery, useTrackStatus } from '../store/hooks';
import { Icon } from '../components/Icons';
import { Difficulty, Ring, SectionHead, STATUS_COLOR } from '../components/ui';

const STATUS_ORDER: NodeStatus[] = ['solid', 'learning', 'weak', 'unknown'];

export function StatsPage() {
  const attempts = useApp((s) => s.data.attempts);
  const sessions = useApp((s) => s.data.sessions);
  const notes = useApp((s) => s.data.notes);
  const mastery = useMastery();
  const status = useTrackStatus();

  const buckets = useMemo(() => dailyBuckets(attempts, 30), [attempts]);
  const acc = useMemo(() => accuracy(attempts), [attempts]);
  const streak = useMemo(() => streakInfo(attempts), [attempts]);
  const bestRun = useMemo(() => bestCorrectRun(attempts), [attempts]);
  const weekly = useMemo(() => weeklyComparison(buckets), [buckets]);
  const maxBucket = Math.max(1, ...buckets.map((b) => b.answered));

  const byStatus = useMemo(() => {
    const out: Record<NodeStatus, number> = { solid: 0, learning: 0, weak: 0, unknown: 0 };
    for (const m of mastery.values()) out[m.status] += 1;
    return out;
  }, [mastery]);

  const matrix = useMemo(
    () =>
      STAGES.map((stage) => ({
        stage,
        cells: BRANCHES.map((branch) => {
          const list = NODES.filter((n) => n.stage === stage && n.branch === branch);
          if (!list.length) return null;
          const evaluated = list.filter((n) => mastery.get(n.id)?.evidence);
          const solid = list.filter((n) => mastery.get(n.id)?.status === 'solid').length;
          const avg = evaluated.length
            ? evaluated.reduce((sum, n) => sum + (mastery.get(n.id)?.value ?? 0), 0) / evaluated.length
            : 0;
          return { total: list.length, solid, evaluated: evaluated.length, avg };
        }),
      })),
    [mastery],
  );

  const last14 = useMemo(() => {
    const sorted = attempts.slice().sort((a, b) => a.ts - b.ts);
    const out: { ts: number; rate: number }[] = [];
    let correct = 0;
    for (let i = 0; i < sorted.length; i += 1) {
      if (sorted[i].correct) correct += 1;
      if (i >= 10 && sorted[i - 10].correct) correct -= 1;
      const n = Math.min(i + 1, 10);
      out.push({ ts: sorted[i].ts, rate: correct / n });
    }
    return out.slice(-80);
  }, [attempts]);

  const recentSessions = useMemo(() => sessions.slice(-6).reverse(), [sessions]);

  const activeDays = useMemo(() => new Set(attempts.map((a) => Math.floor((a.ts - a.ts % DAY_MS) / DAY_MS))).size, [attempts]);

  return (
    <div className="space-y-4">
      {/* KPI */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: '总作答', value: acc.answered, unit: '题', sub: `覆盖 ${mastery.size ? [...mastery.values()].filter((m) => m.evidence).length : 0} 个节点` },
          { label: '总正确率', value: Math.round(acc.rate * 100), unit: '%', sub: `${acc.correct} / ${acc.answered}` },
          { label: '当前连击', value: streak.current, unit: '天', sub: `最长 ${streak.best} 天 · 活跃 ${activeDays} 天` },
          { label: '稳固节点', value: byStatus.solid, unit: `/${mastery.size}`, sub: `目标就绪度 ${Math.round(status.readiness * 100)}%` },
        ].map((k) => (
          <div key={k.label} className="card p-3.5 lift">
            <div className="label">{k.label}</div>
            <div className="mt-1 flex items-baseline gap-0.5">
              <span className="font-serif text-[26px] leading-none tabular-nums text-ink">{k.value}</span>
              <span className="text-[12px] text-faint">{k.unit}</span>
            </div>
            <div className="mt-1.5 text-[10.5px] text-faint">{k.sub}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* 30 天热力 */}
        <section className="card p-4 lift">
          <SectionHead
            label="最近 30 天"
            title="每天做了多少"
            action={<span className="text-[11px] text-faint">今天 {streak.todayAnswered} 题</span>}
          />
          <div className="flex items-end gap-[3px]">
            {buckets.map((b) => {
              const h = b.answered ? Math.max(4, (b.answered / maxBucket) * 64) : 2;
              const rate = b.answered ? b.correct / b.answered : 0;
              return (
                <div key={b.key} className="group relative flex-1" title={`${b.key}：${b.answered} 题，对 ${b.correct}`}>
                  <div
                    className={clsx('w-full rounded-t-[1px] transition-colors', b.answered === 0 ? 'bg-[var(--track)]' : rate >= 0.8 ? 'bg-moss/70' : rate >= 0.5 ? 'bg-amber/70' : 'bg-seal/60')}
                    style={{ height: h }}
                  />
                </div>
              );
            })}
          </div>
          <div className="mt-1 flex justify-between text-[10px] text-faint">
            <span>{buckets[0]?.key.slice(5)}</span>
            <span>今天 · 周{weekdayCN(Date.now())}</span>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-2.5 text-[10.5px] text-faint">
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-moss/70" />正确率 ≥80%</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-amber/70" />50–80%</span>
            <span className="flex items-center gap-1"><span className="h-2 w-2 rounded-sm bg-seal/60" />&lt;50%</span>
            <span className="ml-auto">最长连对 {bestRun} 题</span>
          </div>
        </section>

        {/* 周环比 */}
        <section className="card p-4 lift">
          <SectionHead label="本周 vs 上周" title="周环比" />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] text-faint">本周</div>
              <div className="mt-1 text-lg font-semibold">{Math.round(weekly.thisWeek.rate * 100)}%</div>
              <div className="text-[10px] text-muted">{weekly.thisWeek.correct}/{weekly.thisWeek.answered}</div>
            </div>
            <div>
              <div className="text-[11px] text-faint">上周</div>
              <div className="mt-1 text-lg font-semibold text-muted">{Math.round(weekly.lastWeek.rate * 100)}%</div>
              <div className="text-[10px] text-muted">{weekly.lastWeek.correct}/{weekly.lastWeek.answered}</div>
            </div>
          </div>
          <div className="mt-3 border-t border-line pt-2.5">
            <div className={clsx('text-center text-[13px] font-semibold', weekly.change > 0 ? 'text-moss' : weekly.change < 0 ? 'text-seal' : 'text-ink')}>
              {weekly.change > 0 ? '↑' : weekly.change < 0 ? '↓' : '→'} {Math.abs(weekly.change * 100).toFixed(1)} 百分点
              {weekly.changePercent !== Infinity ? ` (${weekly.changePercent > 0 ? '+' : ''}${weekly.changePercent.toFixed(0)}%)` : ''}
            </div>
          </div>
        </section>

        {/* 状态分布 */}
        <section className="card p-4 lift">
          <SectionHead label="全部节点" title="掌握度分布" />
          <div className="flex items-center gap-4">
            <Ring value={(byStatus.solid + byStatus.learning * 0.6) / Math.max(1, mastery.size)} size={78} stroke={6} status="learning">
              <span className="font-serif text-[17px] tabular-nums text-ink">
                {Math.round(((byStatus.solid + byStatus.learning * 0.6) / Math.max(1, mastery.size)) * 100)}
                <span className="text-[10px] text-faint">%</span>
              </span>
              <span className="mt-[2px] text-[8px] tracking-wider text-faint">加权水位</span>
            </Ring>
            <div className="flex-1 space-y-2">
              {STATUS_ORDER.map((s) => (
                <div key={s}>
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="text-[11.5px] text-ink-2">{STATUS_LABEL[s]}</span>
                    <span className="tabular-nums text-[11px] text-faint">{byStatus[s]}</span>
                  </div>
                  <div className="h-[4px] overflow-hidden rounded-full bg-[var(--track)]">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${(byStatus[s] / Math.max(1, mastery.size)) * 100}%`, background: STATUS_COLOR[s] }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-3 border-t border-line pt-2.5 text-[11px] leading-relaxed text-faint">
            有 {byStatus.unknown} 个节点还没测过。未知不等于不会，但计划需要证据。
          </p>
        </section>
      </div>

      {/* 学段 × 板块矩阵 */}
      <section className="card overflow-hidden p-4 lift">
        <SectionHead label="横向是板块，纵向是学段" title="哪一格最空" action={<span className="text-[11px] text-faint">颜色越深越稳，浅格 = 还没测</span>} />
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-separate border-spacing-[2px]">
            <thead>
              <tr>
                <th className="w-[74px] text-left text-[10px] font-normal tracking-wider text-faint">学段</th>
                {BRANCHES.map((b) => (
                  <th key={b} className="text-[10px] font-normal text-faint">
                    {BRANCH_META[b].label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row) => (
                <tr key={row.stage}>
                  <td className="text-[11px] text-ink-2">{STAGE_META[row.stage].short}</td>
                  {row.cells.map((cell, i) => {
                    if (!cell) return <td key={i} className="h-9 rounded-[1px] bg-transparent" />;
                    const pct = cell.evaluated ? cell.avg : 0;
                    const bg =
                      cell.evaluated === 0
                        ? 'var(--track-2)'
                        : `color-mix(in srgb, var(--st-solid) ${Math.round(6 + pct * 62)}%, var(--card))`;
                    return (
                      <td key={i} className="h-9 rounded-[1px] text-center align-middle" style={{ background: bg }}>
                        <span className={clsx('text-[10.5px] tabular-nums', cell.evaluated ? (pct > 0.5 ? 'text-ink' : 'text-ink-2') : 'text-faint')}>
                          {cell.evaluated ? `${cell.solid}/${cell.total}` : cell.total}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-faint">
          格子里是「稳固数 / 该格节点数」，底色深浅是这一块的平均掌握度；灰色格子说明那一块还完全没测过。
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        {/* 滚动正确率 */}
        <section className="card p-4 lift">
          <SectionHead label="最近 80 次作答" title="十题滚动正确率" />
          {last14.length > 1 ? (
            <div className="relative h-[110px] w-full">
              <svg width="100%" height="110" preserveAspectRatio="none" viewBox="0 0 100 100">
                <line x1="0" y1="50" x2="100" y2="50" style={{ stroke: 'var(--line)' }} strokeWidth="0.4" strokeDasharray="2 2" />
                <polyline
                  points={last14.map((p, i) => `${(i / (last14.length - 1)) * 100},${100 - p.rate * 100}`).join(' ')}
                  fill="none"
                  style={{ stroke: 'var(--accent)' }}
                  strokeWidth="1.4"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="pointer-events-none absolute right-0 top-0 text-[10px] text-faint">100%</div>
              <div className="pointer-events-none absolute bottom-0 right-0 text-[10px] text-faint">0%</div>
            </div>
          ) : (
            <p className="py-8 text-center text-[12px] text-muted">至少做几道题才能画曲线。</p>
          )}
          <div className="mt-2 flex items-center gap-4 border-t border-line pt-2.5 text-[11px] text-faint">
            <span>最近 10 题正确率 {Math.round((last14.at(-1)?.rate ?? 0) * 100)}%</span>
            <Link to="/mistakes" className="ml-auto text-accent hover:underline">
              错题本 →
            </Link>
          </div>
        </section>

        {/* 会话记录 */}
        <section className="card p-4 lift">
          <SectionHead label="最近" title="学习记录" />
          {recentSessions.length ? (
            <div className="space-y-2">
              {recentSessions.map((s) => (
                <div key={s.id} className="flex items-center gap-2 text-[11.5px]">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-paper-2 text-faint">
                    <Icon name={s.mode === 'review' ? 'repeat' : s.mode === 'diagnose' ? 'target' : s.mode === 'mistake' ? 'alert' : 'book'} size={10} />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-ink-2">{s.label}</span>
                  <span className="shrink-0 tabular-nums text-faint">
                    {s.correct}/{s.answered}
                  </span>
                  <span className="w-[62px] shrink-0 text-right text-[10.5px] text-faint">{fmtRelative(s.endedAt)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-2 text-[12.5px] leading-relaxed text-muted">
              还没有完整的学习会话。诊断、练习、复习结束时都会记一条。
            </p>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-2.5 text-[10.5px] text-faint">
            <span>{Object.keys(notes).length} 条笔记</span>
            <span>·</span>
            <span>{sessions.length} 次会话</span>
            <span>·</span>
            <span>今日 {streak.todayAnswered} 题</span>
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center gap-3 pb-2 text-[11px] text-faint">
        <span className="flex items-center gap-1.5">
          <Icon name="chart" size={12} />
          统计只基于本机记录
        </span>
        <span className="text-line-2">/</span>
        <span className="flex items-center gap-1">
          难度基准
          <Difficulty level={3} />
        </span>
        <span className="text-line-2">/</span>
        <Link to="/settings" className="hover:text-accent">
          导出数据
        </Link>
      </div>
    </div>
  );
}
