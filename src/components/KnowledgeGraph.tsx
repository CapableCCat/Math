import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import clsx from 'clsx';
import { NODES, NODE_MAP, STAGE_META, BRANCH_META } from '../data';
import { ancestorsOf, descendantsOf } from '../data';
import type { NodeMastery } from '../engine/mastery';
import { STATUS_COLOR } from './ui';
import { Icon } from './Icons';

const W = 166;
const H = 44;
const GAP_X = 16;
const GAP_Y = 52;

interface Pos {
  x: number;
  y: number;
}

interface Layout {
  pos: Map<string, Pos>;
  width: number;
  height: number;
  maxDepth: number;
  edges: { from: string; to: string }[];
}

function buildLayout(): Layout {
  const rows = new Map<number, string[]>();
  let maxDepth = 0;
  for (const n of NODES) {
    if (!rows.has(n.depth)) rows.set(n.depth, []);
    rows.get(n.depth)!.push(n.id);
    maxDepth = Math.max(maxDepth, n.depth);
  }

  let maxCount = 1;
  for (const list of rows.values()) maxCount = Math.max(maxCount, list.length);
  const width = maxCount * (W + GAP_X) - GAP_X;
  const height = (maxDepth + 1) * (H + GAP_Y) - GAP_Y;

  const pos = new Map<string, Pos>();
  const depths = [...rows.keys()].sort((a, b) => a - b);

  for (const d of depths) {
    const ids = rows.get(d)!;
    // 重心排序：按前置节点的平均横坐标排列，减少交叉
    const ordered = ids
      .map((id) => {
        const pre = NODE_MAP.get(id)?.prereqs ?? [];
        const xs = pre.map((p) => pos.get(p)?.x).filter((x): x is number => x != null);
        const bar = xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : Number.MAX_SAFE_INTEGER;
        return { id, bar };
      })
      .sort((a, b) => {
        if (a.bar !== b.bar) return a.bar - b.bar;
        const na = NODE_MAP.get(a.id)!;
        const nb = NODE_MAP.get(b.id)!;
        return (
          STAGE_META[na.stage].order - STAGE_META[nb.stage].order ||
          na.branch.localeCompare(nb.branch) ||
          na.title.localeCompare(nb.title, 'zh-CN')
        );
      });

    const rowW = ordered.length * (W + GAP_X) - GAP_X;
    const startX = (width - rowW) / 2;
    ordered.forEach((item, i) => {
      pos.set(item.id, { x: startX + i * (W + GAP_X), y: d * (H + GAP_Y) });
    });
  }

  const edges: { from: string; to: string }[] = [];
  for (const n of NODES) {
    for (const p of n.prereqs) if (pos.has(p)) edges.push({ from: p, to: n.id });
  }

  return { pos, width, height, maxDepth, edges };
}

const LAYOUT = buildLayout();

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function truncate(s: string, n = 13): string {
  return s.length > n ? `${s.slice(0, n)}…` : s;
}

/* 颜色全部走 CSS 变量（暗色主题另有一套）；SVG 里用 style 传，不能用 fill="var(--x)" */
function nodeFill(status: NodeMastery['status'], dim: boolean) {
  if (dim) return 'var(--paper-2)';
  switch (status) {
    case 'solid':
      return 'var(--st-solid-bg)';
    case 'learning':
      return 'var(--st-learning-bg)';
    case 'weak':
      return 'var(--st-weak-bg)';
    default:
      return 'var(--card)';
  }
}

function nodeStroke(status: NodeMastery['status'], active: boolean) {
  if (active) return 'var(--accent)';
  if (status === 'solid') return 'color-mix(in srgb, var(--st-solid) 40%, transparent)';
  if (status === 'weak') return 'color-mix(in srgb, var(--st-weak) 40%, transparent)';
  return 'var(--line-2)';
}

export interface GraphProps {
  mastery: Map<string, NodeMastery>;
  selected?: string | null;
  onSelect?: (id: string) => void;
  /** 高亮的节点（搜索结果 / 目标闭包） */
  highlight?: Set<string> | null;
  /** 只看某个板块 */
  branchFilter?: string | null;
  stageFilter?: string | null;
  className?: string;
  /** 是否展示缩放控制条 */
  controls?: boolean;
  height?: number | string;
}

export function KnowledgeGraph({
  mastery,
  selected,
  onSelect,
  highlight,
  branchFilter,
  stageFilter,
  className,
  controls = true,
  height = 520,
}: GraphProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ k: 0.7, x: 0, y: 0 });
  const viewRef = useRef(view);
  viewRef.current = view;

  const drag = useRef<{ x: number; y: number; vx: number; vy: number; moved: boolean } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; k: number; cx: number; cy: number } | null>(null);
  const movedRef = useRef(false);
  const [ready, setReady] = useState(false);

  /** minK：缩到太小时文字已经读不出来，宁可只显示一部分再让用户拖 */
  const fit = useCallback((minK = 0) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const pad = 28;
    const full = Math.min((rect.width - pad * 2) / LAYOUT.width, (rect.height - pad * 2) / LAYOUT.height);
    const k = clamp(Math.max(full, minK), 0.16, 1.05);
    setView({
      k,
      x: (rect.width - LAYOUT.width * k) / 2,
      y: (rect.height - LAYOUT.height * k) / 2,
    });
  }, []);

  useLayoutEffect(() => {
    // 首次进入给一个「能看清」的比例：整图太大时不强行塞进一屏
    fit();
    setReady(true);
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    let raf = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => fit());
    });
    ro.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [fit]);

  const zoomAt = useCallback((clientX: number, clientY: number, factor: number) => {
    const el = wrapRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const lx = clientX - rect.left;
    const ly = clientY - rect.top;
    const v = viewRef.current;
    const k2 = clamp(v.k * factor, 0.12, 2.6);
    setView({
      k: k2,
      x: lx - ((lx - v.x) * k2) / v.k,
      y: ly - ((ly - v.y) * k2) / v.k,
    });
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0016));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    movedRef.current = false;

    if (pointers.current.size === 1) {
      drag.current = { x: e.clientX, y: e.clientY, vx: viewRef.current.x, vy: viewRef.current.y, moved: false };
    } else if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      const rect = wrapRef.current?.getBoundingClientRect();
      pinch.current = {
        dist: Math.hypot(a.x - b.x, a.y - b.y),
        k: viewRef.current.k,
        cx: (a.x + b.x) / 2 - (rect?.left ?? 0),
        cy: (a.y + b.y) / 2 - (rect?.top ?? 0),
      };
      drag.current = null;
    }

    const move = (ev: PointerEvent) => {
      if (!pointers.current.has(ev.pointerId)) return;
      pointers.current.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });

      if (pointers.current.size >= 2 && pinch.current) {
        const [a, b] = [...pointers.current.values()];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch.current.dist > 0) {
          const k2 = clamp(pinch.current.k * (dist / pinch.current.dist), 0.12, 2.6);
          const v = viewRef.current;
          setView({
            k: k2,
            x: pinch.current.cx - ((pinch.current.cx - v.x) * k2) / v.k,
            y: pinch.current.cy - ((pinch.current.cy - v.y) * k2) / v.k,
          });
        }
        movedRef.current = true;
        return;
      }

      if (!drag.current) return;
      const dx = ev.clientX - drag.current.x;
      const dy = ev.clientY - drag.current.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) {
        drag.current.moved = true;
        movedRef.current = true;
      }
      setView((v) => ({ ...v, x: drag.current!.vx + dx, y: drag.current!.vy + dy }));
    };

    const up = (ev: PointerEvent) => {
      pointers.current.delete(ev.pointerId);
      if (pointers.current.size < 2) pinch.current = null;
      if (pointers.current.size === 0) {
        drag.current = null;
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', up);
      }
    };

    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };

  const related = useMemo(() => {
    if (!selected) return null;
    return new Set([selected, ...ancestorsOf(selected), ...descendantsOf(selected)]);
  }, [selected]);

  const dimmed = (id: string): boolean => {
    const node = NODE_MAP.get(id);
    if (!node) return false;
    if (branchFilter && node.branch !== branchFilter) return true;
    if (stageFilter && node.stage !== stageFilter) return true;
    if (related && !related.has(id)) return true;
    return false;
  };

  const isHighlighted = (id: string) => highlight?.has(id) ?? false;

  // 缩得太小时标签读不出来，改成「点阵」视图：只看颜色与形状，点一下放大到能读
  const lod = view.k < 0.62;

  const focusOn = useCallback(
    (id: string) => {
      const el = wrapRef.current;
      const p = LAYOUT.pos.get(id);
      if (!el || !p) return;
      const rect = el.getBoundingClientRect();
      const k = Math.max(0.95, Math.min(1.15, viewRef.current.k));
      setView({
        k,
        x: rect.width / 2 - (p.x + W / 2) * k,
        y: rect.height / 2 - (p.y + H / 2) * k,
      });
    },
    [],
  );

  return (
    <div
      ref={wrapRef}
      className={clsx('relative overflow-hidden rounded-[3px] border border-line bg-card', className)}
      style={{ height }}
    >
      <svg
        width="100%"
        height="100%"
        onPointerDown={onPointerDown}
        style={{ touchAction: 'none', cursor: 'grab' }}
        className={ready ? 'fade' : 'opacity-0'}
      >
        <defs>
          <pattern id="grid" width="22" height="22" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" style={{ fill: 'var(--graph-dot)' }} />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />

        <g transform={`translate(${view.x},${view.y}) scale(${view.k})`}>
          {LAYOUT.edges.map(({ from, to }) => {
            const a = LAYOUT.pos.get(from);
            const b = LAYOUT.pos.get(to);
            if (!a || !b) return null;
            const x1 = a.x + W / 2;
            const y1 = a.y + H;
            const x2 = b.x + W / 2;
            const y2 = b.y;
            const dy = Math.max(24, (y2 - y1) * 0.48);
            const onPath = selected != null && (related?.has(from) ?? false) && (related?.has(to) ?? false);
            const faded = dimmed(from) || dimmed(to);
            const fromWeak = mastery.get(from)?.status === 'weak';
            return (
              <path
                key={`${from}-${to}`}
                d={`M${x1},${y1} C${x1},${y1 + dy} ${x2},${y2 - dy} ${x2},${y2}`}
                fill="none"
                style={{
                  stroke: onPath
                    ? 'var(--graph-edge-on)'
                    : fromWeak
                      ? 'var(--graph-edge-weak)'
                      : 'var(--graph-edge)',
                }}
                strokeWidth={onPath ? 1.6 : lod ? 0.7 : 1}
                strokeDasharray={mastery.get(from)?.status === 'unknown' ? '3 3' : undefined}
                opacity={faded ? 0.1 : onPath ? 0.9 : lod ? 0.26 : 0.7}
              />
            );
          })}

          {NODES.map((node) => {
            const p = LAYOUT.pos.get(node.id);
            if (!p) return null;
            const m = mastery.get(node.id);
            const status = m?.status ?? 'unknown';
            const dim = dimmed(node.id);
            const isSel = selected === node.id;
            const hl = isHighlighted(node.id);
            const branch = BRANCH_META[node.branch];
            return (
              <g
                key={node.id}
                transform={`translate(${p.x},${p.y})`}
                opacity={dim ? 0.22 : 1}
                style={{ cursor: 'pointer', transition: 'opacity 0.2s' }}
                onClick={() => {
                  if (movedRef.current) return;
                  onSelect?.(node.id);
                  if (lod) focusOn(node.id);
                }}
              >
                {lod ? (
                  <>
                    <rect x={W / 2 - 27} y={H / 2 - 13} width={54} height={26} rx={3}
                      style={{ fill: status === 'unknown' ? 'var(--graph-dot)' : STATUS_COLOR[status] }}
                      fillOpacity={status === 'unknown' ? 0.55 : 0.75}
                      stroke={isSel || hl ? 'var(--accent)' : 'none'}
                      strokeWidth={isSel ? 2.4 : 0}
                    />
                    <rect x={W / 2 - 27} y={H / 2 - 13} width={4.5} height={26} rx={1.5}
                      fill={`hsl(${branch.hue} 34% 50%)`} opacity={status === 'unknown' ? 0.4 : 0.85} />
                    <circle cx={W / 2 + 18} cy={H / 2} r={3.2} style={{ fill: STATUS_COLOR[status] }} opacity={m?.evidence ? 1 : 0.4} />
                    <title>{`${node.title} · ${STAGE_META[node.stage].short} · ${branch.label}`}</title>
                  </>
                ) : (
                  <>
                    <rect
                      width={W}
                      height={H}
                      rx={3}
                      style={{ fill: nodeFill(status, false), stroke: nodeStroke(status, isSel || hl) }}
                      strokeWidth={isSel ? 1.8 : hl ? 1.4 : 1}
                    />
                    <rect width={3} height={H} rx={1.5} fill={`hsl(${branch.hue} 32% 52%)`} opacity={status === 'unknown' ? 0.35 : 0.75} />
                    <text x={11} y={19} fontSize={11} style={{ fill: 'var(--graph-ink)', fontWeight: 500 }}>
                      {truncate(node.title)}
                      <title>{`${node.title} · ${STAGE_META[node.stage].short} · ${branch.label}`}</title>
                    </text>
                    <text x={11} y={33} fontSize={8.5} style={{ fill: 'var(--faint)' }} letterSpacing="0.06em">
                      {STAGE_META[node.stage].short} · {branch.label}
                    </text>
                    <circle cx={W - 10} cy={10} r={3} style={{ fill: STATUS_COLOR[status] }} opacity={m?.evidence ? 1 : 0.45} />
                  </>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {controls ? (
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-[2px] border border-line bg-card/95 p-1">
          <button className="btn btn-ghost h-6 w-6 p-0" onClick={() => zoomAt(window.innerWidth / 2, window.innerHeight / 2, 1.2)} aria-label="放大">
            <Icon name="plus" size={13} />
          </button>
          <button
            className="btn btn-ghost h-6 w-6 p-0"
            onClick={() => {
              const el = wrapRef.current?.getBoundingClientRect();
              zoomAt((el?.left ?? 0) + (el?.width ?? 0) / 2, (el?.top ?? 0) + (el?.height ?? 0) / 2, 1 / 1.2);
            }}
            aria-label="缩小"
          >
            <span className="block h-[1.5px] w-3 bg-current" />
          </button>
          <button className="btn btn-ghost h-6 px-1.5 text-[11px]" onClick={() => fit()}>
            适应
          </button>
        </div>
      ) : null}

      {lod ? (
        <div className="pointer-events-none absolute bottom-2.5 left-2.5 rounded-[2px] bg-card/90 px-1.5 py-1 text-[10px] text-faint">
          缩小到这个比例只能看颜色 —— 点一下节点会放大到可读
        </div>
      ) : null}

      <div className="pointer-events-none absolute left-2.5 top-2.5 flex items-center gap-2 text-[10px] text-faint">
        {(['weak', 'learning', 'solid', 'unknown'] as const).map((s) => (
          <span key={s} className="flex items-center gap-1">
            <span className="h-[6px] w-[6px] rounded-full" style={{ background: STATUS_COLOR[s] }} />
            {{ weak: '薄弱', learning: '在学', solid: '稳固', unknown: '未测' }[s]}
          </span>
        ))}
      </div>
    </div>
  );
}
