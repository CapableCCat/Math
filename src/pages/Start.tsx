import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';
import { BRANCHES, BRANCH_META, DATA_STATS, NODE_MAP, NODES, STAGES, STAGE_META } from '../data';
import { TRACKS, type TrackId } from '../data/tracks';
import { useApp } from '../store';
import { Icon } from '../components/Icons';

/**
 * 首次进入的引导。
 * 目标：不是「注册」，而是让用户在两分钟内明白系统怎么工作，并选出一条主线。
 * 三步：选路线 → 标出自己觉得虚的板块 → 决定先体检还是先逛。
 */
export function StartPage() {
  const navigate = useNavigate();
  const settings = useApp((s) => s.data.settings);
  const setTrack = useApp((s) => s.setTrack);
  const patchSettings = useApp((s) => s.patchSettings);
  const [step, setStep] = useState(0);
  const [track, setLocalTrack] = useState<TrackId>(settings.track);
  const [shaky, setShaky] = useState<Set<string>>(new Set());

  const stageCounts = useMemo(
    () => STAGES.map((s) => ({ stage: s, n: NODES.filter((x) => x.stage === s).length, q: NODES.filter((x) => x.stage === s).reduce((a, b) => a + b.questionCount, 0) })),
    [],
  );

  const begin = (go: 'diagnose' | 'home') => {
    setTrack(track);
    patchSettings({ onboarded: true });
    navigate(go === 'diagnose' ? '/diagnose?auto=1' : '/', { replace: true });
  };

  const toggleBranch = (b: string) => {
    const next = new Set(shaky);
    if (next.has(b)) next.delete(b);
    else next.add(b);
    setShaky(next);
  };

  return (
    <div className="min-h-dvh bg-paper">
      <div className="mx-auto max-w-[680px] px-5 py-10 sm:py-16">
        {/* 头部 */}
        <div className="rise">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[2px] bg-ink font-serif text-[17px] text-paper">数</span>
            <div>
              <div className="label leading-none">DS · 数学查缺补漏</div>
              <div className="mt-1 text-[10.5px] text-faint">本地优先 · 无账号 · 离线可用</div>
            </div>
          </div>

          <h1 className="mt-7 font-serif text-[27px] leading-[1.45] text-ink sm:text-[31px]">
            数学是一层压一层的。
            <br />
            <span className="text-accent">上面塌了，通常是因为下面空了。</span>
          </h1>
          <p className="mt-3 max-w-[540px] text-[13px] leading-[1.95] text-muted">
            这个工具不打算再塞给你一堆题。它先把 {DATA_STATS.nodes} 个知识点连成一张依赖图，
            然后用少量题去探——探你到底断在哪一层，再顺着依赖链把缺的那块补上。
            {DATA_STATS.questions} 道题、六个学段、十条分支，都是从义务教育一路排到大学与备考。
          </p>
        </div>

        {/* 步骤指示 */}
        <div className="mt-8 flex items-center gap-2">
          {['选路线', '标出心虚处', '开始体检'].map((label, i) => (
            <div key={label} className="flex flex-1 items-center gap-2">
              <div className="flex items-center gap-1.5">
                <span
                  className={clsx(
                    'flex h-[18px] w-[18px] items-center justify-center rounded-full text-[10px] tabular-nums transition-colors',
                    i < step ? 'bg-moss text-white' : i === step ? 'bg-ink text-paper' : 'bg-[var(--track)] text-faint',
                  )}
                >
                  {i < step ? <Icon name="check" size={9} strokeWidth={3} /> : i + 1}
                </span>
                <span className={clsx('text-[11px]', i === step ? 'text-ink' : 'text-faint')}>{label}</span>
              </div>
              {i < 2 ? <span className={clsx('h-[1px] flex-1', i < step ? 'bg-moss/40' : 'bg-line')} /> : null}
            </div>
          ))}
        </div>

        {/* 第 1 步 */}
        {step === 0 ? (
          <div className="mt-4 space-y-2 fade">
            {TRACKS.filter((t) => t.id !== 'free').map((t) => {
              const active = track === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setLocalTrack(t.id)}
                  className={clsx(
                    'w-full rounded-[3px] border px-3.5 py-3 text-left transition-all',
                    active ? 'border-accent/50 bg-card shadow-[0_1px_0_rgba(0,0,0,0.02)]' : 'border-line bg-card/50 hover:border-line-2',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={clsx('flex h-[15px] w-[15px] shrink-0 items-center justify-center rounded-full border', active ? 'border-accent bg-accent text-white' : 'border-line-2')}>
                      {active ? <Icon name="check" size={8} strokeWidth={3} /> : null}
                    </span>
                    <span className="text-[13.5px] text-ink">{t.name}</span>
                    <span className="text-[10.5px] text-faint">{t.short}</span>
                  </div>
                  <div className="mt-1 pl-[23px] text-[11.5px] leading-[1.8] text-muted">{t.note}</div>
                  {t.goals.length ? (
                    <div className="mt-1.5 flex flex-wrap gap-1 pl-[23px]">
                      {t.goals.map((g) => (
                        <span key={g} className="rounded-[2px] bg-paper-2 px-1.5 py-[1px] text-[10px] text-faint">
                          {NODE_MAP.get(g)?.title ?? g}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </button>
              );
            })}
            <p className="pt-1 text-[10.5px] leading-relaxed text-faint">
              之后随时能在「设置 → 目标」里换。换目标不会清空记录，只是换一套「先补什么」的打分。
            </p>
            <div className="flex justify-end pt-1">
              <button className="btn btn-primary" onClick={() => setStep(1)}>
                下一步
                <Icon name="right" size={13} />
              </button>
            </div>
          </div>
        ) : null}

        {/* 第 2 步 */}
        {step === 1 ? (
          <div className="mt-4 fade">
            <p className="text-[12.5px] leading-relaxed text-muted">
              凭直觉勾出「一想到就发虚」的板块。这不参与判分，只用来排体检顺序——
              心虚的地方会被优先出题验证。（可以都不选。）
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {BRANCHES.map((b) => {
                const n = NODES.filter((x) => x.branch === b).length;
                const active = shaky.has(b);
                return (
                  <button
                    key={b}
                    onClick={() => toggleBranch(b)}
                    className={clsx(
                      'group flex items-center gap-1.5 rounded-[2px] border px-2 py-1.5 text-[11.5px] transition-colors',
                      active ? 'border-seal/40 bg-seal-soft text-seal' : 'border-line text-muted hover:border-line-2',
                    )}
                  >
                    <span className="h-2 w-2 rounded-full" style={{ background: `hsl(${BRANCH_META[b].hue} 45% 55%)` }} />
                    {BRANCH_META[b].label}
                    <span className="text-[10px] text-faint">{n}</span>
                    {active ? <Icon name="check" size={10} strokeWidth={2.6} /> : null}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 rounded-[3px] border border-line bg-card/60 p-3">
              <div className="label">题库规模</div>
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-6">
                {stageCounts.map((s) => (
                  <div key={s.stage} className="text-center">
                    <div className="font-serif text-[15px] tabular-nums text-ink-2">{s.n}</div>
                    <div className="text-[10px] text-faint">{STAGE_META[s.stage].short}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 flex justify-between">
              <button className="btn btn-ghost" onClick={() => setStep(0)}>
                <Icon name="back" size={13} />
                上一步
              </button>
              <button className="btn btn-primary" onClick={() => setStep(2)}>
                下一步
                <Icon name="right" size={13} />
              </button>
            </div>
          </div>
        ) : null}

        {/* 第 3 步 */}
        {step === 2 ? (
          <div className="mt-4 space-y-3 fade">
            <div className="card p-4">
              <div className="flex items-start gap-2.5">
                <span className="mt-[2px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                  <Icon name="target" size={13} />
                </span>
                <div>
                  <div className="text-[13px] text-ink">建议先做一次基线扫描（15 题）</div>
                  <p className="mt-1 text-[11.5px] leading-[1.85] text-muted">
                    跨学段、跨板块各抽几题。大概 8–12 分钟。做完你会得到一张「哪层是空的」的水位图，
                    首页推荐也会立刻变得有针对性。现在不做也行，之后在「诊断」页随时能做。
                  </p>
                </div>
              </div>
            </div>

            <div className="card p-4">
              <div className="label">接下来会发生什么</div>
              <ul className="mt-2 space-y-1.5 text-[11.5px] leading-relaxed text-muted">
                <li className="flex gap-2"><span className="text-faint">1</span>诊断只出题、不评分：每道题都会顺着依赖链往下追，答错就补一道前置题。</li>
                <li className="flex gap-2"><span className="text-faint">2</span>答完回到首页，从「今日三件事」开始——补漏、新学、复习各一条。</li>
                <li className="flex gap-2"><span className="text-faint">3</span>数据只存在这台设备的浏览器里。想换设备就用「设置 → 数据」导出。</li>
              </ul>
            </div>

            <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:justify-between">
              <button className="btn" onClick={() => begin('home')}>
                先随便看看
              </button>
              <button className="btn btn-primary flex-1 sm:flex-none" onClick={() => begin('diagnose')}>
                <Icon name="play" size={13} />
                开始基线扫描
              </button>
            </div>
            <button className="btn btn-ghost mx-auto block text-[11px] text-faint" onClick={() => setStep(1)}>
              <Icon name="back" size={12} />
              上一步
            </button>
          </div>
        ) : null}

        <p className="mt-10 text-center text-[10.5px] leading-relaxed text-faint">
          内容由人工校订，题目里点「题目有误」可以标记疑点。
          <br />
          这是一份长期工程 —— 先把断层接回去，再谈拔高。
        </p>
      </div>
    </div>
  );
}
