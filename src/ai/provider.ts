/**
 * 预留的 AI 接口。
 *
 * 现在已接入 OpenAI 兼容协议（DeepSeek / Kimi / GPT / 自定义网关）。
 * 若用户在设置里关掉或未填 key，getExplainProvider() 返回 null，
 * 调用方退回静态内容，完全不影响离线体验。
 *
 * 接入时前端：
 *   1. 读 settings.aiProvider / settings.aiConfig，调 rebuildProvider();
 *   2. 在错题页、节点页调用 explainQuestion / explainNode；
 *   3. 拿到 null 就退回现在的静态内容。
 */

import { chatComplete, PRESETS, type OaiConfig } from './client';
import type { Settings } from '../engine/types';

export interface ExplainRequest {
  /** 题目原文与选项（Markdown + $...$ 数学） */
  stem: string;
  options?: string[];
  /** 正确答案 */
  answer: string;
  /** 用户选了什么，没答就为空 */
  chosen?: string;
  /** 现成的解析，模型可以在此基础上讲得更细 */
  explain?: string;
  /** 想要哪种讲法 */
  style?: 'simpler' | 'why-wrong' | 'analogy' | 'prerequisite';
}

export interface ExplainResult {
  /** 模型给的讲法（Markdown + $...$） */
  text: string;
  /** 建议先补哪个节点（可选） */
  suggestNodeId?: string;
}

export interface ExplainProvider {
  readonly name: string;
  readonly ready: boolean;
  explain(req: ExplainRequest): Promise<ExplainResult | null>;
}

class OaiExplainProvider implements ExplainProvider {
  readonly name: string;
  readonly ready = true;
  private cfg: OaiConfig;

  constructor(name: string, cfg: OaiConfig) {
    this.name = name;
    this.cfg = cfg;
  }

  async explain(req: ExplainRequest): Promise<ExplainResult | null> {
    const styleHint: Record<NonNullable<ExplainRequest['style']>, string> = {
      simpler: '用更简单的语言重新解释',
      'why-wrong': '重点讲清楚我为什么选错，以及正确思路是什么',
      analogy: '用类比或生活例子帮助理解',
      prerequisite: '从最基础的前置知识讲起',
    };
    const instruction = req.style ? styleHint[req.style] : '清晰地讲解这道题';

    const parts: string[] = [`题目：${req.stem}`];
    if (req.options?.length) parts.push(`选项：${req.options.join('  ')}`);
    parts.push(`正确答案：${req.answer}`);
    if (req.chosen) parts.push(`我的答案：${req.chosen}`);
    if (req.explain) parts.push(`题目解析（供参考）：${req.explain}`);
    parts.push(`要求：${instruction}。用中文，配必要的 LaTeX 公式（\\( ... \\) 行内，\\[ ... \\] 展示），字数控制在 400 字以内。`);

    const userContent = parts.join('\n');
    const system = '你是数学辅导老师，擅长把高中和大学数学的概念讲清楚。回答要简洁、准确、对初学者友好。';

    try {
      const text = await chatComplete(this.cfg, [
        { role: 'system', content: system },
        { role: 'user', content: userContent },
      ]);
      return { text };
    } catch (err) {
      console.warn('[AI 讲解] 请求失败：', err);
      return null;
    }
  }
}

let provider: ExplainProvider | null = null;

/** 根据 settings 重建 provider；关闭或配置不完整时设为 null */
export function rebuildProvider(settings: Settings): void {
  const { aiProvider, aiConfig } = settings;
  if (aiProvider === 'off') {
    provider = null;
    return;
  }
  if (aiProvider === 'custom') {
    const c = aiConfig.custom;
    if (!c?.url || !c?.key || !c?.model) { provider = null; return; }
    provider = new OaiExplainProvider('自定义', { baseUrl: c.url, apiKey: c.key, model: c.model });
    return;
  }
  const key = aiConfig[aiProvider]?.key;
  if (!key) { provider = null; return; }
  const preset = PRESETS[aiProvider];
  provider = new OaiExplainProvider(preset.label, { baseUrl: preset.baseUrl, apiKey: key, model: preset.model });
}

/** 接模型的地方：未配置时返回 null，调用方一律走静态内容 */
export function getExplainProvider(): ExplainProvider | null {
  return provider;
}

export function setExplainProvider(next: ExplainProvider | null): void {
  provider = next;
}
