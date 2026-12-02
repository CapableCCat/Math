import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import clsx from 'clsx';
import { DATA_STATS, NODE_MAP, STAGES, STAGE_META, nodesByStage } from '../data';
import { TRACKS } from '../data/tracks';
import { useApp } from '../store';
import { useTrack } from '../store/hooks';
import { Icon } from '../components/Icons';
import { Divider, Modal, SectionHead } from '../components/ui';
import { MODE_LABEL, useThemeMode } from '../components/ThemeToggle';
import { setThemeMode } from '../theme';
import { AiSettingsTab } from '../components/AiSettingsTab';

const DAILY = [4, 6, 8, 12, 20];
const SOLID = [
  { v: 0.7, label: '宽松', hint: '有基本印象就算稳' },
  { v: 0.8, label: '标准', hint: '做对大半才算稳' },
  { v: 0.9, label: '严格', hint: '几乎不出错才算稳' },
];

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line py-3 last:border-0">
      <div className="min-w-0 flex-1">
        <div className="text-[13px] text-ink">{title}</div>
        {desc ? <div className="mt-0.5 text-[11px] leading-relaxed text-faint">{desc}</div> : null}
      </div>
      <div className="flex shrink-0 flex-wrap items-center gap-1.5">{children}</div>
    </div>
  );
}

function Seg<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { v: T; label: string; hint?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={String(o.v)}
          onClick={() => onChange(o.v)}
          title={o.hint}
          className={clsx('chip h-7', value === o.v ? 'border-accent bg-accent-soft text-accent' : 'text-muted')}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsPage() {
  const settings = useApp((s) => s.data.settings);
  const patchSettings = useApp((s) => s.patchSettings);
  const setTrack = useApp((s) => s.setTrack);
  const resetAll = useApp((s) => s.resetAll);
  const importData = useApp((s) => s.importData);
  const attempts = useApp((s) => s.data.attempts);
  const track = useTrack();
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [askReset, setAskReset] = useState(false);
  const [tab, setTab] = useState<'goal' | 'pace' | 'look' | 'data' | 'about' | 'ai'>('goal');
  const themeMode = useThemeMode();

  const exportJson = () => {
    const raw = JSON.stringify(useApp.getState().data, null, 2);
    const blob = new Blob([raw], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    a.href = url;
    a.download = `ds-math-backup-${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    setMsg({ ok: true, text: '已导出。文件里是全部作答、复习计划与笔记。' });
  };

  const onImport = async (file: File | null) => {
    if (!file) return;
    const text = await file.text();
    const res = importData(text);
    setMsg({ ok: res.ok, text: res.message });
  };

  const TABS = [
    { k: 'goal', label: '目标' },
    { k: 'pace', label: '节奏' },
    { k: 'look', label: '外观' },
    { k: 'data', label: '数据' },
    { k: 'about', label: '关于' },
    { k: 'ai', label: 'AI 讲解' },
  ] as const;

  return (
    <div className="mx-auto max-w-[720px] space-y-4">
      <div className="flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.k}
            onClick={() => setTab(t.k)}
            className={clsx('chip', tab === t.k ? 'border-accent bg-accent-soft text-accent' : 'text-muted')}
          >
            {t.label}
          </button>
        ))}
      </div>

      {msg ? (
        <div className={clsx('rounded-[3px] border px-3 py-2 text-[11.5px]', msg.ok ? 'border-moss/30 bg-moss-soft text-moss' : 'border-seal/30 bg-seal-soft text-seal')}>
          {msg.text}
        </div>
      ) : null}

      {tab === 'goal' ? (
        <section className="card p-4 lift">
          <SectionHead
            label="路线决定推荐顺序"
            title="我现在要走哪条线"
            action={<span className="text-[11px] text-faint">当前：{track.name}</span>}
          />
          <div className="space-y-1.5">
            {TRACKS.map((t) => {
              const active = t.id === settings.track;
              return (
                <button
                  key={t.id}
                  onClick={() => setTrack(t.id)}
                  className={clsx(
                    'w-full rounded-[3px] border px-3 py-2.5 text-left transition-colors',
                    active ? 'border-accent/40 bg-accent-soft/60' : 'border-line hover:border-line-2 hover:bg-paper-2/50',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className={clsx('flex h-4 w-4 items-center justify-center rounded-full border', active ? 'border-accent bg-accent text-white' : 'border-line-2')}>
                      {active ? <Icon name="check" size={9} strokeWidth={2.6} /> : null}
                    </span>
                    <span className={clsx('text-[13px]', active ? 'text-ink' : 'text-ink-2')}>{t.name}</span>
                    <span className="text-[10.5px] text-faint">{t.short}</span>
                    {t.goals.length ? (
                      <span className="ml-auto truncate text-[10px] text-faint">
                        {t.goals.slice(0, 2).map((g) => NODE_MAP.get(g)?.title ?? g).join(' · ')}
                      </span>
                    ) : null}
                  </div>
                  <div className="mt-1 pl-6 text-[11px] leading-relaxed text-muted">{t.note}</div>
                </button>
              );
            })}
          </div>
          <Divider className="my-3" />
          <p className="text-[11px] leading-relaxed text-faint">
            换目标不会丢数据，也不会把已学的东西判成没学。系统只是换一套「什么更值得先补」的打分。
          </p>
        </section>
      ) : null}

      {tab === 'pace' ? (
        <section className="card px-4 py-1 lift">
          <Row title="每日目标题量" desc="决定首页「今日」推进条的满格值。别设太高，断掉比慢更伤。">
            <Seg value={settings.dailyTarget} options={DAILY.map((v) => ({ v, label: `${v} 题` }))} onChange={(v) => patchSettings({ dailyTarget: v })} />
          </Row>
          <Row title="「稳」的标准" desc="掌握度到多少算这个节点过关。改标准会即时影响全站状态颜色。">
            <Seg value={settings.solidAt} options={SOLID.map((s) => ({ v: s.v, label: s.label, hint: s.hint }))} onChange={(v) => patchSettings({ solidAt: v })} />
          </Row>
          <Row title="默认先给提示" desc="打开后每题先露出思路提示，适合刚接触的节点。">
            <Seg
              value={settings.hintFirst ? 1 : 0}
              options={[{ v: 0, label: '关' }, { v: 1, label: '开' }]}
              onChange={(v) => patchSettings({ hintFirst: v === 1 })}
            />
          </Row>
          <Row title="选完立刻判对错" desc="关闭后需要点「提交」才看结果。开着更像刷题，关掉更像想题。">
            <Seg
              value={settings.instantFeedback ? 1 : 0}
              options={[{ v: 0, label: '关' }, { v: 1, label: '开' }]}
              onChange={(v) => patchSettings({ instantFeedback: v === 1 })}
            />
          </Row>
          <Row title="严格程度摘要" desc={`当前口径：每天到 ${settings.dailyTarget} 题算达标，掌握度达到 ${Math.round(settings.solidAt * 100)} 算稳固。`}>
            <span className="chip text-faint">
              {settings.dailyTarget} 题 / {Math.round(settings.solidAt * 100)}%
            </span>
          </Row>
        </section>
      ) : null}

      {tab === 'look' ? (
        <section className="card px-4 py-1 lift">
          <Row
            title="配色"
            desc="深色在夜里和弱光下不刺眼；「跟随系统」会随系统的深色模式自动切换。"
          >
            <Seg
              value={themeMode === 'auto' ? 2 : themeMode === 'light' ? 0 : 1}
              options={[
                { v: 0, label: '浅色' },
                { v: 1, label: '深色' },
                { v: 2, label: '跟随系统' },
              ]}
              onChange={(v) => setThemeMode(v === 2 ? 'auto' : v === 0 ? 'light' : 'dark')}
            />
          </Row>
          <Row
            title="现在这套是什么"
            desc="纸色底配宋体，是「书」的感觉；深色把纸换成暖黑，强调色提亮，答题时更专注。"
          >
            <span className="chip text-faint">{themeMode === 'auto' ? '跟随系统' : MODE_LABEL[themeMode]}</span>
          </Row>
        </section>
      ) : null}

      {tab === 'data' ? (
        <>
          <section className="card px-4 py-1 lift">
            <Row title="导出备份" desc="一个 JSON 文件，含全部作答、复习计划与笔记。换设备时用它。">
              <button className="btn h-7 px-2.5 text-[11.5px]" onClick={exportJson}>
                <Icon name="download" size={12} />
                导出
              </button>
            </Row>
            <Row title="从备份恢复" desc="导入会整体替换当前数据。建议先导出一份再导入。">
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  void onImport(e.target.files?.[0] ?? null);
                  e.target.value = '';
                }}
              />
              <button className="btn h-7 px-2.5 text-[11.5px]" onClick={() => fileRef.current?.click()}>
                <Icon name="upload" size={12} />
                选择文件
              </button>
            </Row>
            <Row title="清空所有记录" desc={`会删掉 ${attempts.length} 条作答与全部笔记。清空后需要重新做引导。`}>
              <button className="btn btn-danger h-7 px-2.5 text-[11.5px]" onClick={() => setAskReset(true)}>
                <Icon name="trash" size={12} />
                清空
              </button>
            </Row>
          </section>

          <section className="card p-4 lift">
            <SectionHead label="本机存储" title="数据在你手上" />
            <div className="grid grid-cols-2 gap-2 text-[11.5px]">
              {[
                ['作答记录', `${attempts.length} 条`],
                ['笔记', `${Object.keys(useApp.getState().data.notes).length} 条`],
                ['知识节点', `${DATA_STATS.nodes} 个`],
                ['题目', `${DATA_STATS.questions} 道`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between rounded-[3px] bg-paper-2/60 px-2.5 py-1.5">
                  <span className="text-faint">{k}</span>
                  <span className="tabular-nums text-ink-2">{v}</span>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11px] leading-relaxed text-faint">
              全部数据存在浏览器的 IndexedDB 里（失败时退回 localStorage），不联网、不上传、没有账号。副作用是：换浏览器或清站点数据就没了——所以有了导出。
            </p>
          </section>
        </>
      ) : null}

      {tab === 'ai' ? (
        <AiSettingsTab />
      ) : null}

      {tab === 'about' ? (
        <>
          <section className="card p-4 lift">
            <SectionHead label="这个系统是干什么的" title="不是题库，是体检表" />
            <p className="text-[12.5px] leading-[1.9] text-ink-2">
              数学是一层压一层的：上面会塌，通常不是因为上面难，而是下面某块空了。{DATA_STATS.nodes} 个知识点被连成一张依赖图，每题作答都会顺着边往下追。所以它先做的事是「定位你在哪断了」，而不是「再给你一百道题」。
            </p>
            <p className="mt-2 text-[12.5px] leading-[1.9] text-ink-2">
              掌握度不是一个开关。它按时间衰减、按题目难度加权、也被你自评修正。你觉得「会了」但它还显示不稳，通常是证据不够；反过来也成立。
            </p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {STAGES.map((s) => (
                <span key={s} className="chip text-[10.5px] text-faint">
                  {STAGE_META[s].label} · {nodesByStage(s).length}
                </span>
              ))}
            </div>
          </section>

          <section className="card p-4 lift">
            <SectionHead label="边界" title="它现在不做什么" />
            <ul className="space-y-1.5 text-[12px] leading-relaxed text-muted">
              <li className="flex gap-2"><span className="text-faint">·</span>不批改证明题与计算过程，只看选择题、判断题、填空题的结果。</li>
              <li className="flex gap-2"><span className="text-faint">·</span>不调用大模型（除非你在「AI 讲解」里配置了 API）。接入前全部功能照常使用。</li>
              <li className="flex gap-2"><span className="text-faint">·</span>不做视频课。内容是文字 + 公式，一次讲清一个点。</li>
              <li className="flex gap-2"><span className="text-faint">·</span>不会自动判定「你适合考研还是考公」，目标由你选，系统只按目标排优先级。</li>
            </ul>
          </section>

          <section className="card p-4 lift">
            <SectionHead label="离线" title="装到桌面或手机" />
            <p className="text-[12px] leading-relaxed text-muted">
              这是一个可安装的网页应用（PWA）。用 Edge / Chrome 打开后，地址栏右侧会出现安装图标；手机上在浏览器菜单里选「添加到主屏幕」。装完可以离线用，断网也能刷题。
            </p>
            <Divider className="my-3" />
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-faint">
              <span>版本 0.1.0</span>
              <span>·</span>
              <Link to="/tree" className="hover:text-accent">知识树</Link>
              <span>·</span>
              <Link to="/stats" className="hover:text-accent">统计</Link>
              <span className="ml-auto">本地优先 · 无账号 · 无网络请求</span>
            </div>
          </section>
        </>
      ) : null}

      <div className="pb-2 text-center text-[10.5px] text-faint">
        DS · 数学查缺补漏 —
        <span className="mx-1">把断掉的那层接回去</span>
      </div>

      <Modal open={askReset} onClose={() => setAskReset(false)} title="确定清空全部记录？" width={400}>
        <p className="text-[12.5px] leading-relaxed text-muted">
          会删除所有作答、复习计划、自评与笔记，回到初始引导。此操作无法撤销，除非你刚导出过备份。
        </p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn" onClick={() => setAskReset(false)}>取消</button>
          <button
            className="btn btn-danger"
            onClick={async () => {
              await resetAll();
              setAskReset(false);
              setMsg({ ok: true, text: '已清空。刷新页面会回到引导。' });
            }}
          >
            确认清空
          </button>
        </div>
      </Modal>
    </div>
  );
}
