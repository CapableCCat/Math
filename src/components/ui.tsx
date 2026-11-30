import { useEffect, type ReactNode } from 'react';
import clsx from 'clsx';
import { Icon } from './Icons';
import { STATUS_LABEL, type NodeStatus } from '../engine/mastery';

/* 颜色一律走 CSS 变量，暗色主题下由 index.css 换一套值。
   注意：SVG 的 fill/stroke 不能直接吃 var() 字符串，用到的地方要写成 style={{ fill: ... }}。 */
export const STATUS_COLOR: Record<NodeStatus, string> = {
  unknown: 'var(--st-unknown)',
  weak: 'var(--st-weak)',
  learning: 'var(--st-learning)',
  solid: 'var(--st-solid)',
};

export const STATUS_BG: Record<NodeStatus, string> = {
  unknown: 'status-pill--unknown',
  weak: 'status-pill--weak',
  learning: 'status-pill--learning',
  solid: 'status-pill--solid',
};

export function StatusPill({ status, className }: { status: NodeStatus; className?: string }) {
  return (
    <span
      className={clsx(
        'inline-flex h-[22px] items-center gap-1 rounded-full border px-2 text-[11px] leading-none',
        STATUS_BG[status],
        className,
      )}
    >
      <span className="h-[5px] w-[5px] rounded-full" style={{ background: STATUS_COLOR[status] }} />
      {STATUS_LABEL[status]}
    </span>
  );
}

export function Ring({
  value,
  size = 56,
  stroke = 4,
  status = 'unknown',
  children,
}: {
  value: number;
  size?: number;
  stroke?: number;
  status?: NodeStatus;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, value));
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          style={{ stroke: 'var(--track)' }}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          style={{ stroke: STATUS_COLOR[status], transition: 'stroke-dasharray 0.5s cubic-bezier(0.22,1,0.36,1)' }}
          strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
        {children ?? (
          <>
            <span className="font-serif text-[15px] tabular-nums" style={{ color: STATUS_COLOR[status] }}>
              {Math.round(pct * 100)}
            </span>
            <span className="mt-[2px] text-[8px] tracking-wider text-faint">掌握</span>
          </>
        )}
      </div>
    </div>
  );
}

export function Bar({
  value,
  status = 'unknown',
  height = 6,
  className,
}: {
  value: number;
  status?: NodeStatus;
  height?: number;
  className?: string;
}) {
  return (
    <div className={clsx('w-full overflow-hidden rounded-full', className)} style={{ height, background: 'var(--track)' }}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.round(Math.max(0, Math.min(1, value)) * 100)}%`, background: STATUS_COLOR[status] }}
      />
    </div>
  );
}

export function Difficulty({ level, className }: { level: number; className?: string }) {
  return (
    <span className={clsx('inline-flex items-center gap-[3px]', className)} title={`难度 ${level}/5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <span
          key={i}
          className={clsx('h-[9px] w-[3px] rounded-full', i <= level ? 'diff-on' : 'diff-off')}
        />
      ))}
    </span>
  );
}

export function SectionHead({
  label,
  title,
  action,
  className,
}: {
  label?: string;
  title: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={clsx('mb-3 flex items-end justify-between gap-3', className)}>
      <div>
        {label ? <div className="label mb-1">{label}</div> : null}
        <h2 className="text-[17px] leading-tight text-ink">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Empty({ icon = 'layers', title, hint, action }: { icon?: 'layers' | 'tree' | 'alert' | 'book'; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[3px] border border-dashed border-line px-6 py-12 text-center">
      <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-paper-2 text-faint">
        <Icon name={icon} size={20} />
      </div>
      <div className="font-serif text-[15px] text-ink-2">{title}</div>
      {hint ? <p className="mt-1 max-w-[36ch] text-[12.5px] leading-relaxed text-muted">{hint}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  width = 520,
}: {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  children: ReactNode;
  width?: number;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <div className="absolute inset-0 bg-ink/30 backdrop-blur-[2px] fade" onClick={onClose} />
      <div
        className="relative z-10 max-h-[92vh] w-full overflow-y-auto rounded-t-lg border border-line bg-card shadow-[0_24px_60px_-24px_var(--overlay)] sm:rounded-[3px] rise"
        style={{ maxWidth: width }}
        role="dialog"
        aria-modal="true"
      >
        {title ? (
          <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
            <div className="font-serif text-[15px] text-ink">{title}</div>
            <button className="btn btn-ghost h-7 w-7 p-0" onClick={onClose} aria-label="关闭">
              <Icon name="close" size={15} />
            </button>
          </div>
        ) : null}
        <div className="px-5 py-4">{children}</div>
      </div>
    </div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={clsx('h-px w-full bg-line', className)} />;
}

export function KeyValue({ k, v, mono = false }: { k: string; v: ReactNode; mono?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-1.5">
      <span className="text-[12.5px] text-muted">{k}</span>
      <span className={clsx('text-[13px] text-ink', mono && 'font-mono tabular-nums')}>{v}</span>
    </div>
  );
}
