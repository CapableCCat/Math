import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import clsx from 'clsx';
import { BRANCH_META, NODE_MAP, QUESTIONS_BY_NODE, STAGE_META } from '../data';
import type { Question } from '../data/types';
import type { DiagnosticPlan } from '../engine/diagnostic';
import type { SelfLevel } from '../engine/types';
import { useApp } from '../store';
import { useMastery } from '../store/hooks';
import { fmtDue, scheduleReview } from '../engine/srs';
import { fmtRelative } from '../engine/time';
import { MathText } from '../components/MathText';
import { Icon } from '../components/Icons';
import { Bar, Difficulty, Divider, StatusPill } from '../components/ui';
import { QuizRunner, type QuizResult } from '../components/QuizRunner';

type Step = 'read' | 'quiz' | 'reflect';

const SELF_LABEL: Record<SelfLevel, string> = { 1: '没底', 2: '会一点', 3: '有把握' };

/** 三步各取一道：最容易的、中间的、最难的，刚好探出「懂到哪一层」 */
function pickProbe(questions: Question[], n = 3): Question[] {
  if (questions.length <= n) return questions;
  const sorted = [...questions].sort((a, b) => a.level - b.level);
  const picks = [sorted[0], sorted[Math.floor(sorted.length / 2)], sorted[sorted.length - 1]];
  const seen = new Set<string>();
  const out: Question[] = [];
  for (const q of picks) {
    if (q && !seen.has(q.id)) {
      seen.add(q.id);
      out.push(q);
    }
  }
  for (const q of sorted) {
    if (out.length >= n) break;
    if (!seen.has(q.id)) {
      seen.add(q.id);
      out.push(q);
    }
  }
  return out.sort((a, b) => a.level - b.level);
}

function Block({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <div className="label mb-1.5">{label}</div>
      {children}
    </section>
  );
}

function Collapse({
  label,
  open,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-4 border-t border-line pt-3">
      <button
        onClick={onToggle}
        className="flex w-full items-center gap-1.5 text-left text-[12px] text-muted hover:text-ink"
      >
        <Icon name={open ? 'chevron' : 'right'} size={12} className="text-faint" />
        <span className="label">{label}</span>
        <span className="text-[10.5px] text-faint">{open ? '收起' : '想看再展开'}</span>
      </button>
      {open ? <div className="mt-2 rise">{children}</div> : null}
    </section>
  );
}

/** 读 → 测 → 记：一屏只做一件事 */
function StepBar({
  step,
  quizReady,
  reflectReady,
  onJump,
}: {
  step: Step;
  quizReady: boolean;
  reflectReady: boolean;
  onJump: (s: Step) => void;
}) {
  const items: { k: Step; n: string; label: string; hint: string; enabled: boolean }[] = [
    { k: 'read', n: '1', label: '读', hint: '先把这块讲明白', enabled: true },
    { k: 'quiz', n: '2', label: '测', hint: '三道题，看你懂到哪', enabled: quizReady },
    { k: 'reflect', n: '3', label: '记', hint: '自评 + 一句话笔记', enabled: reflectReady },
  ];
  const order: Step[] = ['read', 'quiz', 'reflect'];
  const cur = order.indexOf(step);

  return (
    <div className="mb-4 grid grid-cols-3 gap-2">
      {items.map((it, i) => {
        const active = it.k === step;
        const done = i < cur;
        return (
          <button
            key={it.k}
            disabled={!it.enabled && !active}
            onClick={() => onJump(it.k)}
            className={clsx(
              'flex items-center gap-2 rounded-[2px] border px-2.5 py-2 text-left transition-colors',
              active
                ? 'border-accent bg-accent-soft'
                : done
                  ? 'border-moss-line bg-moss-soft/60'
                  : it.enabled
                    ? 'border-line bg-card hover:border-line-2'
                    : 'border-line bg-card/50',
            )}
          >
            <span
              className={clsx(
                'flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] tabular-nums',
                active ? 'bg-accent text-paper' : done ? 'bg-moss text-paper' : 'bg-paper-2 text-faint',
              )}
            >
              {done ? '✓' : it.n}
            </span>
            <span className="min-w-0 leading-tight">
              <span className={clsx('block text-[12.5px]', active ? 'text-accent' : 'text-ink')}>
                {it.label}
              </span>
              <span className="hidden truncate text-[10px] text-faint sm:block">{it.hint}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function NodePage() {
  const { id = '' } = useParams();
  const node = NODE_MAP.get(id);
  const mastery = useMastery();
  const navigate = useNavigate();
  const saveNote = useApp((s) => s.saveNote);
  const setSelfAssess = useApp((s) => s.setSelfAssess);
  const clearSelfAssess = useApp((s) => s.clearSelfAssess);
  const setReview = useApp((s) => s.setReview);
  const notes = useApp((s) => s.data.notes);
  const attempts = useApp((s) => s.data.attempts);
  const selfAssess = useApp((s) => s.data.selfAssess);

  const [step, setStep] = useState<Step>('read');
  const [draft, setDraft] = useState('');
  const [saved, setSaved] = useState(false);
  const [plan, setPlan] = useState<DiagnosticPlan | null>(null);
  const [result, setResult] = useState<QuizResult[] | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const beforeRef = useRef(0);

  // 只在换节点时重置：保存笔记不应该把整页打回第一步
  useEffect(() => {
    setDraft(notes[id]?.text ?? '');
    setStep('read');
    setPlan(null);
    setResult(null);
    setSaved(false);
    setShowAdvanced(false);
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const m = mastery.get(id);
  const questions = useMemo(() => QUESTIONS_BY_NODE.get(id) ?? [], [id]);
  const nodeAttempts = useMemo(
    () => attempts.filter((a) => a.node === id).slice(-6).reverse(),
    [attempts, id],
  );
  const selfLevel = useMemo<SelfLevel | null>(() => {
    const list = selfAssess[id] ?? [];
    return list.length ? list[list.length - 1].level : null;
  }, [selfAssess, id]);

  if (!node) {
    return (
      <div className="card p-8 text-center">
        <p className="text-[13px] text-muted">没有这个知识点：{id}</p>
        <Link to="/tree" className="btn mt-4">
          回到知识树
        </Link>
      </div>
    );
  }

  const c = node.content;
  const prereqs = node.prereqs.map((p) => NODE_MAP.get(p)).filter(Boolean);
  const children = node.children.map((p) => NODE_MAP.get(p)).filter(Boolean);

  const startQuiz = (mode: 'probe' | 'all') => {
    beforeRef.current = m?.value ?? 0.5;
    setResult(null);
    const qs = mode === 'probe' ? pickProbe(questions) : questions;
    setPlan({
      mode: 'node',
      title: mode === 'probe' ? `测一测 · ${node.title}` : `练习 · ${node.title}`,
      subtitle:
        mode === 'probe'
          ? '三道题，从浅到深，看看是「真懂」还是「眼熟」。'
          : `共 ${questions.length} 题，按难度从浅到深。`,
      questions: qs,
      nodeIds: [id],
    });
    setStep('quiz');
  };

  const finish = (results: QuizResult[]) => {
    setResult(results);
    setPlan(null);
    setStep('reflect');
    const answered = results.filter((r) => !r.skipped);
    const now = Date.now();
    const current = mastery.get(id);
    const nextMastery = current?.value ?? 0.5;
    setReview(id, scheduleReview(undefined, nextMastery, id, now));
    if (answered.length && answered.every((r) => r.correct)) {
      setSelfAssess(id, 3);
    }
    window.scrollTo({ top: 0 });
  };

  /* ────────────── 第 2 步：答题（占满整页） ────────────── */
  if (step === 'quiz' && plan) {
    return (
      <div className="py-2">
        <StepBar step="quiz" quizReady={false} reflectReady={!!result} onJump={(s) => s !== 'quiz' && setStep(s)} />
        <QuizRunner
          plan={plan}
          mode="practice"
          onFinish={finish}
          onQuit={() => {
            setPlan(null);
            setStep('read');
          }}
          adaptive
        />
      </div>
    );
  }

  /* ────────────── 第 3 步：结果 + 自评 + 笔记 ────────────── */
  if (step === 'reflect' && result) {
    const correct = result.filter((r) => r.correct).length;
    const rate = result.length ? correct / result.length : 0;
    const before = beforeRef.current;
    const after = mastery.get(id)?.value ?? 0;
    const delta = Math.round((after - before) * 100);
    return (
      <div className="mx-auto max-w-[620px] py-2">
        <StepBar
          step="reflect"
          quizReady={questions.length > 0}
          reflectReady
          onJump={(s) => (s === 'read' ? setStep('read') : s === 'quiz' ? startQuiz('probe') : undefined)}
        />

        <div className="card p-5">
          <div className="font-serif text-[20px] leading-tight text-ink">{node.title}</div>
          <p className="mt-1 text-[12.5px] text-muted">
            {result.length} 题，对 {correct} 题，正确率 {Math.round(rate * 100)}%
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-3 rounded-[2px] border border-line bg-card px-3 py-2.5">
            <StatusPill status={mastery.get(id)?.status ?? 'unknown'} />
            <div className="flex min-w-[120px] flex-1 items-center gap-2">
              <Bar value={after} status={mastery.get(id)?.status ?? 'unknown'} height={5} className="flex-1" />
              <span className="w-9 text-right text-[11px] tabular-nums text-faint">
                {Math.round(after * 100)}%
              </span>
            </div>
            <span
              className={clsx(
                'text-[11px] tabular-nums',
                delta > 0 ? 'text-moss' : delta < 0 ? 'text-seal' : 'text-faint',
              )}
            >
              {delta > 0 ? `+${delta}` : delta < 0 ? `${delta}` : '±0'} 点
            </span>
          </div>

          <p className="mt-3 text-[12px] leading-relaxed text-muted">
            {rate >= 0.8
              ? '这一块基本立住了。接下来靠复习把间隔拉开，别急着往下跳。'
              : rate >= 0.5
                ? '有印象但还不稳。往下走之前，先看一眼右栏列的前置有没有缺口。'
                : '这块还没立住。别硬往下学，先补前置——断层大多在下一层。'}
          </p>

          <Divider className="my-4" />

          {/* 自评：有选中态、有反馈、可撤销 */}
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[13px] text-ink">不看刚才的答案，你觉得这块现在在哪一档？</div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-faint">
                自评只修正掌握度，不改答题记录；之后做题会盖过它。
              </p>
            </div>
            <div className="flex gap-1.5">
              {([1, 2, 3] as SelfLevel[]).map((lv) => (
                <button
                  key={lv}
                  data-active={selfLevel === lv ? 'true' : 'false'}
                  onClick={() => {
                    if (selfLevel === lv) clearSelfAssess(id);
                    else setSelfAssess(id, lv);
                  }}
                  className={clsx('chip hover:border-accent hover:text-accent')}
                >
                  {SELF_LABEL[lv]}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-2 min-h-[18px] text-[11px]">
            {selfLevel ? (
              <span className="text-moss">
                已记为「{SELF_LABEL[selfLevel]}」 · 掌握度按 {Math.round((mastery.get(id)?.value ?? 0) * 100)}% 计 ·
                再点一次可撤销
              </span>
            ) : (
              <span className="text-faint">选一档，或者直接跳过——不选自评也不影响记录。</span>
            )}
          </div>

          {/* 笔记 */}
          <div className="mt-4 border-t border-line pt-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-[13px] text-ink">留下你自己的一句话</div>
              <span className="text-[10.5px] text-faint">
                {notes[id] ? `上次修改 ${fmtRelative(notes[id].updatedAt)}` : '只存在本机'}
              </span>
            </div>
            <textarea
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                setSaved(false);
              }}
              rows={3}
              placeholder="用你自己的话讲一遍这块；或者记下刚才卡住的那一步。"
              className="field w-full resize-y text-[12.5px] leading-relaxed"
            />
            <div className="mt-2 flex items-center justify-end gap-2">
              {saved ? <span className="text-[11px] text-moss">已保存</span> : null}
              <button
                className="btn btn-primary h-7 px-3 text-[12px]"
                onClick={() => {
                  saveNote(id, draft);
                  setSaved(true);
                }}
              >
                保存笔记
              </button>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
            <button className="btn" onClick={() => setStep('read')}>
              <Icon name="book" size={14} />
              回去再读一遍
            </button>
            <button className="btn" onClick={() => startQuiz('probe')}>
              <Icon name="repeat" size={14} />
              再测一轮
            </button>
            {children[0] ? (
              <Link className="btn btn-primary" to={`/node/${children[0]!.id}`}>
                继续：{children[0]!.title}
                <Icon name="right" size={13} />
              </Link>
            ) : (
              <Link className="btn btn-primary" to="/">
                回总览
                <Icon name="right" size={13} />
              </Link>
            )}
          </div>
        </div>

        {nodeAttempts.length ? (
          <div className="card mt-3 p-4">
            <div className="label mb-2">最近在这个节点上的作答</div>
            <div className="space-y-1">
              {nodeAttempts.map((a) => (
                <div key={a.id} className="flex items-center gap-2 text-[11.5px]">
                  <span className={clsx('h-[5px] w-[5px] rounded-full', a.correct ? 'bg-moss' : 'bg-seal')} />
                  <span className="text-muted">{a.correct ? '答对' : '答错'}</span>
                  <span className="text-faint">
                    ·{' '}
                    {a.mode === 'diagnose'
                      ? '诊断'
                      : a.mode === 'review'
                        ? '复习'
                        : a.mode === 'mistake'
                          ? '错题'
                          : '练习'}
                  </span>
                  <span className="ml-auto text-faint">{fmtRelative(a.ts)}</span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  /* ────────────── 第 1 步：读 ────────────── */
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
      <article className="min-w-0">
        <StepBar
          step="read"
          quizReady={questions.length > 0}
          reflectReady={!!result}
          onJump={(s) => {
            if (s === 'quiz') startQuiz('probe');
            else if (s === 'reflect') setStep('reflect');
          }}
        />

        <header className="card p-4 lift">
          <div className="flex flex-wrap items-center gap-2">
            <span className="label">{STAGE_META[node.stage].label}</span>
            <span className="text-[10px] text-line-2">/</span>
            <span className="label" style={{ color: `hsl(${BRANCH_META[node.branch].hue} 32% 40%)` }}>
              {BRANCH_META[node.branch].label}
            </span>
            <span className="text-[10px] text-line-2">/</span>
            <span className="text-[10.5px] text-faint">第 {node.depth + 1} 层</span>
            {node.exams?.length ? (
              <span className="chip">
                {node.exams[0]}
                {node.exams.length > 1 ? ` +${node.exams.length - 1}` : ''}
              </span>
            ) : null}
            <span className="ml-auto flex items-center gap-1.5 text-[10.5px] text-faint">
              难度
              <Difficulty level={node.difficulty} />
            </span>
          </div>

          <h2 className="mt-2 font-serif text-[24px] leading-tight tracking-tight text-ink">{node.title}</h2>
          {node.aliases?.length ? (
            <p className="mt-1 text-[11px] text-faint">也叫：{node.aliases.join('、')}</p>
          ) : null}

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-line pt-3">
            <StatusPill status={m?.status ?? 'unknown'} />
            <div className="flex min-w-[140px] flex-1 items-center gap-2">
              <Bar value={m?.value ?? 0} status={m?.status ?? 'unknown'} height={5} className="flex-1" />
              <span className="w-9 text-right text-[11px] tabular-nums text-faint">
                {m?.evidence ? `${Math.round((m?.value ?? 0) * 100)}%` : '—'}
              </span>
            </div>
            <span className="text-[11px] text-faint">
              {m?.evidence ? `做了 ${m.attempts} 题 · 对 ${m.correct}` : '还没测过'}
            </span>
            <span className="text-[11px] text-faint">下次复习：{fmtDue(m?.due ?? null)}</span>
          </div>
        </header>

        <div className="card mt-4 p-4 lift">
          <MathText text={c.summary} className="text-[13.5px] leading-[1.85] text-ink-2" paragraphs />

          {c.keyPoints.length ? (
            <Block label="要点">
              <ul className="space-y-1.5">
                {c.keyPoints.map((k, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-[7px] h-[3px] w-[3px] shrink-0 rounded-full bg-line-2" />
                    <MathText text={k} className="text-[13px] leading-[1.8] text-ink-2" />
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          {c.formulas?.length ? (
            <Block label="公式">
              <div className="flex flex-wrap gap-2">
                {c.formulas.map((f, i) => (
                  <div key={i} className="rounded-[2px] border border-line bg-paper-2/40 px-3 py-2">
                    <MathText text={f} className="text-[13px] text-ink" />
                  </div>
                ))}
              </div>
            </Block>
          ) : null}

          {c.examples?.length ? (
            <Block label="例题">
              <div className="space-y-2">
                {c.examples.map((e, i) => (
                  <div key={i} className="rounded-[2px] border border-line bg-card p-3">
                    <MathText text={e.q} className="text-[13px] leading-[1.8] text-ink" />
                    <div className="mt-2 border-t border-dashed border-line pt-2">
                      <MathText text={e.solution} className="text-[12.5px] leading-[1.8] text-muted" />
                    </div>
                  </div>
                ))}
              </div>
            </Block>
          ) : null}

          {c.pitfalls?.length ? (
            <Block label="容易踩的坑">
              <ul className="space-y-1.5">
                {c.pitfalls.map((k, i) => (
                  <li key={i} className="flex gap-2">
                    <Icon name="alert" size={13} className="mt-[3px] shrink-0 text-seal" />
                    <MathText text={k} className="text-[12.5px] leading-[1.8] text-ink-2" />
                  </li>
                ))}
              </ul>
            </Block>
          ) : null}

          <Collapse label="它和别处的关系" open={showAdvanced} onToggle={() => setShowAdvanced((v) => !v)}>
            {c.connection ? (
              <MathText text={c.connection} className="text-[12.5px] leading-[1.8] text-ink-2" />
            ) : null}
            {c.advanced ? (
              <div className="mt-2">
                <div className="label mb-1">再往深一点</div>
                <MathText text={c.advanced} className="text-[12px] leading-[1.8] text-muted" />
              </div>
            ) : null}
            {!c.connection && !c.advanced ? (
              <p className="text-[12px] text-faint">这一块暂时没有扩展说明。</p>
            ) : null}
          </Collapse>

          {node.missingContent ? (
            <p className="mt-4 rounded-[2px] bg-amber-soft/60 px-3 py-2 text-[11.5px] text-amber">
              这个节点的内容还没写完，先当作「知道有这回事」。
            </p>
          ) : null}
        </div>

        {/* 第一步的收尾：读完就去测，不要一页塞满所有功能 */}
        <div className="card mt-3 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="text-[13px] text-ink">读完了？测三道题就知道懂没懂。</div>
            <p className="mt-0.5 text-[11px] text-faint">
              这三道从浅到深，答错会自动追一道前置题。
            </p>
          </div>
          <div className="flex gap-2">
            <button
              className="btn btn-primary"
              onClick={() => startQuiz('probe')}
              disabled={!questions.length}
            >
              <Icon name="play" size={14} />
              {questions.length ? '测我 3 题' : '还没有题'}
            </button>
            {questions.length > 3 ? (
              <button className="btn" onClick={() => startQuiz('all')}>
                刷全部 {questions.length} 题
              </button>
            ) : null}
          </div>
        </div>
      </article>

      {/* 右栏 */}
      <aside className="space-y-3 lg:sticky lg:top-[72px] lg:h-fit">
        <div className="card p-3.5">
          <button
            className="btn btn-primary w-full justify-center text-[12.5px]"
            onClick={() => startQuiz('probe')}
            disabled={!questions.length}
          >
            <Icon name="play" size={14} />
            {questions.length ? '测我 3 题' : '这个节点还没有题'}
          </button>
          <Link to={`/diagnose?node=${id}`} className="btn mt-1.5 w-full justify-center text-[12.5px]">
            <Icon name="target" size={14} />
            连前置一起体检
          </Link>
        </div>

        {prereqs.length ? (
          <div className="card p-3.5">
            <div className="label mb-2">先会这个</div>
            <div className="space-y-1">
              {prereqs.map((p) => {
                const pm = mastery.get(p!.id);
                return (
                  <Link
                    key={p!.id}
                    to={`/node/${p!.id}`}
                    className="flex items-center gap-2 rounded-[2px] px-1 py-1 hover:bg-[var(--track-2)]"
                  >
                    <span className="truncate text-[12px] text-ink-2">{p!.title}</span>
                    <span className="ml-auto shrink-0">
                      <StatusPill status={pm?.status ?? 'unknown'} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}

        {children.length ? (
          <div className="card p-3.5">
            <div className="label mb-2">掌握了能接着学</div>
            <div className="flex flex-wrap gap-1">
              {children.slice(0, 10).map((ch) => (
                <Link
                  key={ch!.id}
                  to={`/node/${ch!.id}`}
                  className="chip hover:border-accent hover:text-accent"
                >
                  {ch!.title}
                </Link>
              ))}
              {children.length > 10 ? (
                <button className="chip text-faint" onClick={() => navigate('/tree')}>
                  +{children.length - 10}
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="card p-3.5">
          <div className="label mb-2">位置</div>
          <div className="space-y-1 text-[11.5px] text-muted">
            <div className="flex justify-between">
              <span>全图前置</span>
              <span className="tabular-nums text-ink-2">
                {node.prereqs.length ? `${node.depth} 层` : '根'}
              </span>
            </div>
            <div className="flex justify-between">
              <span>直接后续</span>
              <span className="tabular-nums text-ink-2">{node.children.length}</span>
            </div>
            <div className="flex justify-between">
              <span>题库</span>
              <span className="tabular-nums text-ink-2">{node.questionCount} 题</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
