import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { BRANCH_META, BRANCHES, NODES, NODE_MAP, STAGE_META, STAGES, TOPO_NODES, searchNodes } from '../data';
import type { BranchId, Stage } from '../data/types';
import { useMastery } from '../store/hooks';
import { ancestorsOf, descendantsOf } from '../data';
import { KnowledgeGraph } from '../components/KnowledgeGraph';
import { Icon } from '../components/Icons';
import { Bar, Difficulty, StatusPill } from '../components/ui';
import { STATUS_LABEL } from '../engine/mastery';

type View = 'graph' | 'list';

export function TreePage() {
  const mastery = useMastery();
  const [params, setParams] = useSearchParams();
  const [view, setView] = useState<View>('graph');
  const [q, setQ] = useState('');
  const [selected, setSelected] = useState<string | null>(null);
  const [stage, setStage] = useState<Stage | null>((params.get('stage') as Stage) || null);
  const [branch, setBranch] = useState<BranchId | null>((params.get('branch') as BranchId) || null);

  useEffect(() => {
    const next = new URLSearchParams();
    if (stage) next.set('stage', stage);
    if (branch) next.set('branch', branch);
    setParams(next, { replace: true });
  }, [stage, branch, setParams]);

  const results = useMemo(() => (q.trim() ? searchNodes(q, 16) : []), [q]);
  const highlight = useMemo(() => (results.length ? new Set(results.map((n) => n.id)) : null), [results]);
  const sel = selected ? NODE_MAP.get(selected) : null;

  const list = useMemo(() => {
    let items = TOPO_NODES.slice().sort(
      (a, b) =>
        STAGE_META[a.stage].order - STAGE_META[b.stage].order ||
        a.depth - b.depth ||
        BRANCH_META[a.branch].label.localeCompare(BRANCH_META[b.branch].label, 'zh-CN'),
    );
    if (stage) items = items.filter((n) => n.stage === stage);
    if (branch) items = items.filter((n) => n.branch === branch);
    if (q.trim()) {
      const ids = new Set(searchNodes(q, 60).map((n) => n.id));
      items = items.filter((n) => ids.has(n.id));
    }
    return items;
  }, [stage, branch, q]);

  const selMastery = selected ? mastery.get(selected) : null;
  const selPrereqs = sel ? sel.prereqs.map((id) => NODE_MAP.get(id)).filter(Boolean) : [];
  const selChildren = sel ? sel.children.map((id) => NODE_MAP.get(id)).filter(Boolean) : [];
  const selAncestors = selected ? ancestorsOf(selected) : [];
  const selDescendants = selected ? descendantsOf(selected) : [];

  return (
    <div className="space-y-4">
      {/* 工具栏 */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[190px] flex-1">
          <Icon name="search" size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="搜知识点，比如「导数」「容斥」"
            className="field h-8 w-full pl-8 text-[12.5px]"
          />
          {q ? (
            <button className="absolute right-2 top-1/2 -translate-y-1/2 text-faint hover:text-ink" onClick={() => setQ('')} aria-label="清空">
              <Icon name="close" size={13} />
            </button>
          ) : null}
        </div>
        <div className="flex items-center rounded-[2px] border border-line p-0.5">
          {(['graph', 'list'] as View[]).map((v) => (
            <button
              key={v}
              onClick={() => setView(v)}
              className={clsx(
                'h-7 rounded-[1px] px-2.5 text-[12px] transition-colors',
                view === v ? 'bg-ink text-paper' : 'text-muted hover:text-ink',
              )}
            >
              {v === 'graph' ? '图谱' : '列表'}
            </button>
          ))}
        </div>
      </div>

      {/* 筛选 */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          onClick={() => setStage(null)}
          className={clsx('chip', !stage && 'border-accent bg-accent-soft text-accent')}
        >
          全部学段
        </button>
        {STAGES.map((s) => (
          <button
            key={s}
            onClick={() => setStage(stage === s ? null : s)}
            className={clsx('chip', stage === s && 'border-accent bg-accent-soft text-accent')}
          >
            {STAGE_META[s].short}
            <span className="ml-1 text-[10px] opacity-60">{NODES.filter((n) => n.stage === s).length}</span>
          </button>
        ))}
        <span className="mx-1 h-4 w-px bg-line" />
        {BRANCHES.map((b) => (
          <button
            key={b}
            onClick={() => setBranch(branch === b ? null : b)}
            className={clsx('chip', branch === b && 'border-accent bg-accent-soft text-accent')}
          >
            <span className="h-[6px] w-[6px] rounded-full" style={{ background: `hsl(${BRANCH_META[b].hue} 32% 52%)` }} />
            {BRANCH_META[b].label}
          </button>
        ))}
        {(stage || branch || q) && (
          <button
            className="chip text-faint"
            onClick={() => {
              setStage(null);
              setBranch(null);
              setQ('');
            }}
          >
            <Icon name="close" size={11} />
            清除
          </button>
        )}
      </div>

      {q.trim() ? (
        <div className="rounded-[3px] border border-line bg-card px-3.5 py-2.5">
          <div className="mb-1.5 text-[11px] text-faint">
            找到 {results.length} 个节点{q.trim() ? '' : ''}
          </div>
          {results.length ? (
            <div className="flex flex-wrap gap-1.5">
              {results.map((n) => (
                <button key={n.id} onClick={() => setSelected(n.id)} className="chip hover:border-accent">
                  {n.title}
                  <span className="text-[10px] text-faint">{STAGE_META[n.stage].short}</span>
                </button>
              ))}
            </div>
          ) : (
            <p className="text-[12px] text-muted">没有匹配。试试更短的关键词，或者直接在图谱里找。</p>
          )}
        </div>
      ) : null}

      <div className={clsx('grid gap-4', sel ? 'xl:grid-cols-[1fr_320px]' : '')}>
        {view === 'graph' ? (
          <KnowledgeGraph
            mastery={mastery}
            selected={selected}
            onSelect={(id) => setSelected(id === selected ? null : id)}
            highlight={highlight}
            branchFilter={branch}
            stageFilter={stage}
            className="w-full"
            height={sel ? 560 : 620}
          />
        ) : (
          <div className="card divide-y divide-line p-0">
            {list.length ? (
              list.map((n, idx) => {
                const m = mastery.get(n.id);
                const prev = idx > 0 ? list[idx - 1] : null;
                const showHead = !prev || prev.stage !== n.stage;
                return (
                  <Fragment key={n.id}>
                  {showHead ? (
                    <div className="sticky top-[53px] z-[1] flex items-center gap-2 border-y border-line bg-paper-2/95 px-3.5 py-1.5 backdrop-blur-sm">
                      <span className="label">{STAGE_META[n.stage].label}</span>
                      <span className="text-[10px] text-faint">
                        {list.filter((x) => x.stage === n.stage).length} 个节点 · 平均难度{' '}
                        {(
                          list.filter((x) => x.stage === n.stage).reduce((a, x) => a + x.difficulty, 0) /
                          Math.max(1, list.filter((x) => x.stage === n.stage).length)
                        ).toFixed(1)}
                      </span>
                    </div>
                  ) : null}
                  <button
                    onClick={() => setSelected(n.id)}
                    className={clsx('flex w-full items-center gap-3 px-3.5 py-2 text-left transition-colors hover:bg-paper-2/60', selected === n.id && 'bg-accent-soft/50')}
                  >
                    <span
                      className="h-8 w-[3px] shrink-0 rounded-full"
                      style={{ background: `hsl(${BRANCH_META[n.branch].hue} 32% 52%)`, opacity: m?.evidence ? 0.85 : 0.3 }}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[13px] text-ink">{n.title}</div>
                      <div className="truncate text-[10.5px] text-faint">
                        {STAGE_META[n.stage].short} · {BRANCH_META[n.branch].label} · {n.prereqs.length} 个前置
                      </div>
                    </div>
                    <Difficulty level={n.difficulty} />
                    <div className="w-[86px] shrink-0">
                      <Bar value={m?.value ?? 0} status={m?.status ?? 'unknown'} height={4} />
                    </div>
                    <span className="w-[54px] shrink-0 text-right text-[10.5px] text-faint">
                      {STATUS_LABEL[m?.status ?? 'unknown']}
                    </span>
                  </button>
                  </Fragment>
                );
              })
            ) : (
              <p className="px-4 py-8 text-center text-[12.5px] text-muted">当前筛选下没有节点。</p>
            )}
          </div>
        )}

        {sel ? (
          <aside className="card h-fit p-4 lift xl:sticky xl:top-[72px]">
            <div className="mb-1 flex items-start justify-between gap-2">
              <div className="label">
                {STAGE_META[sel.stage].label} · {BRANCH_META[sel.branch].label}
              </div>
              <button className="text-faint hover:text-ink" onClick={() => setSelected(null)} aria-label="关闭">
                <Icon name="close" size={14} />
              </button>
            </div>
            <h3 className="font-serif text-[18px] leading-snug text-ink">{sel.title}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusPill status={selMastery?.status ?? 'unknown'} />
              <span className="text-[11px] tabular-nums text-faint">掌握 {Math.round((selMastery?.value ?? 0) * 100)}%</span>
              <Difficulty level={sel.difficulty} />
            </div>

            <p className="mt-3 text-[12.5px] leading-relaxed text-ink-2">
              {sel.content.summary || '这个节点还没有写摘要。'}
            </p>

            <div className="mt-3 grid grid-cols-3 gap-2 border-y border-line py-2">
              <div>
                <div className="font-serif text-[15px] tabular-nums text-ink">{selAncestors.length}</div>
                <div className="text-[10px] text-faint">前置</div>
              </div>
              <div>
                <div className="font-serif text-[15px] tabular-nums text-ink">{selDescendants.length}</div>
                <div className="text-[10px] text-faint">后续</div>
              </div>
              <div>
                <div className="font-serif text-[15px] tabular-nums text-ink">{sel.questionCount}</div>
                <div className="text-[10px] text-faint">题目</div>
              </div>
            </div>

            {selPrereqs.length ? (
              <div className="mt-3">
                <div className="label mb-1.5">直接前置</div>
                <div className="flex flex-wrap gap-1">
                  {selPrereqs.map((p) => (
                    <button key={p!.id} onClick={() => setSelected(p!.id)} className="chip hover:border-accent">
                      {p!.title}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-3 text-[11.5px] text-faint">这是根节点，没有前置。</p>
            )}

            {selChildren.length ? (
              <div className="mt-3">
                <div className="label mb-1.5">直接后续</div>
                <div className="flex flex-wrap gap-1">
                  {selChildren.slice(0, 8).map((c) => (
                    <button key={c!.id} onClick={() => setSelected(c!.id)} className="chip hover:border-accent">
                      {c!.title}
                    </button>
                  ))}
                  {selChildren.length > 8 ? <span className="chip text-faint">+{selChildren.length - 8}</span> : null}
                </div>
              </div>
            ) : null}

            <div className="mt-4 space-y-1.5">
              <Link to={`/node/${sel.id}`} className="btn btn-primary w-full justify-center text-[12.5px]">
                <Icon name="book" size={14} />
                进入学习
              </Link>
              <Link to={`/diagnose?node=${sel.id}`} className="btn w-full justify-center text-[12.5px]">
                <Icon name="target" size={14} />
                单点体检
              </Link>
            </div>
          </aside>
        ) : null}
      </div>

      <p className="pb-2 text-[11px] leading-relaxed text-faint">
        图谱里每个方块是一个知识点，箭头表示「先会这个，才谈得上那个」。滚轮缩放、拖动平移，点方块看详情。虚线 = 前置还没测过。
      </p>
    </div>
  );
}
