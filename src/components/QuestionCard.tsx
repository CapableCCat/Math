import { useEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import type { Question } from '../data/types';
import { MathText } from './MathText';
import { Icon } from './Icons';
import { useApp } from '../store';
import { judgeAnswer } from '../engine/judge';
import { getExplainProvider } from '../ai/provider';
import type { ExplainRequest } from '../ai/provider';

export { judgeAnswer } from '../engine/judge';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

interface QuestionCardProps {
  q: Question;
  onAnswer?: (correct: boolean, chosen: string) => void;
  index?: number;
  total?: number;
  /** 答完自动回调下一题 */
  onNext?: () => void;
  nextLabel?: string;
  showFlag?: boolean;
  className?: string;
}

export function QuestionCard({
  q,
  onAnswer,
  index,
  total,
  onNext,
  nextLabel = '下一题',
  showFlag = true,
  className,
}: QuestionCardProps) {
  const [selected, setSelected] = useState<string>('');
  const [multi, setMulti] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);
  const [flagged, setFlagged] = useState(false);
  const [aiText, setAiText] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStyle, setAiStyle] = useState<ExplainRequest['style']>('simpler');
  const reported = useRef(false);
  const flagQuestion = useApp((s) => s.flagQuestion);
  const hintsOn = useApp((s) => s.data.settings.hintFirst);
  const aiProvider = useApp((s) => s.data.settings.aiProvider);

  const correct = useMemo(() => (submitted ? judgeAnswer(q, q.type === 'multi' ? multi.join('') : selected) : false), [submitted, q, selected, multi]);

  useEffect(() => {
    setSelected('');
    setMulti([]);
    setSubmitted(false);
    setHintOpen(hintsOn);
    setFlagged(false);
    setAiText(null);
    setAiLoading(false);
    reported.current = false;
  }, [q.id, hintsOn]);

  const submit = (value?: string) => {
    const chosen = value ?? (q.type === 'multi' ? multi.join('') : selected);
    if (!chosen) return;
    setSubmitted(true);
    if (value) setSelected(value);
    if (!reported.current) {
      reported.current = true;
      onAnswer?.(judgeAnswer(q, chosen), chosen);
    }
  };

  const toggleMulti = (letter: string) => {
    if (submitted) return;
    setMulti((prev) => (prev.includes(letter) ? prev.filter((l) => l !== letter) : [...prev, letter]));
  };

  const answerText =
    q.type === 'multi'
      ? q.answer.split('').filter((c) => LETTERS.includes(c)).join('、')
      : q.type === 'judge'
        ? q.answer
        : q.answer;

  const typeLabel = { single: '单选', multi: '多选', judge: '判断', fill: '填空' }[q.type];

  return (
    <div className={clsx('card', className)}>
      <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-2.5">
        <div className="flex items-center gap-2 text-[11.5px] text-muted">
          <span className="rounded-[2px] bg-paper-2 px-1.5 py-0.5 text-[10.5px] tracking-wide text-ink-2">{typeLabel}</span>
          <span className="flex items-center gap-[3px]" title={`难度 ${q.level}/5`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className={`h-[8px] w-[3px] rounded-full ${i <= q.level ? 'diff-on' : 'diff-off'}`}
              />
            ))}
          </span>
          {total ? (
            <span className="tabular-nums text-faint">
              {String((index ?? 0) + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
            </span>
          ) : null}
        </div>
        {showFlag && q.hint ? (
          <button
            className="flex items-center gap-1 text-[11.5px] text-faint hover:text-accent"
            onClick={() => setHintOpen((v) => !v)}
          >
            <Icon name="bulb" size={13} />
            {hintOpen ? '收起提示' : '给点提示'}
          </button>
        ) : null}
      </div>

      <div className="px-4 py-4">
        <div className="text-[14.5px] leading-[1.75] text-ink">
          <MathText text={q.stem} paragraphs />
        </div>

        {hintOpen && q.hint ? (
          <div className="mt-3 rounded-[2px] border border-amber/30 bg-amber-soft/60 px-3 py-2 text-[12.5px] leading-relaxed text-ink-2">
            <span className="mr-1.5 text-[10px] tracking-[0.16em] text-amber">提示</span>
            <MathText text={q.hint} />
          </div>
        ) : null}

        {/* 选项 */}
        {q.type === 'single' || q.type === 'multi' ? (
          <div className="mt-3.5 flex flex-col gap-1.5">
            {(q.options ?? []).map((opt, i) => {
              const letter = LETTERS[i];
              const isPicked = q.type === 'single' ? selected === letter : multi.includes(letter);
              const isAnswer = submitted && judgeAnswer(q, letter);
              const isWrongPick = submitted && isPicked && !isAnswer;
              return (
                <button
                  key={letter}
                  onClick={() => {
                    if (submitted) return;
                    if (q.type === 'single') submit(letter);
                    else toggleMulti(letter);
                  }}
                  disabled={submitted}
                  className={clsx(
                    'group flex w-full items-start gap-2.5 rounded-[2px] border px-3 py-2 text-left text-[13.5px] leading-[1.7] transition-colors',
                    !submitted && 'border-line bg-card hover:border-line-2 hover:bg-paper-2/40',
                    submitted && isAnswer && 'border-moss/40 bg-moss-soft/70',
                    submitted && isWrongPick && 'border-seal/40 bg-seal-soft/70',
                    submitted && !isAnswer && !isPicked && 'border-line bg-card opacity-55',
                  )}
                >
                  <span
                    className={clsx(
                      'mt-[1px] flex h-[19px] w-[19px] shrink-0 items-center justify-center rounded-full border text-[11px] font-medium',
                      !submitted && (isPicked ? 'border-accent bg-accent text-paper' : 'border-line-2 text-muted'),
                      submitted && isAnswer && 'border-moss bg-moss text-paper',
                      submitted && isWrongPick && 'border-seal bg-seal text-paper',
                      submitted && !isAnswer && !isPicked && 'border-line-2 text-faint',
                    )}
                  >
                    {submitted && isAnswer ? <Icon name="check" size={11} strokeWidth={2.4} /> : submitted && isWrongPick ? <Icon name="close" size={11} strokeWidth={2.4} /> : letter}
                  </span>
                  <span className="pt-[1px] text-ink-2">
                    <MathText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>
        ) : null}

        {q.type === 'judge' ? (
          <div className="mt-3.5 flex gap-2">
            {['正确', '错误'].map((label) => {
              const picked = selected === label;
              const isAnswer = submitted && judgeAnswer(q, label);
              const isWrongPick = submitted && picked && !isAnswer;
              return (
                <button
                  key={label}
                  disabled={submitted}
                  onClick={() => submit(label)}
                  className={clsx(
                    'flex h-10 flex-1 items-center justify-center gap-1.5 rounded-[2px] border text-[13.5px] transition-colors',
                    !submitted && 'border-line bg-card text-ink-2 hover:border-line-2 hover:bg-paper-2/40',
                    submitted && isAnswer && 'border-moss/40 bg-moss-soft text-moss',
                    submitted && isWrongPick && 'border-seal/40 bg-seal-soft text-seal',
                    submitted && !isAnswer && !picked && 'border-line bg-card text-faint opacity-60',
                  )}
                >
                  <Icon name={label === '正确' ? 'check' : 'close'} size={14} />
                  {label}
                </button>
              );
            })}
          </div>
        ) : null}

        {q.type === 'fill' ? (
          <form
            className="mt-3.5 flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!submitted) submit();
            }}
          >
            <input
              className="field flex-1 font-mono text-[13.5px]"
              placeholder="写下答案，可用 $...$ 写公式"
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              disabled={submitted}
              autoComplete="off"
            />
            {submitted ? (
              <span
                className={clsx(
                  'flex h-9 items-center gap-1 rounded-[2px] border px-3 text-[12.5px]',
                  correct ? 'border-moss/40 bg-moss-soft text-moss' : 'border-seal/40 bg-seal-soft text-seal',
                )}
              >
                <Icon name={correct ? 'check' : 'close'} size={13} />
                {correct ? '正确' : '再想想'}
              </span>
            ) : (
              <button type="submit" className="btn btn-primary h-9" disabled={!selected.trim()}>
                提交
              </button>
            )}
          </form>
        ) : null}

        {q.type === 'multi' && !submitted ? (
          <button className="btn btn-primary mt-3 h-9 w-full" disabled={!multi.length} onClick={() => submit()}>
            确认选择（{multi.length} 项）
          </button>
        ) : null}

        {/* 解析 */}
        {submitted ? (
          <div className="mt-4 border-t border-line pt-3.5">
            <div className="mb-2 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={clsx(
                    'inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-[11px]',
                    correct ? 'border-moss/40 bg-moss-soft text-moss' : 'border-seal/40 bg-seal-soft text-seal',
                  )}
                >
                  <Icon name={correct ? 'check' : 'close'} size={11} strokeWidth={2.4} />
                  {correct ? '答对了' : '答错了'}
                </span>
                <span className="text-[11.5px] text-muted">
                  正确答案 <b className="font-medium text-ink-2">{answerText}</b>
                </span>
              </div>
              {showFlag ? (
                <button
                  className={clsx('flex items-center gap-1 text-[11px]', flagged ? 'text-seal' : 'text-faint hover:text-ink-2')}
                  onClick={() => {
                    setFlagged(true);
                    flagQuestion(q.id, 'unclear');
                  }}
                  title="这题有问题？（标记后在设置页可见）"
                >
                  <Icon name="flag" size={12} />
                  {flagged ? '已标记' : '题目有误'}
                </button>
              ) : null}
            </div>
            <div className="text-[13px] leading-[1.8] text-ink-2">
              <MathText text={q.explain} paragraphs />
            </div>
            {/* AI 讲解 */}
            {aiProvider !== 'off' ? (
              <div className="mt-3 border-t border-line pt-3">
                {!aiText ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] text-faint">AI 讲解：</span>
                    {(['simpler', 'why-wrong', 'analogy', 'prerequisite'] as const).map((style) => {
                      const LABEL: Record<ExplainRequest['style'] & string, string> = {
                        simpler: '再讲一遍',
                        'why-wrong': '我为什么错',
                        analogy: '换个比喻',
                        prerequisite: '从基础讲',
                      };
                      return (
                        <button
                          key={style}
                          onClick={async () => {
                            setAiStyle(style);
                            setAiLoading(true);
                            const opts: string[] = q.type === 'single' ? (q.options ?? []) : [];
                            const req: ExplainRequest = {
                              stem: q.stem,
                              options: opts.length ? opts : undefined,
                              answer: q.answer,
                              chosen: selected || multi.join('') || undefined,
                              explain: q.explain || undefined,
                              style,
                            };
                            const provider = getExplainProvider();
                            if (!provider) { setAiLoading(false); return; }
                            const res = await provider.explain(req);
                            setAiText(res?.text ?? '（AI 未返回内容，请检查设置里的 Key）');
                            setAiLoading(false);
                          }}
                          disabled={aiLoading}
                          className={clsx('chip h-6 px-2 text-[11px]', aiStyle === style && aiLoading ? 'text-accent' : 'text-muted')}
                        >
                          {aiLoading && aiStyle === style ? '请求中…' : LABEL[style]}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-[11px] text-faint">AI 讲解</span>
                      <button className="text-[10.5px] text-faint hover:text-muted" onClick={() => setAiText(null)}>换一种</button>
                    </div>
                    <div className="rounded-[3px] bg-paper-2/60 px-3 py-2.5 text-[12.5px] leading-[1.85] text-ink-2">
                      <MathText text={aiText} paragraphs />
                    </div>
                  </div>
                )}
              </div>
            ) : null}
            {onNext ? (
              <button className="btn btn-primary mt-3.5 h-9 w-full" onClick={onNext}>
                {nextLabel}
                <Icon name="right" size={14} />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
