import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import { Icon, type IconName } from './Icons';
import { useApp } from '../store';
import { useMastery, useTrack } from '../store/hooks';
import { streakInfo } from '../engine/stats';
import { NODE_MAP, STAGE_META } from '../data';
import { greeting, startOfToday, weekdayCN } from '../engine/time';
import { Ring } from './ui';
import { ThemeToggle } from './ThemeToggle';

interface NavItem {
  to: string;
  label: string;
  icon: IconName;
  exact?: boolean;
}

const DESKTOP_NAV: NavItem[] = [
  { to: '/', label: '总览', icon: 'home', exact: true },
  { to: '/tree', label: '知识树', icon: 'tree' },
  { to: '/diagnose', label: '诊断', icon: 'target' },
  { to: '/review', label: '复习', icon: 'repeat' },
  { to: '/mistakes', label: '错题', icon: 'alert' },
  { to: '/stats', label: '统计', icon: 'chart' },
];

const MOBILE_NAV: NavItem[] = [
  { to: '/', label: '总览', icon: 'home', exact: true },
  { to: '/tree', label: '知识树', icon: 'tree' },
  { to: '/diagnose', label: '诊断', icon: 'target' },
  { to: '/review', label: '复习', icon: 'repeat' },
  { to: '/stats', label: '统计', icon: 'chart' },
];

function pageMeta(pathname: string): { title: string; sub: string } {
  if (pathname === '/') return { title: '总览', sub: '今天先补哪块砖' };
  if (pathname.startsWith('/tree')) return { title: '知识树', sub: '一张图看清谁压着谁' };
  if (pathname.startsWith('/node/')) {
    const id = pathname.split('/')[2] ?? '';
    const node = NODE_MAP.get(id);
    return { title: node?.title ?? '知识点', sub: node ? STAGE_META[node.stage].label : '知识节点' };
  }
  if (pathname.startsWith('/diagnose')) return { title: '诊断', sub: '先测，再补' };
  if (pathname.startsWith('/session')) return { title: '今天这一串', sub: '错题 → 补漏 → 新学 → 复习，一条线走完' };
  if (pathname.startsWith('/review')) return { title: '复习', sub: '把学过的东西钉住' };
  if (pathname.startsWith('/mistakes')) return { title: '错题', sub: '错过的题，才会的地方' };
  if (pathname.startsWith('/stats')) return { title: '统计', sub: '进度大概长什么样' };
  if (pathname.startsWith('/settings')) return { title: '设置', sub: '目标、数据、偏好' };
  if (pathname.startsWith('/start')) return { title: '开始', sub: '先把方向定下来' };
  return { title: 'DS · 数学查缺补漏', sub: '' };
}

function NavRow({ item, onNavigate }: { item: NavItem; onNavigate?: () => void }) {
  return (
    <NavLink
      to={item.to}
      end={item.exact}
      onClick={onNavigate}
      className={({ isActive }) =>
        clsx(
          'group relative flex h-9 items-center gap-2.5 rounded-[2px] pl-3 pr-2 text-[13.5px] transition-colors',
          isActive ? 'bg-card text-ink' : 'text-muted hover:bg-[var(--track-2)] hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span
            className={clsx(
              'absolute left-0 top-1/2 h-4 w-[2px] -translate-y-1/2 rounded-full transition-opacity',
              isActive ? 'bg-accent opacity-100' : 'opacity-0',
            )}
          />
          <Icon name={item.icon} size={16} className={isActive ? 'text-accent' : 'text-faint'} />
          <span>{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export function Shell() {
  const location = useLocation();
  const meta = pageMeta(location.pathname);
  const attempts = useApp((s) => s.data.attempts);
  const track = useTrack();
  const mastery = useMastery();
  const saveError = useApp((s) => s.saveError);
  const dismissSaveError = useApp((s) => s.dismissSaveError);
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    setToday(new Date());
    const t = setInterval(() => setToday(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);

  const streak = useMemo(() => streakInfo(attempts, today.getTime()), [attempts, today]);
  const dailyTarget = useApp((s) => s.data.settings.dailyTarget);
  const todayCount = useMemo(() => {
    const start = startOfToday(today.getTime());
    return attempts.filter((a) => a.ts >= start).length;
  }, [attempts, today]);
  const solidCount = useMemo(
    () => [...mastery.values()].filter((m) => m.status === 'solid').length,
    [mastery],
  );
  const total = mastery.size;
  const trackValue = total ? solidCount / total : 0;

  return (
    <div className="min-h-screen lg:flex">
      {/* ── 桌面侧栏 ── */}
      <aside className="sticky top-0 hidden h-screen w-[226px] shrink-0 flex-col border-r border-line bg-paper-2/50 lg:flex">
        <Link to="/" className="flex items-center gap-2.5 px-4 pb-5 pt-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-ink font-serif text-[15px] text-paper">
            数
          </span>
          <span className="leading-tight">
            <span className="block font-serif text-[14px] tracking-wide text-ink">DS · 数学查缺补漏</span>
            <span className="block text-[10.5px] tracking-[0.14em] text-faint">KNOWLEDGE WALL</span>
          </span>
        </Link>

        <nav className="flex flex-col gap-0.5 px-2.5">
          {DESKTOP_NAV.map((item) => (
            <NavRow key={item.to} item={item} />
          ))}
        </nav>

        <div className="mt-6 px-4">
          <div className="label mb-2">当前目标</div>
          <Link
            to="/settings"
            className="flex items-center justify-between rounded-[2px] border border-line bg-card px-2.5 py-2 text-[12.5px] text-ink hover:border-line-2"
          >
            <span className="truncate">{track.name}</span>
            <Icon name="right" size={13} className="text-faint" />
          </Link>
        </div>

        <div className="mt-auto px-4 pb-4">
          <div className="flex items-center gap-2.5 rounded-[2px] border border-line bg-card px-2.5 py-2.5">
            <Ring value={trackValue} size={38} stroke={3} status={trackValue > 0.6 ? 'solid' : 'learning'} />
            <div className="min-w-0 leading-tight">
              <div className="text-[11.5px] text-muted">稳固节点</div>
              <div className="font-serif text-[13px] text-ink">
                {solidCount} <span className="text-faint">/ {total}</span>
              </div>
            </div>
          </div>
          <NavLink
            to="/settings"
            className="mt-2 flex h-8 items-center gap-2 rounded-[2px] px-2 text-[12.5px] text-muted hover:bg-[var(--track-2)] hover:text-ink"
          >
            <Icon name="settings" size={15} className="text-faint" />
            设置
          </NavLink>
        </div>
      </aside>

      {/* ── 主区 ── */}
      <div className="min-w-0 flex-1 pb-[68px] lg:pb-0">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-[1180px] items-center justify-between gap-3 px-4 lg:px-9">
            <div className="flex min-w-0 items-center gap-2">
              <Link to="/" className="flex h-7 w-7 items-center justify-center rounded-[2px] bg-ink font-serif text-[13px] text-paper lg:hidden">
                数
              </Link>
              <div className="min-w-0 leading-tight">
                <h1 className="truncate font-serif text-[15px] text-ink">{meta.title}</h1>
                <p className="hidden truncate text-[11px] text-faint sm:block">{meta.sub}</p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="mr-1 hidden items-baseline gap-1.5 text-[11.5px] text-faint md:flex">
                <span>{greeting(today.getTime())}</span>
                <span className="text-line-2">·</span>
                <span>
                  {today.getMonth() + 1}/{today.getDate()} 周{weekdayCN(today.getTime())}
                </span>
              </div>
              <span className="inline-flex h-7 items-center gap-1 rounded-full border border-line bg-card px-2 text-[11.5px] text-ink-2">
                <Icon name="spark" size={12} className="text-seal" />
                {streak.current} 天
              </span>
              <span className="hidden h-7 items-center gap-1 rounded-full border border-line bg-card px-2 text-[11.5px] text-ink-2 sm:inline-flex">
                今日 {todayCount}/{dailyTarget}
              </span>
              <ThemeToggle />
              <Link to="/settings" className="btn btn-ghost h-7 w-7 p-0 lg:hidden" aria-label="设置">
                <Icon name="settings" size={16} className="text-muted" />
              </Link>
            </div>
          </div>
        </header>

        {saveError && (
          <div className="border-b border-line bg-red-50/50 dark:bg-red-950/20">
            <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 py-3 lg:px-9">
              <div className="flex min-w-0 items-center gap-2.5">
                <Icon name="alert" size={16} className="shrink-0 text-orange-500" />
                <span className="text-[13px] text-ink-2">数据保存到本地失败，请检查存储空间或稍后重试</span>
              </div>
              <button
                onClick={() => dismissSaveError()}
                className="btn btn-ghost h-6 w-6 shrink-0 p-0"
                aria-label="关闭"
              >
                <Icon name="close" size={14} className="text-muted" />
              </button>
            </div>
          </div>
        )}

        <main className="mx-auto max-w-[1180px] px-4 py-5 lg:px-9 lg:py-7">
          <Outlet />
        </main>
      </div>

      {/* ── 移动端底部导航 ── */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-[560px] items-stretch">
          {MOBILE_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                clsx(
                  'flex flex-1 flex-col items-center justify-center gap-0.5 py-1.5 text-[10px] transition-colors',
                  isActive ? 'text-accent' : 'text-faint',
                )
              }
            >
              <Icon name={item.icon} size={18} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}
