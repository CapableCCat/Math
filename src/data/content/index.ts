import type { NodeContent, Question } from '../types';

/**
 * 内容的聚合入口。
 *
 * 这里用 import.meta.glob 自动收集 content/ 下的所有模块：
 * 新增一个知识板块时，只要往这个目录放一个导出 content / questions 的文件，
 * 不需要再改任何 import 列表。
 */
type ContentModule = {
  content?: Record<string, NodeContent>;
  questions?: Question[];
};

const modules = import.meta.glob<ContentModule>(['./*.ts', '!./index.ts'], { eager: true });

export const CONTENT: Record<string, NodeContent> = {};
export const QUESTIONS: Question[] = [];

const seenIds = new Set<string>();
const problems: string[] = [];

for (const key of Object.keys(modules).sort()) {
  const mod = modules[key] as ContentModule | undefined;
  if (!mod) continue;

  if (mod.content && typeof mod.content === 'object') {
    for (const [id, value] of Object.entries(mod.content)) {
      if (!value) {
        problems.push(`${key}: 节点 ${id} 的内容为空`);
        continue;
      }
      CONTENT[id] = value;
    }
  } else {
    problems.push(`${key}: 没有导出 content`);
  }

  if (Array.isArray(mod.questions)) {
    for (const q of mod.questions) {
      if (!q || typeof q !== 'object' || !q.id) {
        problems.push(`${key}: 存在缺少 id 的题目`);
        continue;
      }
      if (seenIds.has(q.id)) {
        problems.push(`${key}: 题目 id 重复 ${q.id}`);
        continue;
      }
      seenIds.add(q.id);
      QUESTIONS.push(q);
    }
  } else {
    problems.push(`${key}: 没有导出 questions`);
  }
}

if (problems.length && import.meta.env.DEV) {
  console.warn('[DS] 内容聚合发现问题：\n' + problems.join('\n'));
}

export const CONTENT_PROBLEMS = problems;
