/**
 * OpenAI 兼容 Chat Completions 客户端。
 *
 * DeepSeek / Kimi（Moonshot）/ GPT 以及大多数自定义网关都走
 * POST {baseUrl}/chat/completions，鉴权用 Bearer key。这里只做最小实现：
 * 单轮、非流式、失败时抛错由调用方兜底（UI 显示提示，不崩）。
 */

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OaiConfig {
  /** 完整 base URL，例如 https://api.deepseek.com/v1 */
  baseUrl: string;
  apiKey: string;
  model: string;
}

/** 预置提供商的 base URL 与默认模型 */
export const PRESETS: Record<'deepseek' | 'kimi' | 'gpt', { baseUrl: string; model: string; label: string; hint: string }> = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat',
    label: 'DeepSeek',
    hint: 'deepseek-chat，性价比高',
  },
  kimi: {
    baseUrl: 'https://api.moonshot.cn/v1',
    model: 'moonshot-v1-8k',
    label: 'Kimi（月之暗面）',
    hint: 'moonshot-v1-8k',
  },
  gpt: {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini',
    label: 'GPT（OpenAI）',
    hint: 'gpt-4o-mini',
  },
};

export async function chatComplete(
  cfg: OaiConfig,
  messages: ChatMessage[],
  opts: { temperature?: number; maxTokens?: number; timeoutMs?: number } = {},
): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), opts.timeoutMs ?? 30000);
  try {
    const res = await fetch(cfg.baseUrl.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + cfg.apiKey,
      },
      body: JSON.stringify({
        model: cfg.model,
        messages,
        temperature: opts.temperature ?? 0.4,
        max_tokens: opts.maxTokens ?? 900,
        stream: false,
      }),
      signal: controller.signal,
    });
    if (!res.ok) {
      const text = await res.text().catch(() => '');
      throw new Error('HTTP ' + res.status + (text ? '：' + text.slice(0, 200) : ''));
    }
    const json: any = await res.json();
    const text: string | undefined = json?.choices?.[0]?.message?.content;
    if (typeof text !== 'string' || !text.trim()) throw new Error('返回内容为空');
    return text;
  } finally {
    clearTimeout(timer);
  }
}
