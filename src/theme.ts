/**
 * 主题：亮色 / 暗色 / 跟随系统。
 *
 * 真正的配色在 src/index.css 里，是两套 CSS 变量；
 * 这里只负责决定 <html data-theme="..."> 写什么，
 * 以及把用户的选择记在 localStorage 里。
 */

export type ThemeMode = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

const STORAGE_KEY = 'ds-math-theme';

export const THEME_OPTIONS: { id: ThemeMode; label: string; hint: string }[] = [
  { id: 'auto', label: '跟随系统', hint: '系统变深色，界面跟着变' },
  { id: 'light', label: '浅色', hint: '纸色底，白天与灯光下都清楚' },
  { id: 'dark', label: '深色', hint: '暖黑底，夜里不刺眼' },
];

export function isThemeMode(v: unknown): v is ThemeMode {
  return v === 'auto' || v === 'light' || v === 'dark';
}

export function getStoredTheme(): ThemeMode {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return isThemeMode(v) ? v : 'auto';
  } catch {
    return 'auto';
  }
}

export function systemTheme(): ResolvedTheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveTheme(mode: ThemeMode): ResolvedTheme {
  return mode === 'auto' ? systemTheme() : mode;
}

/** 写 <html data-theme>，返回最终生效的明暗 */
export function applyTheme(mode: ThemeMode): ResolvedTheme {
  const resolved = resolveTheme(mode);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = resolved;
    document.documentElement.style.colorScheme = resolved;
  }
  return resolved;
}

export function saveTheme(mode: ThemeMode): ResolvedTheme {
  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    /* 隐私模式下写不进去就算了，本次会话仍然生效 */
  }
  return applyTheme(mode);
}

/** 跟随系统时，系统主题变了要跟着变；返回取消监听函数 */
export function watchSystemTheme(onChange: (resolved: ResolvedTheme) => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const handler = () => onChange(mq.matches ? 'dark' : 'light');
  mq.addEventListener('change', handler);
  return () => mq.removeEventListener('change', handler);
}

/** 切换按钮用：亮 → 暗 → 跟随系统 → 亮 */
export function nextMode(mode: ThemeMode): ThemeMode {
  return mode === 'light' ? 'dark' : mode === 'dark' ? 'auto' : 'light';
}

/* ── 极简订阅：设置页和顶栏按钮改的是同一个状态 ── */

const listeners = new Set<(mode: ThemeMode) => void>();

export function subscribeTheme(listener: (mode: ThemeMode) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** 唯一入口：写存储 + 应用到 DOM + 通知所有订阅者 */
export function setThemeMode(mode: ThemeMode): ResolvedTheme {
  const resolved = saveTheme(mode);
  const meta = typeof document !== 'undefined' ? document.querySelector('meta[name="theme-color"]') : null;
  if (meta) meta.setAttribute('content', resolved === 'dark' ? '#131210' : '#faf7f0');
  listeners.forEach((l) => l(mode));
  return resolved;
}
