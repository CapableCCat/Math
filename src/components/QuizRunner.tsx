import { useCallback, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import type { Question } from '../data/types';
import type { DiagnosticPlan } from '../engine/diagnostic';
import { prerequisiteFollowUp } from '../engine/diagnostic';
import { useApp } from '../store';
import type { AttemptMode } from '../engine/types';
import { QuestionCard } from './QuestionCard';
import { Icon } from './Icons';

export interface QuizResult {
  qid: string;
  node: string;
  correct: boolean;
  skipped: boolean;
}

interface QuizRunnerProps {
  plan: DiagnosticPlan;
  mode: AttemptMode;
  onFinish: (results: QuizResult[]) => void;
  onQuit?: () => void;
  /** 答错时自动追问一道前置题 */
  adaptive?: boolean;
}

export function QuizRunner({ plan, mode, onFinish, onQuit, adaptive = false }: QuizRunnerProps) {
  const [queue, setQueue] = useState<Question[]>(plan.questions);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<QuizResult[]>([]);
  const recordAttempt = useApp((s) => s.recordAttempt);
  const started = useRef(Date.now());
  const used = useRef(new Set(plan.questions.map((q) => q.id)));
  const lastResult = useRef<QuizResult | null>(null);

  const current = queue[index];
  const total = queue.length;
  const answered = results.length;
  const correctCount = useMemo(() => results.filter((r) => r.correct).length, [results]);

  const handleAnswer = useCallback(
    (correct: boolean, chosen: string) => {
      if (!current) return;
      const skipped = chosen === '';
      recordAttempt({
        qid: current.id,
        node: current.node,
        correct,
        chosen: skipped ? '(跳过)' : chosen,
        mode,
        elapsed: Math.round((Date.now() - started.current) / 1000),
      });
      const r: QuizResult = { qid: current.id, node: current.node, correct, skipped };
      lastResult.current = r;
      setResults((prev) => [...prev, r]);

      if (!correct && adaptive) {
        const extra = prerequisiteFollowUp(current.node, used.current);
        if (extra && !used.current.has(extra.id)) {
          used.current.add(extra.id);
          setQueue((prev) => {
            if (prev.some((q) => q.id === extra.id)) return prev;
            const next = prev.slice();
            next.splice(index + 1, 0, extra);
            return next;
          });
        }
      }
    },
    [current, recordAttempt, mode, adaptive, index, used],
  );

  const next = () => {
    if (index + 1 >= queue.length) {
      onFinish(results);
      return;
    }
    setIndex((i) => i + 1);
  };

  const skip = () => {
    if (!current) return;
    handleAnswer(false, '');
  };

  if (!current) {
    return (
      <div className="card px-5 py-10 text-center">
        <p className="text-[13px] text-muted">这套题还没有内容。</p>
        <button className="btn mt-4" onClick={onQuit}>
          返回
        </button>
      </div>
    );
  }

  const progress = total ? ((index + (lastResult.current && lastResult.current.qid === current.id ? 1 : 0)) / total) * 100 : 0;

  return (
    <div className="mx-auto max-w-[640px]">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-serif text-[15px] text-ink">{plan.title}</div>
          <div className="truncate text-[11.5px] text-faint">{plan.subtitle}</div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[11.5px] tabular-nums text-muted">
            {answered}/{total} · 对 {correctCount}
          </span>
          {onQuit ? (
            <button className="btn btn-ghost h-7 px-2 text-[12px] text-faint" onClick={onQuit}>
              退出
            </button>
          ) : null}
        </div>
      </div>

      <div className="mb-4 h-[3px] w-full overflow-hidden rounded-full bg-[var(--track)]">
        <div
          className="h-full rounded-full bg-accent transition-all duration-300"
          style={{ width: `${Math.max(2, Math.min(100, progress))}%` }}
        />
      </div>

      <QuestionCard
        key={current.id}
        q={current}
        index={index}
        total={total}
        onAnswer={handleAnswer}
        onNext={next}
        nextLabel={index + 1 >= queue.length ? '完成，看结果' : '下一题'}
      />

      <div className="mt-3 flex items-center justify-between">
        <button className="btn btn-ghost h-8 px-2 text-[12px] text-faint hover:text-seal" onClick={skip}>
          不会，先跳过
        </button>
        <div className="flex items-center gap-1 text-[11px] text-faint">
          <Icon name={adaptive ? 'target' : 'book'} size={12} />
          {adaptive ? '答错会顺手追一道前置题' : mode === 'review' ? '复习模式' : '练习模式'}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-center gap-1">
        {queue.map((q, i) => {
          const r = results.find((x) => x.qid === q.id);
          return (
            <span
              key={`${q.id}-${i}`}
              className={clsx(
                'h-1 w-3.5 rounded-full transition-colors',
                i === index && !r ? 'bg-accent' : r ? (r.correct ? 'bg-moss/70' : 'bg-seal/60') : 'bg-[var(--track-3)]',
              )}
            />
          );
        })}
      </div>
    </div>
  );
}
