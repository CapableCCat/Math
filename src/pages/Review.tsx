import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { NODE_MAP, STAGE_META } from '../data';
import { buildReview, type DiagnosticPlan } from '../engine/diagnostic';
import { dueMasteryList } from '../engine/recommend';
import { fmtDue, scheduleReview } from '../engine/srs';
import { DAY_MS, fmtDateDot, startOfToday } from '../engine/time';
import { useApp } from '../store';
import { useMastery } from '../store/hooks';
import { Icon } from '../components/Icons';
import { Bar, Divider, Empty, SectionHead, StatusPill } from '../components/ui';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';

interface Done {
  items: { id: string; ok: number; total: number; interval: number; due: number }[];
}

export function ReviewPage() {
  const mastery = useMastery();
  const reviews = useApp((s) => s.data.reviews);
  const setReview = useApp((s) => s.setReview);
  const [plan, setPlan] = useState<DiagnosticPlan | null>(null);
  const [done, setDone] = useState<Done | null>(null);

  const due = useMemo(() => dueMasteryList(mastery), [mastery]);
  const schedule = useMemo(() => {
    const today = startOfToday();
    const buckets = new Map<number, { id: string; title: string; value: number }[]>();
    for (const m of mastery.values()) {
      if (m.due == null) continue;
      if (m.due < today) continue;
      const day = Math.floor((m.due - today) / DAY_MS);
      if (day > 30) continue;
      const arr = buckets.get(day) ?? [];
      arr.push({ id: m.id, title: NODE_MAP.get(m.id)?.title ?? m.id, value: m.value });
      buckets.set(day, arr);
    }
    return [...buckets.entries()].sort((a, b) => a[0] - b[0]);
  }, [mastery]);

  const start = (ids: string[]) => {
    const p = buildReview(mastery, ids, 2);
    if (!p.questions.length) return;
    setDone(null);
    setPlan(p);
    window.scrollTo({ top: 0 });
  };

  const finish = (results: QuizResult[]) => {
    if (!plan) return;
    const now = Date.now();
    const per = new Map<string, { ok: number; total: number }>();
    for (const r of results) {
      const e = per.get(r.node) ?? { ok: 0, total: 0 };
      e.total += 1;
      if (r.correct) e.ok += 1;
      per.set(r.node, e);
    }
    const items: Done['items'] = [];
    for (const [id, v] of per) {
      const rate = v.total ? v.ok / v.total : 0.5;
      const prev = reviews[id];
      const next = scheduleReview(prev, rate, id, now);
      setReview(id, next);
      items.push({ id, ok: v.ok, total: v.total, interval: next.interval, due: next.due });
    }
    setDone({ items: items.sort((a, b) => a.interval - b.interval) });
    setPlan(null);
  };

  if (plan) {
    return (
      <div className="py-2">
        <QuizRunner plan={plan} mode="review" onFinish={finish} onQuit={() => setPlan(null)} />
      </div>
    );
  }

  if (done) {
    return (
      <div className="mx-auto max-w-[620px] space-y-4">
        <div className="card p-5 text-center lift">
          <div className="label">复习完成</div>
          <div className="mt-1 font-serif text-[21px] text-ink">间隔已往后推</div>
          <p className="mt-1 text-[12.5px] text-muted">答得越稳，下次见它的时间就越晚。</p>
          <Link to="/" className="btn btn-primary mt-4">
            回到总览
          </Link>
        </div>
        <div className="card p-4 lift">
          <div className="divide-y divide-line">
            {done.items.map((it) => (
              <div key={it.id} className="flex items-center gap-3 py-2">
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink">{NODE_MAP.get(it.id)?.title ?? it.id}</span>
                <span className="shrink-0 text-[11px] tabular-nums text-muted">
                  {it.ok}/{it.total}
                </span>
                <span className="w-[64px] shrink-0 text-right text-[11px] text-faint">{it.interval} 天</span>
                <span className="w-[70px] shrink-0 text-right text-[11px] text-faint">{fmtDue(it.due)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-4 lift">
          <SectionHead
            label={due.length ? `${due.length} 个节点到点` : '今天没有到期'}
            title={due.length ? '该把这几个再摸一遍了' : '复习队列是空的'}
            action={
              due.length ? (
                <button className="btn btn-primary h-8 px-3 text-[12.5px]" onClick={() => start(due.map((d) => d.id))}>
                  <Icon name="play" size={13} />
                  开始复习
                </button>
              ) : null
            }
          />
          {due.length ? (
            <div className="divide-y divide-line">
              {due.slice(0, 12).map((d) => {
                const node = NODE_MAP.get(d.id);
                const m = mastery.get(d.id);
                return (
                  <div key={d.id} className="flex items-center gap-3 py-2">
                    <div className="min-w-0 flex-1">
                      <Link to={`/node/${d.id}`} className="truncate text-[12.5px] text-ink hover:text-accent">
                        {d.title}
                      </Link>
                      <div className="text-[10.5px] text-faint">
                        {node ? STAGE_META[node.stage].short : ''} · {d.overdueDays > 0 ? `逾期 ${d.overdueDays} 天` : '今天到期'}
                      </div>
                    </div>
                    <div className="hidden w-[80px] shrink-0 sm:block">
                      <Bar value={d.value} status={m?.status ?? 'unknown'} height={4} />
                    </div>
                    <StatusPill status={m?.status ?? 'unknown'} />
                  </div>
                );
              })}
              {due.length > 12 ? (
                <div className="pt-2 text-[11px] text-faint">还有 {due.length - 12} 个，一起排在这轮里。</div>
              ) : null}
            </div>
          ) : (
            <Empty
              icon="layers"
              title="还没有排复习"
              hint="复习计划在第一次作答之后自动生成。先去诊断或者练一个节点。"
              action={
                <Link to="/diagnose" className="btn">
                  去诊断
                </Link>
              }
            />
          )}
        </section>

        <section className="card p-4 lift">
          <SectionHead label="未来 30 天" title="什么时候会再来找你" />
          {schedule.length ? (
            <div className="space-y-2">
              {schedule.slice(0, 10).map(([day, list]) => (
                <div key={day}>
                  <div className="mb-1 flex items-baseline justify-between">
                    <span className="text-[11.5px] text-ink-2">
                      {day === 0 ? '今天（稍后）' : day === 1 ? '明天' : fmtDateDot(startOfToday() + day * DAY_MS).slice(5)}
                    </span>
                    <span className="tabular-nums text-[10.5px] text-faint">{list.length} 个</span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {list.slice(0, 6).map((x) => (
                      <Link key={x.id} to={`/node/${x.id}`} className={clsx('chip text-[11px] hover:border-accent')}>
                        {x.title}
                      </Link>
                    ))}
                    {list.length > 6 ? <span className="chip text-[11px] text-faint">+{list.length - 6}</span> : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-2 text-[12.5px] leading-relaxed text-muted">
              还没有安排。做了题之后，每个节点会按掌握度自动得到 1 / 2 / 4 / 7 / 16 / 35 天的间隔。
            </p>
          )}
          <Divider className="my-3" />
          <p className="text-[11px] leading-relaxed text-faint">
            间隔由这次复习的正确率决定：全对就拉长，错得多就退回短间隔。连续复习正确还会额外加成。
          </p>
        </section>
      </div>

      <div className="card p-4 lift">
        <SectionHead label="随意练" title="不用等到期" />
        <p className="text-[12px] leading-relaxed text-muted">
          想现在就过一遍薄弱的节点，也可以手动挑：从「薄弱」开始，一次两个节点。
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[...mastery.values()]
            .filter((m) => m.evidence && m.status !== 'solid')
            .sort((a, b) => a.value - b.value)
            .slice(0, 12)
            .map((m) => (
              <button key={m.id} className="chip hover:border-accent hover:text-accent" onClick={() => start([m.id])}>
                {NODE_MAP.get(m.id)?.title ?? m.id}
                <span className="text-[10px] text-faint">{Math.round(m.value * 100)}%</span>
              </button>
            ))}
          {![...mastery.values()].some((m) => m.evidence && m.status !== 'solid') ? (
            <span className="text-[11.5px] text-faint">目前没有「在学 / 薄弱」的节点。</span>
          ) : null}
        </div>
      </div>
    </div>
  );
}
