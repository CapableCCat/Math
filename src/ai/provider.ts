/**
 * 预留的 AI 接口。
 *
 * 现在没有接任何模型：整个应用在纯本地就能跑完。这里只定义「如果以后接上模型，
 * 前端应该怎么问、拿到什么」的形状，避免到时候改一堆组件。
 *
 * 接的时候只需要：
 *   1. 实现 ExplainProvider，在 provider.ts 里返回它；
 *   2. 在设置里加一个开关 / 地址；
 *   3. 在错题页、节点页调用 explainQuestion / explainNode，拿到 null 就退回现在的静态内容。
 */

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

let provider: ExplainProvider | null = null;

/** 接模型的地方：现在返回 null，调用方一律走静态内容 */
export function getExplainProvider(): ExplainProvider | null {
  return provider;
}

export function setExplainProvider(next: ExplainProvider | null): void {
  provider = next;
}

/** 没有接模型时返回 null；接了就把请求转给它 */
export async function explainQuestion(req: ExplainRequest): Promise<ExplainResult | null> {
  if (!provider?.ready) return null;
  try {
    return await provider.explain(req);
  } catch {
    return null;
  }
}
