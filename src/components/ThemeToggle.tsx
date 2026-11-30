import { useEffect, useSyncExternalStore } from 'react';
import clsx from 'clsx';
import { Icon } from './Icons';
import {
  getStoredTheme,
  nextMode,
  setThemeMode,
  subscribeTheme,
  watchSystemTheme,
  type ThemeMode,
} from '../theme';

export const MODE_LABEL: Record<ThemeMode, string> = {
  light: '浅色',
  dark: '深色',
  auto: '跟随系统',
};

export const MODE_ICON = { light: 'sun', dark: 'moon', auto: 'contrast' } as const;

/** 读取当前模式，并在别处（设置页）改动时同步 */
export function useThemeMode(): ThemeMode {
  return useSyncExternalStore(
    subscribeTheme,
    () => getStoredTheme(),
    () => 'light' as ThemeMode,
  );
}

/**
 * 亮 → 深 → 跟随系统 三态循环。
 * 只放图标，文字放在 title / aria-label 里，避免顶栏太长。
 */
export function ThemeToggle({ className }: { className?: string }) {
  const mode = useThemeMode();

  // 跟随系统时，系统变了要跟着变
  useEffect(() => {
    if (mode !== 'auto') return;
    return watchSystemTheme((resolved) => {
      document.documentElement.dataset.theme = resolved;
      document.documentElement.style.colorScheme = resolved;
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', resolved === 'dark' ? '#131210' : '#faf7f0');
    });
  }, [mode]);

  const label = `外观：${MODE_LABEL[mode]}（点击切换）`;

  return (
    <button
      type="button"
      onClick={() => setThemeMode(nextMode(mode))}
      title={label}
      aria-label={label}
      className={clsx(
        'inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-card text-muted transition-colors hover:border-line-2 hover:text-ink',
        className,
      )}
    >
      <Icon name={MODE_ICON[mode]} size={14} />
    </button>
  );
}
