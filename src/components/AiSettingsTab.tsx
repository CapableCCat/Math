import { useState, useEffect } from 'react';
import clsx from 'clsx';
import { useApp } from '../store';
import { PRESETS } from '../ai/client';
import { rebuildProvider, getExplainProvider } from '../ai/provider';
import type { Settings } from '../engine/types';

type Provider = Settings['aiProvider'];

function Row({
  title,
  desc,
  children,
}: {
  title: string;
  desc?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-b border-line py-3 last:border-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-[13px] text-ink">{title}</div>
          {desc ? <div className="mt-0.5 text-[11px] leading-relaxed text-faint">{desc}</div> : null}
        </div>
        {children ? <div className="flex shrink-0 flex-wrap items-center gap-1.5">{children}</div> : null}
      </div>
    </div>
  );
}

type TestState = 'idle' | 'testing' | 'ok' | 'fail';

export function AiSettingsTab() {
  const settings = useApp((s) => s.data.settings);
  const patchSettings = useApp((s) => s.patchSettings);

  const [testState, setTestState] = useState<TestState>('idle');
  const [testMsg, setTestMsg] = useState('');

  // 每次设置变化就重建 provider
  useEffect(() => {
    rebuildProvider(settings);
  }, [settings.aiProvider, settings.aiConfig]);

  const provider: Provider = settings.aiProvider;
  const cfg = settings.aiConfig;

  const setProvider = (p: Provider) => patchSettings({ aiProvider: p });

  const setKey = (p: 'deepseek' | 'kimi' | 'gpt', key: string) =>
    patchSettings({ aiConfig: { ...cfg, [p]: { key } } });

  const setCustom = (patch: Partial<NonNullable<Settings['aiConfig']['custom']>>) =>
    patchSettings({ aiConfig: { ...cfg, custom: { url: '', key: '', model: '', ...cfg.custom, ...patch } } });

  const testConnection = async () => {
    setTestState('testing');
    setTestMsg('');
    try {
      const p = getExplainProvider();
      if (!p) { setTestState('fail'); setTestMsg('未配置或 Key 为空，无法测试'); return; }
      const result = await p.explain({
        stem: '若 $f(x) = x^2$，则 $f(2) = $______',
        answer: '4',
        style: 'simpler',
      });
      if (result?.text) {
        setTestState('ok');
        setTestMsg('连接成功！回复：' + result.text.slice(0, 60) + (result.text.length > 60 ? '…' : ''));
      } else {
        setTestState('fail');
        setTestMsg('API 返回空内容，请检查 Key 或模型名');
      }
    } catch (e: any) {
      setTestState('fail');
      setTestMsg(String(e?.message ?? e).slice(0, 150));
    }
  };

  const PROVIDERS: { k: Provider; label: string; hint: string }[] = [
    { k: 'off', label: '关闭', hint: '不使用 AI 讲解' },
    { k: 'deepseek', label: 'DeepSeek', hint: PRESETS.deepseek.hint },
    { k: 'kimi', label: 'Kimi', hint: PRESETS.kimi.hint },
    { k: 'gpt', label: 'GPT', hint: PRESETS.gpt.hint },
    { k: 'custom', label: '自定义', hint: '兼容 OpenAI 协议的任意网关' },
  ];

  return (
    <div className="space-y-3">
      <section className="card px-4 py-1 lift">
        <Row title="AI 讲解提供商" desc="选好后填 API Key，遇到不会的题可以一键请 AI 解释。">
          <div className="flex flex-wrap gap-1.5">
            {PROVIDERS.map((p) => (
              <button
                key={p.k}
                title={p.hint}
                onClick={() => setProvider(p.k)}
                className={clsx(
                  'chip h-7',
                  provider === p.k ? 'border-accent bg-accent-soft text-accent' : 'text-muted',
                )}
              >
                {p.label}
              </button>
            ))}
          </div>
        </Row>

        {provider === 'deepseek' && (
          <Row title="DeepSeek API Key" desc="在 platform.deepseek.com 生成，sk- 开头。">
            <input
              type="password"
              placeholder="sk-..."
              value={cfg.deepseek?.key ?? ''}
              onChange={(e) => setKey('deepseek', e.target.value)}
              className="w-56 rounded-[3px] border border-line bg-paper px-2 py-1 text-[12px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </Row>
        )}

        {provider === 'kimi' && (
          <Row title="Kimi API Key" desc="在 platform.moonshot.cn 生成。">
            <input
              type="password"
              placeholder="sk-..."
              value={cfg.kimi?.key ?? ''}
              onChange={(e) => setKey('kimi', e.target.value)}
              className="w-56 rounded-[3px] border border-line bg-paper px-2 py-1 text-[12px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </Row>
        )}

        {provider === 'gpt' && (
          <Row title="OpenAI API Key" desc="在 platform.openai.com 生成。">
            <input
              type="password"
              placeholder="sk-..."
              value={cfg.gpt?.key ?? ''}
              onChange={(e) => setKey('gpt', e.target.value)}
              className="w-56 rounded-[3px] border border-line bg-paper px-2 py-1 text-[12px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
            />
          </Row>
        )}

        {provider === 'custom' && (
          <>
            <Row title="接口地址（Base URL）" desc="如 http://localhost:11434/v1 （Ollama 本地）或其他兼容 OpenAI 的网关地址。">
              <input
                type="text"
                placeholder="https://api.example.com/v1"
                value={cfg.custom?.url ?? ''}
                onChange={(e) => setCustom({ url: e.target.value })}
                className="w-64 rounded-[3px] border border-line bg-paper px-2 py-1 text-[12px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </Row>
            <Row title="API Key" desc="若接口不需要鉴权可填任意内容（不能留空）。">
              <input
                type="password"
                placeholder="your-key"
                value={cfg.custom?.key ?? ''}
                onChange={(e) => setCustom({ key: e.target.value })}
                className="w-56 rounded-[3px] border border-line bg-paper px-2 py-1 text-[12px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </Row>
            <Row title="模型名" desc="如 deepseek-chat、qwen2.5:7b、llama3 等。">
              <input
                type="text"
                placeholder="model-name"
                value={cfg.custom?.model ?? ''}
                onChange={(e) => setCustom({ model: e.target.value })}
                className="w-48 rounded-[3px] border border-line bg-paper px-2 py-1 text-[12px] text-ink placeholder:text-faint focus:border-accent focus:outline-none"
              />
            </Row>
          </>
        )}

        {provider !== 'off' && (
          <div className="border-t border-line pt-3 pb-1">
            <div className="flex items-center gap-3">
              <button
                className="btn h-7 px-2.5 text-[11.5px]"
                onClick={() => void testConnection()}
                disabled={testState === 'testing'}
              >
                {testState === 'testing' ? '测试中…' : '测试连接'}
              </button>
              {testMsg && (
                <span className={clsx('text-[11px] leading-relaxed', testState === 'ok' ? 'text-moss' : 'text-seal')}>
                  {testMsg}
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      <section className="card p-4 lift">
        <p className="text-[11.5px] leading-relaxed text-faint">
          API Key 只存在你本机的浏览器存储里，不经过任何服务器。请求直接从你的浏览器发到对应服务商的 API 接口。
        </p>
        <p className="mt-2 text-[11.5px] leading-relaxed text-faint">
          关闭后，错题页与节点页不会出现「AI 讲解」按钮，其他功能不受影响。
        </p>
      </section>
    </div>
  );
}
