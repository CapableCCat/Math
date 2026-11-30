import { useMemo, type ReactElement } from 'react';
import katex from 'katex';
import clsx from 'clsx';

const cache = new Map<string, string>();

export function renderMath(expr: string, display = false): string {
  const key = `${display ? 'D' : 'I'}:${expr}`;
  const hit = cache.get(key);
  if (hit) return hit;
  let html: string;
  try {
    html = katex.renderToString(expr, {
      throwOnError: false,
      displayMode: display,
      strict: false,
      trust: false,
      output: 'html',
    });
  } catch {
    html = `<code>${expr.replace(/[<>&]/g, '')}</code>`;
  }
  if (cache.size > 4000) cache.clear();
  cache.set(key, html);
  return html;
}

interface Part {
  math: boolean;
  display: boolean;
  text: string;
}

/** 把带 $...$ / $$...$$ 的文本切成普通文字与公式片段 */
export function splitMath(input: string): Part[] {
  const parts: Part[] = [];
  const re = /(\$\$[\s\S]+?\$\$|\$[^$\n]+?\$)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) {
    if (m.index > last) parts.push({ math: false, display: false, text: input.slice(last, m.index) });
    const token = m[0];
    const display = token.startsWith('$$');
    const body = display ? token.slice(2, -2) : token.slice(1, -1);
    parts.push({ math: true, display, text: body });
    last = m.index + token.length;
  }
  if (last < input.length) parts.push({ math: false, display: false, text: input.slice(last) });
  return parts;
}

interface MathTextProps {
  text?: string | null;
  className?: string;
  /** 把换行当作段落 */
  paragraphs?: boolean;
}

/**
 * 行内文字渲染器：支持 $...$ 与 $$...$$。
 * 不信任任何 HTML，公式只走 KaTeX。
 */
/** 内容里有的公式没写 $...$（只有一行 LaTeX），这里自动补上 */
function autoMath(input: string): string {
  if (input.includes('$')) return input;
  if (!/\\[a-zA-Z]{2,}/.test(input)) return input;
  if (/[\u4e00-\u9fa5]/.test(input)) return input;
  return `$${input}$`;
}

export function MathText({ text, className, paragraphs = false }: MathTextProps) {
  const nodes = useMemo(() => {
    if (!text) return null;
    const parts = splitMath(autoMath(text));

    const inline = parts.map((p, i) => {
      if (!p.math) return <span key={i}>{p.text}</span>;
      return (
        <span
          key={i}
          className={p.display ? 'block my-2 overflow-x-auto' : 'inline'}
          dangerouslySetInnerHTML={{ __html: renderMath(p.text, p.display) }}
        />
      );
    });

    if (!paragraphs) return <>{inline}</>;

    const blocks: ReactElement[] = [];
    let buf: ReactElement[] = [];
    parts.forEach((p, i) => {
      if (p.math) {
        buf.push(
          <span
            key={i}
            className={p.display ? 'block my-2 overflow-x-auto' : 'inline'}
            dangerouslySetInnerHTML={{ __html: renderMath(p.text, p.display) }}
          />,
        );
        return;
      }
      const chunks = p.text.split(/\n{1,}/);
      chunks.forEach((chunk, j) => {
        if (chunk.trim()) buf.push(<span key={`${i}-${j}`}>{chunk}</span>);
        if (j < chunks.length - 1) {
          blocks.push(<p key={`p-${i}-${j}`}>{buf}</p>);
          buf = [];
        }
      });
    });
    if (buf.length) blocks.push(<p key="p-last">{buf}</p>);
    return <div className="prose-math">{blocks}</div>;
  }, [text, paragraphs]);

  return <span className={clsx(className)}>{nodes}</span>;
}

/** 纯公式（单独一行） */
export function MathBlock({ tex, className }: { tex: string; className?: string }) {
  const html = useMemo(() => renderMath(tex, true), [tex]);
  return (
    <div
      className={clsx('overflow-x-auto text-[15px] text-ink-2', className)}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
