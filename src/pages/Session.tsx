import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import type { Question } from '../data/types';
import { NODE_MAP, QUESTION_MAP, QUESTIONS_BY_NODE } from '../data';
import { useMastery, usePersist, usePlan, useTrack } from '../store/hooks';
import { useApp } from '../store';
import { fmtDue, scheduleReview } from '../engine/srs';
import { collectWrongItems, isCorrected } from '../engine/mistakes';
import { MathText } from '../components/MathText';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';
import type { DiagnosticPlan } from '../engine/diagnostic';
import { Icon } from '../components/Icons';
import { Bar, SectionHead, StatusPill } from '../components/ui';

type Stage = 'intro' | 'brief' | 'quiz' | 'end' | 'summary';

interface Step {
  key: 'mistake' | 'gap' | 'learn' | 'review';
  node: string;
  title: string;
  reason: string;
  /** 需要先读一遍（补漏 / 新学），复习直接开测 */
  read: boolean;
  questions: Question[];
}

const STEP_LABEL: Record<Step['key'], string> = {
  mistake: '清错题',
  gap: '补漏',
  learn: '新学',
  review: '复习',
};

/** 从题目里挑「最易 / 中间 / 最难」，比随机更能测出真实水位 */
function pickProbe(questions: Question[], n = 3): Question[] {
  if (questions.length <= n) return [...questions];
  const sorted = [...questions].sort((a, b) => a.level - b.level);
  const picks: Question[] = [sorted[0], sorted[Math.floor(sorted.length / 2)], sorted[sorted.length - 1]];
  const seen = new Set(picks.map((q) => q.id));
  for (const q of sorted) {
    if (picks.length >= n) break;
    if (!seen.has(q.id)) {
      picks.push(q);
      seen.add(q.id);
    }
  }
  return picks;
}

export function SessionPage() {
  const navigate = useNavigate();
  const plan = usePlan();
  const track = useTrack();
  const mastery = useMastery();
  const { attempts, reviews, mistakes } = usePersist();
  const setReview = useApp((s) => s.setReview);
  const finishSession = useApp((s) => s.finishSession);
  const setSelfAssess = useApp((s) => s.setSelfAssess);

  const liveSteps = useMemo<Step[]>(() => {
    const out: Step[] = [];
    const seenNodes = new Set<string>();

    // 第 0 步：先把没订正的错题清一道。取错得最多、最近还在错的那个节点，最多两题
    const open = collectWrongItems(attempts, mistakes).filter((w) => !isCorrected(w));
    if (open.length) {
      const byNode = new Map<string, number>();
      for (const w of open) byNode.set(w.node, (byNode.get(w.node) ?? 0) + 1);
      const top = [...byNode.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      if (top) {
        const picked = open
          .filter((w) => w.node === top)
          .slice(0, 2)
          .map((w) => QUESTION_MAP.get(w.qid))
          .filter((q): q is Question => Boolean(q));
        const node = NODE_MAP.get(top);
        if (picked.length && node) {
          seenNodes.add(top);
          out.push({
            key: 'mistake',
            node: top,
            title: node.title,
            reason: `${byNode.get(top)} 道错题还挂着，先清掉再往前走。`,
            read: false,
            questions: picked,
          });
        }
      }
    }

    const push = (item: typeof plan.gap, key: Step['key'], read: boolean) => {
      if (!item) return;
      // 同一个节点在一串里只出现一次：补漏优先，其次新学，最后复习
      if (seenNodes.has(item.node)) return;
      seenNodes.add(item.node);
      const pool = QUESTIONS_BY_NODE.get(item.node) ?? [];
      if (!pool.length) return;
      const questions = key === 'review' ? pool.slice(0, 2) : pickProbe(pool, 3);
      if (!questions.length) return;
      out.push({ key, node: item.node, title: item.title, reason: item.reason, read, questions });
    };
    push(plan.gap, 'gap', true);
    push(plan.learn, 'learn', true);
    push(plan.review, 'review', false);
    return out;
  }, [plan, attempts, mistakes]);

  /** 一串开始后就把步骤冻住：中途作答会改变掌握度，不能让计划跟着抖 */
  const [frozen, setFrozen] = useState<Step[] | null>(null);
  const steps = frozen ?? liveSteps;
  const [stage, setStage] = useState<Stage>('intro');
  const [cursor, setCursor] = useState(0);
  const [allResults, setAllResults] = useState<QuizResult[]>([]);
  const [stepNote, setStepNote] = useState('');
  const startedAt = useRef(Date.now());
  const before = useRef<Map<string, number>>(new Map());

  const step = steps[cursor];

  const quizPlan = useMemo<DiagnosticPlan | null>(() => {
    if (!step) return null;
    return {
      mode: step.key === 'review' ? 'review' : step.key === 'mistake' ? 'mistake' : 'node',
      title: `${STEP_LABEL[step.key]} · ${step.title}`,
      subtitle:
        step.key === 'review'
          ? '上次到点了，两题确认还在。'
          : step.key === 'mistake'
            ? '这两道之前错过的，做对了才算真的过去。'
            : '三道题，从浅到深，看看是真懂还是眼熟。',
      questions: step.questions,
      nodeIds: [step.node],
    };
  }, [step]);

  const begin = () => {
    setFrozen(liveSteps);
    startedAt.current = Date.now();
    before.current = new Map([...mastery.entries()].map(([k, v]) => [k, v.value]));
    setAllResults([]);
    setCursor(0);
    setStage(liveSteps[0].read ? 'brief' : 'quiz');
  };

  const finishStep = (results: QuizResult[]) => {
    const node = results[0]?.node;
    const m = node ? (mastery.get(node)?.value ?? 0.5) : 0.5;
    const right = results.filter((r) => r.correct).length;
    const rate = results.length ? right / results.length : 0;
    if (node) setReview(node, scheduleReview(undefined, m, node));
    // 三题全对且没有跳过，视为主观「有把握」；用户仍可在节点页改
    if (node && results.length > 0 && results.every((r) => r.correct)) setSelfAssess(node, 3);
    setAllResults((prev) => [...prev, ...results]);
    setStepNote(
      rate === 1
        ? '全对——这个点可以往前走了。'
        : rate >= 0.67
          ? '大致在，但还有缝：错的那道回头看解析第二步。'
          : '这次没过，待会儿回到这一步再读一遍。',
    );
    setStage('end');
  };

  const next = () => {
    if (cursor + 1 < steps.length) {
      setCursor(cursor + 1);
      setStage(steps[cursor + 1].read ? 'brief' : 'quiz');
    } else {
      finishSession({
        startedAt: startedAt.current,
        endedAt: Date.now(),
        mode: 'practice',
        answered: allResults.length,
        correct: allResults.filter((r) => r.correct).length,
        nodeIds: steps.map((s) => s.node),
        label: '今天这一串',
      });
      setStage('summary');
    }
  };

  // 没有可排的内容
  if (!steps.length) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="card p-6">
          <SectionHead label="今天这一串" title="现在排不出内容" />
          <p className="mt-2 text-[13px] leading-relaxed text-ink-2">
            可能是这个目标上的节点都已经稳固，也可能还没做过摸底——系统不知道从哪下手。先做一轮基线扫描，回来就有内容了。
          </p>
          <div className="mt-4 flex gap-2">
            <Link to="/diagnose?auto=1" className="btn btn-primary">
              <Icon name="target" size={14} />
              开始基线扫描
            </Link>
            <Link to="/tree" className="btn btn-ghost">
              翻知识树
            </Link>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 开场 ---------------- */
  if (stage === 'intro') {
    const totalQ = steps.reduce((n, s) => n + s.questions.length, 0);
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <section className="card p-6">
          <SectionHead label={`今天这一串 · ${track.name}`} title={`${steps.length} 步，${totalQ} 道题`} />
          <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-ink-2">
            不用自己挑。下面这几步是按错题、依赖链和到期时间排的：先把还挂着的错题做对，再补挡住你的那块，往上走一步，最后把快到期的过一遍。中间随时可以停，做过的都算数。
          </p>
          <ol className="mt-5 space-y-2">
            {steps.map((s, i) => (
              <li key={s.node} className="flex items-start gap-3 rounded-lg border border-line bg-card px-3 py-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-line-2 text-[11px] tabular-nums text-muted">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] font-medium text-accent">{STEP_LABEL[s.key]}</span>
                    <span className="truncate text-[14px] font-medium text-ink">{s.title}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] text-muted">{s.reason}</div>
                </div>
                <span className="mt-0.5 shrink-0 text-[11px] tabular-nums text-faint">{s.questions.length} 题</span>
              </li>
            ))}
          </ol>
          <div className="mt-5 flex items-center gap-2">
            <button className="btn btn-primary" onClick={begin}>
              <Icon name="play" size={14} />
              开始这一串
            </button>
            <Link to="/" className="btn btn-ghost">
              先不做了
            </Link>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 读 ---------------- */
  if (stage === 'brief' && step) {
    const node = NODE_MAP.get(step.node);
    const content = node?.content;
    const keyPoints = (content?.keyPoints ?? []).slice(0, 4);
    const formulas = (content?.formulas ?? []).slice(0, 3);
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <StepDots steps={steps} cursor={cursor} />
        <section className="card p-6">
          <div className="flex items-baseline justify-between gap-3">
            <span className="label">{STEP_LABEL[step.key]} · 先读一遍</span>
            <span className="text-[11px] text-faint">
              第 {cursor + 1} / {steps.length} 步
            </span>
          </div>
          <h2 className="mt-1.5 font-serif text-[22px] leading-snug text-ink">{step.title}</h2>
          <p className="mt-2 text-[13.5px] leading-[1.85] text-ink-2">
            <MathText text={content?.summary ?? '这个节点还没有写好摘要。'} />
          </p>
          {keyPoints.length > 0 && (
            <>
              <div className="label mt-5">要点</div>
              <ul className="mt-1.5 space-y-1.5">
                {keyPoints.map((k, i) => (
                  <li key={i} className="flex gap-2 text-[13px] leading-[1.8] text-ink-2">
                    <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-line-2" />
                    <span className="min-w-0 flex-1">
                      <MathText text={k} />
                    </span>
                  </li>
                ))}
              </ul>
            </>
          )}
          {formulas.length > 0 && (
            <>
              <div className="label mt-5">公式</div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {formulas.map((f, i) => (
                  <span key={i} className="rounded border border-line bg-paper-2/60 px-2 py-1">
                    <MathText text={f} />
                  </span>
                ))}
              </div>
            </>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <button className="btn btn-primary" onClick={() => setStage('quiz')}>
              <Icon name="play" size={14} />
              读完了，测 {step.questions.length} 题
            </button>
            <Link to={`/node/${step.node}`} className="btn btn-ghost">
              <Icon name="book" size={13} />
              看完整节点
            </Link>
            <span className="text-[11px] text-faint">测完再决定要不要继续往上走。</span>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 测 ---------------- */
  if (stage === 'quiz' && quizPlan && step) {
    return (
      <div className="mx-auto max-w-3xl">
        <StepDots steps={steps} cursor={cursor} />
        <QuizRunner
          key={`${step.node}-${cursor}`}
          plan={quizPlan}
          mode={step.key === 'review' ? 'review' : step.key === 'mistake' ? 'mistake' : 'practice'}
          onFinish={finishStep}
          onQuit={() => navigate('/')}
        />
      </div>
    );
  }

  /* ---------------- 单步结果 ---------------- */
  if (stage === 'end' && step) {
    const m = mastery.get(step.node);
    const value = m?.value ?? 0.5;
    const prev = before.current.get(step.node) ?? value;
    const delta = Math.round((value - prev) * 100);
    const last = allResults.slice(-step.questions.length);
    const right = last.filter((r) => r.correct).length;
    const isLast = cursor + 1 >= steps.length;
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <StepDots steps={steps} cursor={cursor} done />
        <section className="card p-6">
          <SectionHead
            label={`第 ${cursor + 1} / ${steps.length} 步 · ${STEP_LABEL[step.key]}`}
            title={step.title}
            action={<StatusPill status={m?.status ?? 'unknown'} />}
          />
          <div className="mt-4 flex items-center gap-3">
            <span className="text-[34px] font-light leading-none tabular-nums text-ink">
              {right}
              <span className="text-[16px] text-faint"> / {last.length}</span>
            </span>
            <span className="text-[12px] leading-relaxed text-ink-2">
              {stepNote}
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3">
            <Bar value={value} status={m?.status ?? 'unknown'} className="flex-1" />
            <span className="w-10 shrink-0 text-right text-[12px] tabular-nums text-ink-2">
              {Math.round(value * 100)}%
            </span>
            <span
              className={clsx(
                'w-14 shrink-0 text-right text-[11px] tabular-nums',
                delta > 0 ? 'text-moss' : delta < 0 ? 'text-seal' : 'text-faint',
              )}
            >
              {delta === 0 ? '持平' : `${delta > 0 ? '+' : ''}${delta} 点`}
            </span>
          </div>
          <ul className="mt-4 space-y-1">
            {last.map((r, i) => {
              const q = step.questions.find((x) => x.id === r.qid) ?? QUESTION_MAP.get(r.qid);
              return (
                <li key={`${r.qid}-${i}`} className="flex items-start gap-2 border-b border-line py-1.5 last:border-0">
                  <span
                    className={clsx(
                      'mt-[2px] flex h-4 w-4 shrink-0 items-center justify-center rounded-full',
                      r.correct ? 'bg-moss-soft text-moss' : r.skipped ? 'bg-[var(--track)] text-faint' : 'bg-seal-soft text-seal',
                    )}
                  >
                    <Icon name={r.correct ? 'check' : r.skipped ? 'close' : 'close'} size={10} />
                  </span>
                  <span className="min-w-0 flex-1 text-[12px] leading-[1.7] text-ink-2">
                    <MathText text={q?.stem ?? r.qid} />
                  </span>
                  <span className="shrink-0 text-[10.5px] text-faint">难度 {q?.level ?? '—'}</span>
                </li>
              );
            })}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-line pt-4">
            <button className="btn btn-primary" onClick={next}>
              {isLast ? '收工，看今天的结果' : `下一步：${STEP_LABEL[steps[cursor + 1].key]} · ${steps[cursor + 1].title}`}
              <Icon name="right" size={13} />
            </button>
            <Link to={`/node/${step.node}`} className="btn btn-ghost">
              回到这个节点细看
            </Link>
          </div>
        </section>
      </div>
    );
  }

  /* ---------------- 收尾 ---------------- */
  if (stage === 'summary') {
  const answered = allResults.length;
  const correct = allResults.filter((r) => r.correct).length;
  const nodes = [...new Set(allResults.map((r) => r.node))];
  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <section className="card p-6">
        <SectionHead label="今天这一串 · 收工" title={answered ? `${answered} 题，对 ${correct}` : '这一串走完了'} />
        <div className="mt-4 grid grid-cols-3 gap-3">
          {[
            { k: '正确率', v: answered ? `${Math.round((correct / answered) * 100)}%` : '—' },
            { k: '涉及节点', v: `${nodes.length} 个` },
            { k: '今日累计', v: `${attempts.length ? attempts.filter((a) => a.ts >= new Date().setHours(0, 0, 0, 0)).length : 0} 题` },
          ].map((x) => (
            <div key={x.k} className="rounded-lg border border-line bg-paper-2/40 px-3 py-2.5">
              <div className="label">{x.k}</div>
              <div className="mt-1 font-serif text-[20px] leading-none text-ink">{x.v}</div>
            </div>
          ))}
        </div>
        <ul className="mt-4 space-y-1.5">
          {nodes.map((id) => {
            const m = mastery.get(id);
            const prev = before.current.get(id);
            const d = prev === undefined ? 0 : Math.round(((m?.value ?? 0.5) - prev) * 100);
            return (
              <li key={id} className="flex items-center gap-2 border-b border-line py-1.5 last:border-0">
                <span className="min-w-0 flex-1 truncate text-[13px] text-ink">{NODE_MAP.get(id)?.title ?? id}</span>
                <StatusPill status={m?.status ?? 'unknown'} />
                <span
                  className={clsx(
                    'w-12 shrink-0 text-right text-[11px] tabular-nums',
                    d > 0 ? 'text-moss' : d < 0 ? 'text-seal' : 'text-faint',
                  )}
                >
                  {d === 0 ? '持平' : `${d > 0 ? '+' : ''}${d} 点`}
                </span>
                <span className="w-16 shrink-0 text-right text-[11px] text-faint">
                  {reviews[id] ? fmtDue(reviews[id].due) : '—'}
                </span>
              </li>
            );
          })}
        </ul>
        <p className="mt-4 rounded-lg border border-line bg-paper-2/40 px-3 py-2.5 text-[12px] leading-relaxed text-muted">
          明天再打开首页，系统会把到期的那几个重新排进来。不用记「该复习什么」——这是它的事。
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            className="btn btn-primary"
            onClick={() => {
              setFrozen(null);
              setStage('intro');
              setCursor(0);
              setAllResults([]);
            }}
          >
            <Icon name="repeat" size={14} />
            再来一串
          </button>
          <Link to="/" className="btn btn-ghost">
            回总览
          </Link>
          <Link to="/stats" className="btn btn-ghost">
            看统计
          </Link>
        </div>
      </section>
    </div>
  );
  }

  return null;
}

function StepDots({ steps, cursor, done = false }: { steps: Step[]; cursor: number; done?: boolean }) {
  return (
    <div className="mb-3 flex items-center gap-1.5">
      {steps.map((s, i) => (
        <span
          key={`${s.node}-${i}`}
          className={clsx(
            'h-[3px] flex-1 rounded-full',
            i < cursor || (i === cursor && done)
              ? 'bg-accent'
              : i === cursor
                ? 'bg-accent/40'
                : 'bg-[var(--track)]',
          )}
        />
      ))}
    </div>
  );
}

export default SessionPage;
