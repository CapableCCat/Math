import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { NODES, NODE_MAP, STAGE_META, STAGES } from '../data';
import { useApp } from '../store';
import { useMastery, usePlan, useTrack, useTrackStatus } from '../store/hooks';
import { gapReport } from '../engine/recommend';
import { fmtRelative, greeting } from '../engine/time';
import { Icon } from '../components/Icons';
import { Bar, Difficulty, Empty, Ring, SectionHead, StatusPill, STATUS_COLOR } from '../components/ui';

function PlanCard({
  kind,
  title,
  reason,
  meta,
  href,
  empty,
}: {
  kind: 'gap' | 'learn' | 'review';
  title: string;
  reason: string;
  meta: string;
  href: string;
  empty?: boolean;
}) {
  const conf = {
    gap: { label: '补漏', icon: 'alert' as const, color: 'text-seal', bg: 'bg-seal-soft', border: 'border-seal-line' },
    learn: { label: '新学', icon: 'book' as const, color: 'text-accent', bg: 'bg-accent-soft', border: 'border-accent-line' },
    review: { label: '复习', icon: 'repeat' as const, color: 'text-moss', bg: 'bg-moss-soft', border: 'border-moss-line' },
  }[kind];

  if (empty) {
    return (
      <div className="flex items-center gap-3 rounded-[3px] border border-dashed border-line px-3.5 py-3">
        <span className={clsx('flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px]', conf.bg, conf.color)}>
          <Icon name={conf.icon} size={15} />
        </span>
        <div className="min-w-0">
          <div className="text-[12.5px] text-ink-2">{conf.label}</div>
          <div className="truncate text-[11.5px] text-faint">{reason}</div>
        </div>
      </div>
    );
  }

  return (
    <Link
      to={href}
      className="group flex items-center gap-3 rounded-[3px] border border-line bg-card px-3.5 py-3 transition-colors hover:border-line-2"
    >
      <span className={clsx('flex h-8 w-8 shrink-0 items-center justify-center rounded-[2px]', conf.bg, conf.color)}>
        <Icon name={conf.icon} size={15} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-2">
          <span className={clsx('text-[10px] tracking-[0.14em]', conf.color)}>{conf.label}</span>
          <span className="truncate font-serif text-[14px] text-ink">{title}</span>
        </div>
        <div className="mt-[3px] truncate text-[11.5px] text-muted">{reason}</div>
      </div>
      <div className="shrink-0 text-right">
        <div className="text-[10.5px] text-faint">{meta}</div>
        <Icon name="right" size={13} className="ml-auto mt-1 text-line-2 transition-transform group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}

export function Dashboard() {
  const plan = usePlan();
  const status = useTrackStatus();
  const track = useTrack();
  const mastery = useMastery();
  const attempts = useApp((s) => s.data.attempts);
  const dailyTarget = useApp((s) => s.data.settings.dailyTarget);

  const stageRows = useMemo(
    () =>
      STAGES.map((stage) => {
        const list = NODES.filter((n) => n.stage === stage);
        const known = list.filter((n) => mastery.get(n.id)?.evidence);
        const solid = list.filter((n) => mastery.get(n.id)?.status === 'solid').length;
        const avg = known.length
          ? known.reduce((sum, n) => sum + (mastery.get(n.id)?.value ?? 0.5), 0) / known.length
          : 0;
        return { stage, total: list.length, solid, known: known.length, avg };
      }),
    [mastery],
  );

  const targetId = status.weakest?.id ?? track.goals[0];
  const gaps = useMemo(
    () => (targetId ? gapReport(targetId, mastery).slice(0, 4) : []),
    [targetId, mastery],
  );

  const recent = useMemo(() => attempts.slice(-6).reverse(), [attempts]);
  const todayCount = useMemo(() => {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    return attempts.filter((a) => a.ts >= start.getTime()).length;
  }, [attempts]);

  const evidenceCount = useMemo(() => [...mastery.values()].filter((m) => m.evidence).length, [mastery]);

  return (
    <div className="space-y-5">
      {/* 顶部：今日三件事 + 目标就绪度 */}
      <div className="grid gap-4 lg:grid-cols-[1.5fr_1fr]">
        <section className="card p-4 lift">
          <SectionHead
            label={`${greeting()} · 今天先搬哪块砖`}
            title={todayCount >= dailyTarget ? '今日目标已经达成' : `今日已做 ${todayCount} / ${dailyTarget} 题`}
            action={
              <Link to="/diagnose" className="btn btn-ghost h-7 px-2 text-[12px] text-accent">
                去诊断
                <Icon name="right" size={12} />
              </Link>
            }
          />
          <div className="space-y-2">
            <PlanCard
              kind="gap"
              title={plan.gap?.title ?? '暂时没有明显断层'}
              reason={plan.gap?.reason ?? '手上的目标里，暂时没有低于 70% 的环节'}
              meta={plan.gap?.meta ?? '—'}
              href={plan.gap?.href ?? '/tree'}
              empty={!plan.gap}
            />
            <PlanCard
              kind="learn"
              title={plan.learn?.title ?? '先做一次基线扫描'}
              reason={plan.learn?.reason ?? '还不知道你的水位，先测一轮再排计划'}
              meta={plan.learn?.meta ?? `${NODES.length} 个节点等你看`}
              href={plan.learn?.href ?? '/diagnose'}
              empty={!plan.learn}
            />
            <PlanCard
              kind="review"
              title={plan.review?.title ?? '今天没有到期的复习'}
              reason={plan.review?.reason ?? '保持节奏，明天再看'}
              meta={plan.review?.meta ?? '0 个到期'}
              href={plan.review?.href ?? '/review'}
              empty={!plan.review}
            />
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-3">
            <Link to="/session" className="btn btn-primary h-8">
              <Icon name="play" size={13} />
              开始今天这一串
            </Link>
            <span className="text-[11px] text-faint">
              {plan.gap || plan.learn || plan.review ? '一条线走完，大约二十分钟' : '还没有可排的内容'}
            </span>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <span className="label shrink-0">今日进度</span>
            <div className="flex flex-1 gap-1">
              {Array.from({ length: Math.min(dailyTarget, 20) }, (_, i) => (
                <span
                  key={i}
                  className={clsx('h-[5px] flex-1 rounded-full', i < todayCount ? 'bg-moss/70' : 'bg-[var(--track)]')}
                />
              ))}
            </div>
            <span className="shrink-0 text-[11px] tabular-nums text-faint">
              {todayCount}/{dailyTarget}
            </span>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-faint">
            {todayCount === 0
              ? '一次只要二十分钟：补一块漏、学一个点、复习两个节点，算今天没白过。'
              : todayCount < dailyTarget
                ? `还差 ${dailyTarget - todayCount} 题。做完就收工，不用贪。`
                : '今天的量够了。剩下的时间留给「想清楚」，别留给「多刷几道」。'}
          </p>
        </section>

        <section className="card flex flex-col p-4 lift">
          <SectionHead
            label="当前目标"
            title={track.name}
            action={
              <Link to="/settings" className="text-[11.5px] text-faint hover:text-accent">
                切换
              </Link>
            }
          />
          <div className="flex items-center gap-4">
            <Ring value={status.readiness} size={72} stroke={5} status={status.readiness >= 0.8 ? 'solid' : status.readiness >= 0.5 ? 'learning' : 'weak'} />
            <div className="min-w-0 flex-1">
              <div className="label mb-1">就绪度</div>
              <p className="text-[12px] leading-relaxed text-muted">
                按最薄弱的那块砖算。它没过线，后面都会塌。
              </p>
            </div>
          </div>

          <div className="mt-4 border-t border-line pt-3">
            <div className="label mb-2">目标链上 {status.total} 个节点</div>
            <div className="grid grid-cols-4 gap-2">
              {[
                { k: '稳固', v: status.solid, c: 'text-moss' },
                { k: '在学', v: status.total - status.solid - status.weak - status.unknown, c: 'text-amber' },
                { k: '薄弱', v: status.weak, c: 'text-seal' },
                { k: '未测', v: status.unknown, c: 'text-faint' },
              ].map((x) => (
                <div key={x.k}>
                  <div className={clsx('font-serif text-[17px] tabular-nums', x.c)}>{x.v}</div>
                  <div className="text-[10.5px] text-faint">{x.k}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-3 space-y-1.5 border-t border-line pt-3">
            {status.goals.slice(0, 4).map((g) => (
              <Link key={g.id} to={`/node/${g.id}`} className="flex items-center gap-2 text-[12px] hover:text-accent">
                <span className="h-[5px] w-[5px] shrink-0 rounded-full" style={{ background: STATUS_COLOR[g.status] }} />
                <span className="truncate text-ink-2">{g.title}</span>
                <span className="ml-auto shrink-0 tabular-nums text-[11px] text-faint">
                  {g.status === 'unknown' ? '未测' : `${Math.round(g.value * 100)}%`}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-auto pt-3">
            <Link to="/tree" className="btn w-full justify-center text-[12.5px]">
              <Icon name="tree" size={14} />
              打开知识树
            </Link>
          </div>
        </section>
      </div>

      {/* 断层 + 学段水位 */}
      <div className="grid items-start gap-4 lg:grid-cols-[1.35fr_1fr]">
        <section className="card p-4 lift">
          <SectionHead
            label="按「补它的收益」排序"
            title="最该先补的断层"
            action={
              <span className="text-[11px] text-faint">
                {evidenceCount > 0 ? `共 ${evidenceCount} 个节点有证据` : '还没有证据'}
              </span>
            }
          />
          {evidenceCount > 0 && gaps.length ? (
            <div className="divide-y divide-line">
              {gaps.map((g) => (
                <Link key={g.id} to={`/node/${g.id}`} className="group flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <span className="w-6 shrink-0 text-center">
                    <span className="block font-serif text-[12px] leading-none tabular-nums text-faint">{g.depth}</span>
                    <span className="mt-0.5 block text-[9.5px] leading-none text-line-2">层</span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-[13px] text-ink group-hover:text-accent">{g.title}</span>
                      <StatusPill status={g.status} />
                    </div>
                    <div className="mt-1 truncate text-[11px] text-faint">{g.reason}</div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-serif text-[13px] tabular-nums text-ink-2">{g.blocked}</div>
                    <div className="text-[10px] text-faint">后续</div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <Empty
              icon="alert"
              title="地图还是白的"
              hint="没有作答记录，就没有证据。先跑一遍 15 题的基线扫描，这里会按「补它的收益」排出最该先补的几块。"
              action={<Link to="/diagnose" className="btn btn-primary">开始基线扫描</Link>}
            />
          )}
        </section>

        <section className="card p-4 lift">
          <SectionHead label="六段水位" title="哪一段已经砌稳了" />
          <div className="space-y-2.5">
            {stageRows.map((row) => {
              const value = row.total ? row.solid / row.total : 0;
              const st = row.known === 0 ? 'unknown' : value >= 0.8 ? 'solid' : value >= 0.3 ? 'learning' : 'weak';
              return (
                <Link key={row.stage} to={`/tree?stage=${row.stage}`} className="group block">
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <span className="text-[12.5px] text-ink-2 group-hover:text-accent">{STAGE_META[row.stage].label}</span>
                    <span className="tabular-nums text-[11px] text-faint">
                      {row.known === 0
                        ? `${row.solid}/${row.total} 稳固 · 未测`
                        : `${row.solid}/${row.total} 稳固 · 均值 ${Math.round(row.avg * 100)}%`}
                    </span>
                  </div>
                  <Bar value={value} status={st} height={5} />
                </Link>
              );
            })}
          </div>
          <p className="mt-3 border-t border-line pt-2.5 text-[11px] leading-relaxed text-faint">
            长条是「稳固节点 / 该段节点数」；均值是这一段的平均掌握度。整段空着，说明还没测过。
          </p>
        </section>
      </div>

      {/* 最近 */}
      <section className="card p-4 lift">
        <SectionHead
          label="最近"
          title="做过的事"
          action={
            attempts.length ? (
              <Link to="/stats" className="text-[11.5px] text-faint hover:text-accent">
                全部统计
              </Link>
            ) : null
          }
        />
        {recent.length ? (
          <div className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
            {recent.map((a) => (
              <Link key={a.id} to={`/node/${a.node}`} className="flex items-center gap-2 py-1 text-[12px] text-ink-2 hover:text-accent">
                <span
                  className={clsx(
                    'flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                    a.correct ? 'bg-moss-soft text-moss' : 'bg-seal-soft text-seal',
                  )}
                >
                  <Icon name={a.correct ? 'check' : 'close'} size={9} strokeWidth={3} />
                </span>
                <span className="truncate">{NODE_MAP.get(a.node)?.title ?? a.node}</span>
                <span className="ml-auto shrink-0 text-[10.5px] text-faint">{fmtRelative(a.ts)}</span>
              </Link>
            ))}
          </div>
        ) : (
          <p className="py-2 text-[12.5px] text-muted">
            还没有作答记录。第一次诊断大概 15 题，十分钟就能看到第一版「知识地图」。
          </p>
        )}
      </section>

      <div className="flex flex-wrap items-center gap-3 pb-2 text-[11px] text-faint">
        <span className="flex items-center gap-1.5">
          <Icon name="layers" size={12} />
          {NODES.length} 个知识节点 · {STAGES.length} 个学段
        </span>
        <span className="text-line-2">/</span>
        <span>掌握度按作答时间衰减，隔太久会往下掉</span>
        <span className="text-line-2">/</span>
        <span className="flex items-center gap-1">
          难度
          <Difficulty level={3} />
          表示典型档位
        </span>
      </div>
    </div>
  );
}
