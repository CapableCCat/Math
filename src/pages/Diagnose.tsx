import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import clsx from 'clsx';
import { BRANCH_META, NODE_MAP, QUESTIONS_BY_NODE, STAGE_META, searchNodes } from '../data';
import { buildNode, buildScan, buildTarget, type DiagnosticPlan } from '../engine/diagnostic';
import type { AttemptMode } from '../engine/types';
import { useApp } from '../store';
import { useMastery, useTrack } from '../store/hooks';
import { Icon } from '../components/Icons';
import { Bar, Divider, SectionHead, StatusPill } from '../components/ui';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';

interface Finished {
  plan: DiagnosticPlan;
  results: QuizResult[];
  before: Map<string, number>;
  after: Map<string, number>;
}

export function DiagnosePage() {
  const [params, setParams] = useSearchParams();
  const mastery = useMastery();
  const track = useTrack();
  const attemptCount = useApp((s) => s.data.attempts.length);
  const setSelfAssess = useApp((s) => s.setSelfAssess);

  const [plan, setPlan] = useState<DiagnosticPlan | null>(null);
  const [finished, setFinished] = useState<Finished | null>(null);
  const [goalId, setGoalId] = useState<string>(track.goals[0] ?? '');
  const [nodeQuery, setNodeQuery] = useState('');
  const [mode, setMode] = useState<AttemptMode>('diagnose');

  const beforeSnapshot = useMemo(() => new Map([...mastery.entries()].map(([k, v]) => [k, v.value])), [mastery]);

  const start = useCallback(
    (p: DiagnosticPlan, m: AttemptMode = 'diagnose') => {
      if (!p.questions.length) return;
      setFinished(null);
      setMode(m);
      setPlan(p);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [],
  );

  // 从知识树 / 节点页带 ?node= 进来，直接开单点体检
  useEffect(() => {
    const id = params.get('node');
    if (!id) return;
    const target = NODE_MAP.get(id);
    if (!target) return;
    const p = buildNode(mastery, id);
    if (p.questions.length) {
      setFinished(null);
      setMode('diagnose');
      setPlan(p);
    }
    params.delete('node');
    setParams(params, { replace: true });
    // 只在初次进入时触发
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // 首次引导带 ?auto=1 进来，直接开基线扫描
  useEffect(() => {
    if (!params.get('auto')) return;
    const p = buildScan(mastery, track, 15);
    if (p.questions.length) {
      setFinished(null);
      setMode('diagnose');
      setPlan(p);
    }
    params.delete('auto');
    setParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = (results: QuizResult[]) => {
    if (!plan) return;
    const answered = results.filter((r) => !r.skipped);
    if (answered.length && answered.every((r) => r.correct)) {
      for (const id of new Set(answered.map((r) => r.node))) setSelfAssess(id, 3);
    }
    setFinished({
      plan,
      results,
      before: beforeSnapshot,
      after: new Map([...mastery.entries()].map(([k, v]) => [k, v.value])),
    });
    setPlan(null);
  };

  const candidates = useMemo(() => searchNodes(nodeQuery, 8), [nodeQuery]);

  if (plan) {
    return (
      <div className="py-2">
        <QuizRunner plan={plan} mode={mode} onFinish={finish} onQuit={() => setPlan(null)} adaptive={mode === 'diagnose'} />
      </div>
    );
  }

  if (finished) {
    const correct = finished.results.filter((r) => r.correct).length;
    const rate = finished.results.length ? correct / finished.results.length : 0;
    const byNode = new Map<string, { total: number; ok: number }>();
    for (const r of finished.results) {
      const e = byNode.get(r.node) ?? { total: 0, ok: 0 };
      e.total += 1;
      if (r.correct) e.ok += 1;
      byNode.set(r.node, e);
    }
    const wrongs = [...byNode.entries()]
      .filter(([, v]) => v.ok < v.total)
      .sort((a, b) => a[1].ok / a[1].total - b[1].ok / b[1].total);

    return (
      <div className="mx-auto max-w-[680px] space-y-4">
        <div className="card p-5 text-center lift">
          <div className="label">诊断完成</div>
          <div className="mt-1 font-serif text-[22px] text-ink">{finished.plan.title}</div>
          <p className="mt-1 text-[12.5px] text-muted">
            {finished.results.length} 题，对 {correct} 题，正确率 {Math.round(rate * 100)}%
          </p>
          <p className="mx-auto mt-3 max-w-[46ch] text-[12px] leading-relaxed text-muted">
            {rate >= 0.8
              ? '整体比预想的稳。接下来按复习节奏走就行。'
              : rate >= 0.5
                ? '有基础，但不够成网。下面列的是这次暴露出来的薄弱点。'
                : '这不是坏消息——你终于知道墙在哪里了。从最底下的那一块开始补。'}
          </p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to="/" className="btn btn-primary">
              看今日计划
            </Link>
            <button className="btn" onClick={() => setFinished(null)}>
              再做一套
            </button>
          </div>
        </div>

        <div className="card p-4 lift">
          <SectionHead label="这次摸到的水位" title={`${byNode.size} 个节点`} />
          <div className="divide-y divide-line">
            {[...byNode.entries()]
              .sort((a, b) => (NODE_MAP.get(a[0])?.depth ?? 0) - (NODE_MAP.get(b[0])?.depth ?? 0))
              .map(([id, v]) => {
                const node = NODE_MAP.get(id);
                const m = mastery.get(id);
                const delta = (m?.value ?? 0) - (finished.before.get(id) ?? 0.5);
                return (
                  <Link key={id} to={`/node/${id}`} className="flex items-center gap-3 py-2 hover:text-accent">
                    <span className="w-[3px] shrink-0 self-stretch rounded-full" style={{ background: `hsl(${BRANCH_META[node!.branch].hue} 32% 52%)` }} />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] text-ink">{node!.title}</div>
                      <div className="text-[10.5px] text-faint">
                        {STAGE_META[node!.stage].short} · 对 {v.ok}/{v.total}
                      </div>
                    </div>
                    <div className="w-[70px] shrink-0">
                      <Bar value={m?.value ?? 0} status={m?.status ?? 'unknown'} height={4} />
                    </div>
                    <span
                      className={clsx(
                        'w-[48px] shrink-0 text-right text-[11px] tabular-nums',
                        delta > 0.001 ? 'text-moss' : delta < -0.001 ? 'text-seal' : 'text-faint',
                      )}
                    >
                      {delta > 0.001 ? '+' : ''}
                      {Math.round(delta * 100)}%
                    </span>
                  </Link>
                );
              })}
          </div>
        </div>

        {wrongs.length ? (
          <div className="card p-4 lift">
            <SectionHead label="建议顺路补" title="这次错得最多的地方" />
            <div className="flex flex-wrap gap-1.5">
              {wrongs.slice(0, 8).map(([id, v]) => {
                const node = NODE_MAP.get(id)!;
                return (
                  <Link key={id} to={`/node/${id}`} className="chip hover:border-seal hover:text-seal">
                    {node.title}
                    <span className="text-[10px] text-seal/70">{v.total - v.ok} 错</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[860px] space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        {/* 基线扫描 */}
        <div className="card flex flex-col p-4 lift">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-accent-soft text-accent">
              <Icon name="layers" size={15} />
            </span>
            <div>
              <div className="font-serif text-[14px] text-ink">基线扫描</div>
              <div className="text-[10.5px] text-faint">第一次来，或者想知道整体水位</div>
            </div>
          </div>
          <p className="mt-2 flex-1 text-[12px] leading-relaxed text-muted">
            按学段铺开抽 15 题，每个学段、每个板块都有机会出现。不是考试，答错很正常——它只是在量你现在站在哪。
          </p>
          <button className="btn btn-primary mt-3 w-full justify-center text-[12.5px]" onClick={() => start(buildScan(mastery, track, 15))}>
            <Icon name="play" size={13} />
            开始扫描（约 15 题）
          </button>
        </div>

        {/* 目标倒推 */}
        <div className="card flex flex-col p-4 lift">
          <div className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-seal-soft text-seal">
              <Icon name="target" size={15} />
            </span>
            <div>
              <div className="font-serif text-[14px] text-ink">目标倒推</div>
              <div className="text-[10.5px] text-faint">从「要考到哪」往回追断层</div>
            </div>
          </div>
          <p className="mt-2 text-[12px] leading-relaxed text-muted">
            选一个终点，系统顺着它的前置链往回出 12 题，看断层压在第几层。
          </p>
          <div className="mt-2 flex flex-wrap gap-1">
            {track.goals.length ? (
              track.goals.map((g) => {
                const node = NODE_MAP.get(g);
                if (!node) return null;
                return (
                  <button
                    key={g}
                    onClick={() => setGoalId(g)}
                    className={clsx('chip', goalId === g && 'border-seal bg-seal-soft text-seal')}
                  >
                    {node.title}
                  </button>
                );
              })
            ) : (
              <span className="text-[11px] text-faint">当前是自由模式，没有设定终点。去设置里选一个目标。</span>
            )}
          </div>
          <button
            className="btn mt-3 w-full justify-center text-[12.5px]"
            disabled={!goalId}
            onClick={() => start(buildTarget(mastery, goalId, 12))}
          >
            开始倒推（约 12 题）
          </button>
        </div>
      </div>

      {/* 单点体检 */}
      <div className="card p-4 lift">
        <SectionHead label="对着一个知识点" title="单点体检" />
        <p className="text-[12px] leading-relaxed text-muted">
          测一个节点本身 3 题，再抽 1 题验证它的直接前置还在不在。适合「我记得学过，但不确定还会不会」的情况。
        </p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Icon name="search" size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-faint" />
            <input
              value={nodeQuery}
              onChange={(e) => setNodeQuery(e.target.value)}
              placeholder="搜一个知识点"
              className="field h-8 w-full pl-8 text-[12.5px]"
            />
          </div>
          {nodeQuery.trim() ? (
            <div className="flex w-full flex-wrap gap-1">
              {candidates.length ? (
                candidates.map((n) => (
                  <button
                    key={n.id}
                    className="chip hover:border-accent"
                    onClick={() => {
                      setNodeQuery('');
                      start(buildNode(mastery, n.id));
                    }}
                  >
                    {n.title}
                    <span className="text-[10px] text-faint">{STAGE_META[n.stage].short}</span>
                  </button>
                ))
              ) : (
                <span className="text-[11px] text-faint">没找到</span>
              )}
            </div>
          ) : null}
        </div>
      </div>

      {/* 最近可测的 */}
      <div className="card p-4 lift">
        <SectionHead label="没测过的" title="从这些开始也行" />
        <div className="flex flex-wrap gap-1.5">
          {[...mastery.values()]
            .filter((m) => !m.evidence && (QUESTIONS_BY_NODE.get(m.id)?.length ?? 0) > 0)
            .sort((a, b) => (NODE_MAP.get(b.id)?.children.length ?? 0) - (NODE_MAP.get(a.id)?.children.length ?? 0))
            .slice(0, 14)
            .map((m) => {
              const node = NODE_MAP.get(m.id)!;
              return (
                <button key={m.id} className="chip hover:border-accent hover:text-accent" onClick={() => start(buildNode(mastery, m.id))}>
                  {node.title}
                  <span className="text-[10px] text-faint">{node.questionCount} 题</span>
                </button>
              );
            })}
          {[...mastery.values()].every((m) => m.evidence) ? (
            <span className="text-[11.5px] text-muted">所有节点都测过了。去看「今日计划」或者复习。</span>
          ) : null}
        </div>
        <Divider className="my-3" />
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-faint">
          <span className="flex items-center gap-1">
            <StatusPill status="unknown" /> 未测
          </span>
          <span className="flex items-center gap-1">
            <StatusPill status="weak" /> 薄弱
          </span>
          <span className="flex items-center gap-1">
            <StatusPill status="learning" /> 在学
          </span>
          <span className="flex items-center gap-1">
            <StatusPill status="solid" /> 稳固
          </span>
          <span className="ml-auto">诊断时的作答会计入掌握度，也会自动排进复习</span>
        </div>
      </div>

      <p className="pb-2 text-[11px] leading-relaxed text-faint">
        提示：答错时系统会顺手追一道它的前置题。如果连前置也错，说明断层在更下面一层——这正是要找的东西。
        {' '}
        当前已记录 {attemptCount} 次作答。
      </p>
    </div>
  );
}
