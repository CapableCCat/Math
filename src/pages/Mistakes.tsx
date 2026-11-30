import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { BRANCH_META, NODE_MAP, QUESTION_MAP, QUESTIONS_BY_NODE, STAGE_META } from '../data';
import type { Question } from '../data/types';
import type { DiagnosticPlan } from '../engine/diagnostic';
import { fmtRelative } from '../engine/time';
import { MISTAKE_REASON_LABEL, type MistakeReason } from '../engine/types';
import { useApp } from '../store';
import { Bar, Divider, Empty, SectionHead, StatusPill } from '../components/ui';
import { useMastery } from '../store/hooks';
import { Icon } from '../components/Icons';
import { MathText } from '../components/MathText';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';

interface WrongItem {
  q: Question;
  count: number;
  wrong: number;
  lastAt: number;
  lastCorrect: boolean;
  nodeTitle: string;
  reason?: MistakeReason;
  correctedAt?: number;
  note?: string;
}

type Filter = 'open' | 'repeat' | 'fixed';
type ReasonFilter = MistakeReason | 'none' | null;

const REASONS: MistakeReason[] = ['concept', 'calc', 'careless', 'method'];

/** 错因决定下一步怎么处理，给一句对应的话 */
const REASON_HINT: Record<MistakeReason, string> = {
  concept: '回到上游那个节点重读，别在这道题上磨。',
  calc: '解法没问题，缺的是慢一遍、验一次。',
  careless: '看清题干在问什么再动笔，标出条件。',
  method: '这类题的入手点没建起来，先看例题的框架。',
};

export function MistakesPage() {
  const attempts = useApp((s) => s.data.attempts);
  const flags = useApp((s) => s.data.flags);
  const mistakes = useApp((s) => s.data.mistakes);
  const unflagQuestion = useApp((s) => s.unflagQuestion);
  const setMistake = useApp((s) => s.setMistake);
  const setReview = useApp((s) => s.setReview);
  const reviews = useApp((s) => s.data.reviews);
  const mastery = useMastery();
  const [view, setView] = useState<'list' | 'node'>('list');
  const [filter, setFilter] = useState<Filter>('open');
  const [reasonFilter, setReasonFilter] = useState<ReasonFilter>(null);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [toast, setToast] = useState('');
  const [plan, setPlan] = useState<DiagnosticPlan | null>(null);
  const [done, setDone] = useState<QuizResult[] | null>(null);

  const items = useMemo(() => {
    const map = new Map<string, { count: number; wrong: number; lastAt: number; lastCorrect: boolean }>();
    for (const a of attempts) {
      const e = map.get(a.qid) ?? { count: 0, wrong: 0, lastAt: 0, lastCorrect: false };
      e.count += 1;
      if (!a.correct) e.wrong += 1;
      if (a.ts >= e.lastAt) {
        e.lastAt = a.ts;
        e.lastCorrect = a.correct;
      }
      map.set(a.qid, e);
    }
    const out: WrongItem[] = [];
    for (const [qid, e] of map) {
      if (e.wrong === 0) continue;
      const q = QUESTION_MAP.get(qid);
      if (!q) continue;
      const meta = mistakes[qid];
      out.push({
        q,
        count: e.count,
        wrong: e.wrong,
        lastAt: e.lastAt,
        lastCorrect: e.lastCorrect,
        nodeTitle: NODE_MAP.get(q.node)?.title ?? q.node,
        reason: meta?.reason,
        correctedAt: meta?.correctedAt,
        note: meta?.note,
      });
    }
    return out.sort((a, b) => b.lastAt - a.lastAt);
  }, [attempts, mistakes]);

  /** 订正 = 最近一次做对，或者自己手动标过 */
  const isFixed = (i: WrongItem) => i.lastCorrect || Boolean(i.correctedAt);

  const filtered = useMemo(() => {
    const base =
      filter === 'repeat'
        ? items.filter((i) => i.wrong >= 2)
        : filter === 'fixed'
          ? items.filter(isFixed)
          : items.filter((i) => !isFixed(i));
    if (!reasonFilter) return base;
    if (reasonFilter === 'none') return base.filter((i) => !i.reason);
    return base.filter((i) => i.reason === reasonFilter);
  }, [items, filter, reasonFilter]);

  /** 按知识点聚合：连错几道往往不是题的问题，是那一段没接上 */
  const nodeGroups = useMemo(() => {
    const map = new Map<string, { wrong: number; open: number; lastAt: number; qs: WrongItem[]; reasons: Record<MistakeReason, number> }>();
    for (const it of filtered) {
      const g =
        map.get(it.q.node) ??
        { wrong: 0, open: 0, lastAt: 0, qs: [] as WrongItem[], reasons: { concept: 0, calc: 0, careless: 0, method: 0 } };
      g.wrong += it.wrong;
      if (!isFixed(it)) g.open += 1;
      if (it.lastAt > g.lastAt) g.lastAt = it.lastAt;
      if (it.reason) g.reasons[it.reason] += 1;
      g.qs.push(it);
      map.set(it.q.node, g);
    }
    return [...map.entries()]
      .map(([id, g]) => {
        const node = NODE_MAP.get(id);
        const m = mastery.get(id);
        const upstreamWeak = (node?.prereqs ?? []).some((pid) => (mastery.get(pid)?.value ?? 0.5) < 0.5);
        return {
          id,
          title: node?.title ?? id,
          stage: node?.stage ?? 'primary',
          branch: node?.branch ?? 'number',
          value: m?.value ?? 0.5,
          status: m?.status ?? ('unknown' as const),
          upstreamWeak,
          ...g,
          qs: g.qs.sort((a, b) => b.wrong - a.wrong || b.lastAt - a.lastAt),
        };
      })
      .sort((a, b) => b.open - a.open || a.value - b.value || b.lastAt - a.lastAt);
  }, [filtered, mastery]);

  const flagged = useMemo(() => Object.entries(flags).filter(([, list]) => list.length > 0), [flags]);

  const flash = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 2400);
  };

  const start = (qs: Question[]) => {
    if (!qs.length) return;
    setDone(null);
    setPlan({
      mode: 'node',
      title: `错题重做 · ${qs.length} 题`,
      subtitle: '这次重点看解析，别只记答案。',
      questions: qs,
      nodeIds: [...new Set(qs.map((q) => q.node))],
    });
    window.scrollTo({ top: 0 });
  };

  const pushToReview = (it: WrongItem) => {
    const prev = reviews[it.q.node];
    setReview(it.q.node, {
      node: it.q.node,
      due: Date.now() - 1000,
      interval: 1,
      reps: prev?.reps ?? 0,
      lastAt: Date.now(),
    });
    flash(`「${it.nodeTitle}」已塞进今天的复习队列`);
  };

  if (plan) {
    return (
      <div className="py-2">
        <QuizRunner
          plan={plan}
          mode="mistake"
          onFinish={(r) => {
            setDone(r);
            setPlan(null);
          }}
          onQuit={() => setPlan(null)}
        />
      </div>
    );
  }

  if (done) {
    const correct = done.filter((r) => r.correct).length;
    return (
      <div className="mx-auto max-w-[560px] space-y-4">
        <div className="card p-5 text-center lift">
          <div className="label">重做完成</div>
          <div className="mt-1 font-serif text-[21px] text-ink">
            {done.length} 题，对 {correct}
          </div>
          <p className="mt-2 text-[12.5px] leading-relaxed text-muted">
            {correct === done.length
              ? '全对。如果还能不看解析重讲一遍，这块才算真的立住。'
              : '错的题还留在列表里。别急着刷下一批，先看解析里那一步为什么没走到。'}
          </p>
          <button className="btn btn-primary mt-4" onClick={() => setDone(null)}>
            回到错题本
          </button>
        </div>
      </div>
    );
  }

  const openCount = items.filter((i) => !isFixed(i)).length;
  const fixedCount = items.filter(isFixed).length;

  return (
    <div className="space-y-4">
      {toast ? (
        <div className="rounded-lg border border-moss-line bg-moss-soft px-3 py-2 text-[12px] text-moss">{toast}</div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['open', `待订正 ${openCount}`],
            ['repeat', `反复错 ${items.filter((i) => i.wrong >= 2).length}`],
            ['fixed', `已订正 ${fixedCount}`],
          ] as [Filter, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={clsx('chip', filter === key && 'border-accent bg-accent-soft text-accent')}
          >
            {label}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <div className="flex items-center rounded-md border border-line p-0.5">
            {(
              [
                ['list', '按题'],
                ['node', '按知识点'],
              ] as ['list' | 'node', string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setView(key)}
                className={clsx(
                  'rounded px-2 py-[3px] text-[11px] transition-colors',
                  view === key ? 'bg-accent-soft text-accent' : 'text-faint hover:text-muted',
                )}
              >
                {label}
              </button>
            ))}
          </div>
          {filtered.length ? (
            <button className="btn h-8 px-3 text-[12.5px]" onClick={() => start(filtered.slice(0, 10).map((i) => i.q))}>
              <Icon name="repeat" size={13} />
              重做前 10 题
            </button>
          ) : null}
        </div>
      </div>

      {/* 错因筛选 */}
      {items.length ? (
        <div className="flex flex-wrap items-center gap-1.5 text-[11.5px]">
          <span className="text-faint">按错因</span>
          <button
            onClick={() => setReasonFilter(null)}
            className={clsx('chip h-6 px-2 text-[11px]', reasonFilter === null && 'border-accent bg-accent-soft text-accent')}
          >
            全部
          </button>
          {REASONS.map((r) => (
            <button
              key={r}
              onClick={() => setReasonFilter(reasonFilter === r ? null : r)}
              className={clsx(
                'chip h-6 px-2 text-[11px]',
                reasonFilter === r && 'border-accent bg-accent-soft text-accent',
              )}
            >
              {MISTAKE_REASON_LABEL[r]}
              <span className="ml-1 tabular-nums text-faint">{items.filter((i) => i.reason === r).length}</span>
            </button>
          ))}
          <button
            onClick={() => setReasonFilter(reasonFilter === 'none' ? null : 'none')}
            className={clsx('chip h-6 px-2 text-[11px]', reasonFilter === 'none' && 'border-accent bg-accent-soft text-accent')}
          >
            没标原因
            <span className="ml-1 tabular-nums text-faint">{items.filter((i) => !i.reason).length}</span>
          </button>
          <span className="ml-auto text-[10.5px] text-faint">
            标了错因，系统就知道是回去重读、还是只是要慢一点。
          </span>
        </div>
      ) : null}

      {view === 'node' ? (
        nodeGroups.length ? (
          <div className="space-y-2.5">
            <p className="text-[11.5px] leading-relaxed text-faint">
              同一块知识连错几道，多半不是题的问题，是那一段没接上。先挑「待订正多、掌握度低」的进节点页重读，再回来重做。
            </p>
            <div className="card divide-y divide-line p-0">
              {nodeGroups.map((g) => (
                <div key={g.id} className="flex flex-wrap items-center gap-3 px-3.5 py-3">
                  <span
                    className="h-9 w-[3px] shrink-0 rounded-full"
                    style={{ background: `hsl(${BRANCH_META[g.branch].hue} 32% 52%)` }}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link to={`/node/${g.id}`} className="text-[13px] text-ink hover:text-accent">
                        {g.title}
                      </Link>
                      <span className="text-[10px] text-faint">{STAGE_META[g.stage].short}</span>
                      <StatusPill status={g.status} />
                      {g.upstreamWeak ? (
                        <span className="rounded-full bg-seal-soft px-1.5 py-[1px] text-[10px] text-seal">上游未稳</span>
                      ) : null}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[10.5px] text-faint">
                      <span>错 {g.wrong} 道</span>
                      <span>待订正 {g.open}</span>
                      <span>最近 {fmtRelative(g.lastAt)}</span>
                      {REASONS.filter((r) => g.reasons[r] > 0).map((r) => (
                        <span key={r} className="rounded-full bg-accent-soft px-1.5 py-[1px] text-[10px] text-accent">
                          {MISTAKE_REASON_LABEL[r]} ×{g.reasons[r]}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex w-[104px] shrink-0 items-center gap-1.5">
                    <Bar value={g.value} status={g.status} height={4} />
                    <span className="w-[30px] shrink-0 text-right text-[10.5px] tabular-nums text-faint">
                      {Math.round(g.value * 100)}%
                    </span>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      className="btn btn-ghost h-6 px-1.5 text-[11px] text-accent"
                      onClick={() => start(g.qs.slice(0, 4).map((i) => i.q))}
                    >
                      重做 {Math.min(4, g.qs.length)} 题
                    </button>
                    <button
                      className="btn btn-ghost h-6 px-1.5 text-[11px] text-muted"
                      onClick={() => {
                        const prev = reviews[g.id];
                        setReview(g.id, {
                          node: g.id,
                          due: Date.now() - 1000,
                          interval: 1,
                          reps: prev?.reps ?? 0,
                          lastAt: Date.now(),
                        });
                        flash(`「${g.title}」已塞进今天的复习队列`);
                      }}
                    >
                      <Icon name="repeat" size={11} />
                      塞回复习
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <Empty
            icon="layers"
            title="这个分类下没有能按知识点归的错题"
            hint="换个分类看看，或者去诊断里把新的断层探出来。"
          />
        )
      ) : filtered.length ? (
        <div className="card divide-y divide-line p-0">
          {filtered.map((it) => {
            const node = NODE_MAP.get(it.q.node);
            const fixed = isFixed(it);
            return (
              <div key={it.q.id} className="px-3.5 py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="h-[10px] w-[3px] rounded-full"
                    style={{ background: node ? `hsl(${BRANCH_META[node.branch].hue} 32% 52%)` : '#ccc' }}
                  />
                  <Link to={`/node/${it.q.node}`} className="text-[11px] text-muted hover:text-accent">
                    {it.nodeTitle}
                  </Link>
                  <span className="text-[10px] text-line-2">·</span>
                  <span className="text-[10.5px] text-faint">难度 {it.q.level}</span>
                  {it.wrong >= 2 ? (
                    <span className="rounded-full bg-seal-soft px-1.5 py-[1px] text-[10px] text-seal">
                      错 {it.wrong} 次
                    </span>
                  ) : null}
                  {it.reason ? (
                    <span className="rounded-full bg-accent-soft px-1.5 py-[1px] text-[10px] text-accent">
                      {MISTAKE_REASON_LABEL[it.reason]}
                    </span>
                  ) : null}
                  {fixed ? (
                    <span className="rounded-full bg-moss-soft px-1.5 py-[1px] text-[10px] text-moss">已订正</span>
                  ) : null}
                  <span className="ml-auto text-[10.5px] text-faint">{fmtRelative(it.lastAt)}</span>
                </div>
                <div className="mt-1.5 line-clamp-2 text-[12.5px] leading-[1.7] text-ink-2">
                  <MathText text={it.q.stem} />
                </div>

                {it.note ? (
                  <div className="mt-1.5 border-l-2 border-line-2 pl-2 text-[11.5px] leading-relaxed text-muted">
                    {it.note}
                  </div>
                ) : null}

                {editingNote === it.q.id ? (
                  <div className="mt-2 flex gap-1.5">
                    <input
                      className="field h-7 flex-1 text-[11.5px]"
                      placeholder="当时卡在哪一步？写一句，下次翻到能想起来。"
                      value={noteDraft}
                      autoFocus
                      onChange={(e) => setNoteDraft(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          setMistake(it.q.id, { note: noteDraft.trim() || undefined });
                          setEditingNote(null);
                        }
                        if (e.key === 'Escape') setEditingNote(null);
                      }}
                    />
                    <button
                      className="btn h-7 px-2 text-[11px]"
                      onClick={() => {
                        setMistake(it.q.id, { note: noteDraft.trim() || undefined });
                        setEditingNote(null);
                      }}
                    >
                      存
                    </button>
                  </div>
                ) : null}

                <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                  <button className="btn btn-ghost h-6 px-1.5 text-[11px] text-accent" onClick={() => start([it.q])}>
                    重做这题
                  </button>
                  <span className="mx-1 h-3 w-px bg-line" />
                  <span className="text-[10.5px] text-faint">错因</span>
                  {REASONS.map((r) => (
                    <button
                      key={r}
                      title={REASON_HINT[r]}
                      onClick={() => setMistake(it.q.id, { reason: it.reason === r ? undefined : r })}
                      className={clsx(
                        'rounded-full border px-1.5 py-[1px] text-[10px] transition-colors',
                        it.reason === r
                          ? 'border-accent bg-accent-soft text-accent'
                          : 'border-line text-faint hover:border-line-2 hover:text-muted',
                      )}
                    >
                      {MISTAKE_REASON_LABEL[r]}
                    </button>
                  ))}
                  <span className="mx-1 h-3 w-px bg-line" />
                  <button
                    className="btn btn-ghost h-6 px-1.5 text-[11px] text-muted"
                    onClick={() => {
                      setEditingNote(it.q.id);
                      setNoteDraft(it.note ?? '');
                    }}
                  >
                    <Icon name="edit" size={11} />
                    {it.note ? '改备注' : '写一句'}
                  </button>
                  <button
                    className={clsx('btn btn-ghost h-6 px-1.5 text-[11px]', fixed ? 'text-moss' : 'text-muted')}
                    onClick={() => setMistake(it.q.id, { correctedAt: fixed ? undefined : Date.now() })}
                  >
                    <Icon name="check" size={11} />
                    {fixed ? '撤销订正' : '标为已订正'}
                  </button>
                  <button className="btn btn-ghost h-6 px-1.5 text-[11px] text-muted" onClick={() => pushToReview(it)}>
                    <Icon name="repeat" size={11} />
                    塞回复习
                  </button>
                  <span className="ml-auto text-[10.5px] text-faint">
                    {node ? `${STAGE_META[node.stage].short} · 共 ${it.count} 次作答` : ''}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Empty
          icon="alert"
          title={items.length ? '这个分类下没有题' : '错题本是空的'}
          hint={
            items.length
              ? '换个分类，或者把错因筛选清掉。'
              : '答错的题会自动进来。第一时间错不算坏事，反复错同一道才是信号。'
          }
          action={
            items.length ? null : (
              <Link to="/diagnose" className="btn">
                去做诊断
              </Link>
            )
          }
        />
      )}

      {flagged.length ? (
        <div className="card p-4 lift">
          <SectionHead
            label="题目质量"
            title="我标记过有问题的题"
            action={<span className="text-[11px] text-faint">{flagged.length} 题</span>}
          />
          <div className="space-y-1.5">
            {flagged.slice(0, 12).map(([qid, list]) => {
              const q = QUESTION_MAP.get(qid);
              if (!q) return null;
              return (
                <div key={qid} className="flex items-start gap-2 text-[11.5px]">
                  <Icon name="flag" size={12} className="mt-[3px] shrink-0 text-seal" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-ink-2">
                      <MathText text={q.stem} />
                    </div>
                    <div className="text-[10.5px] text-faint">
                      {NODE_MAP.get(q.node)?.title} ·{' '}
                      {list
                        .map((f) => ({ 'wrong-answer': '答案有误', unclear: '表述不清', typo: '错别字' })[f])
                        .join('、')}
                    </div>
                  </div>
                  <button className="shrink-0 text-faint hover:text-seal" onClick={() => unflagQuestion(qid)} aria-label="清除">
                    <Icon name="close" size={12} />
                  </button>
                </div>
              );
            })}
          </div>
          <Divider className="my-3" />
          <p className="text-[11px] leading-relaxed text-faint">
            内容由人工校订，但仍可能有错。发现答案不对、表述含糊或者错别字，就在做题时点「题目有误」——这些标记会留在这里，方便你回头核对。
          </p>
        </div>
      ) : null}

      <div className="pb-2">
        <Link to="/tree" className="text-[11.5px] text-faint hover:text-accent">
          题库总量：{[...QUESTIONS_BY_NODE.values()].reduce((n, arr) => n + arr.length, 0)} 题，覆盖{' '}
          {QUESTIONS_BY_NODE.size} 个节点 →
        </Link>
      </div>
    </div>
  );
}
