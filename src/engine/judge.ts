import type { Question } from '../data/types';

/** 判断题的「正确」词表（不区分大小写，trim 后匹配） */
export const TRUE_WORDS = ['正确', '对', 't', 'true', '√', '是', '1'];
/** 判断题的「错误」词表 */
export const FALSE_WORDS = ['错误', '错', 'f', 'false', '×', '否', '0'];

/**
 * 填空题答案归一化：
 * - 去首尾空白、转小写
 * - Unicode 减号/连字符 → ASCII -
 * - 全角数字/字母 → ASCII
 * - 去空白、去中文标点
 * - 中文括号 → 半角
 * - 去 \\left \\right（KaTeX 辅助命令）
 */
export function normFill(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .replace(/[\u2212\u2013\u2014\uff0d]/g, '-')
    .replace(/[\uff10-\uff19]/g, (m) => String.fromCharCode(m.charCodeAt(0) - 0xfee0))
    .replace(/[\uff41-\uff5a]/g, (m) => String.fromCharCode(m.charCodeAt(0) - 0xfee0))
    .replace(/\s+/g, '')
    .replace(/[，。；：、]/g, '')
    .replace(/[（）]/g, (m) => (m === '（' ? '(' : ')'))
    .replace(/\\left|\\right/g, '');
}

/**
 * 判断作答是否正确。
 * - single：忽略大小写比较字母
 * - judge：通过 TRUE_WORDS / FALSE_WORDS 语义化比较
 * - multi：字母集合比较（顺序无关）
 * - fill：answer 用 | 分隔多个等价写法，归一化后匹配
 */
export function judgeAnswer(q: Question, chosen: string): boolean {
  const chosenRaw = (chosen ?? '').trim();
  if (!chosenRaw) return false;

  if (q.type === 'judge') {
    const a = q.answer.trim().toLowerCase();
    const c = chosenRaw.toLowerCase();
    const ai = TRUE_WORDS.includes(a) ? true : FALSE_WORDS.includes(a) ? false : null;
    const ci = TRUE_WORDS.includes(c) ? true : FALSE_WORDS.includes(c) ? false : null;
    if (ai != null && ci != null) return ai === ci;
    return a === c;
  }

  if (q.type === 'multi') {
    const a = q.answer.replace(/[^A-Za-z]/g, '').toUpperCase().split('').sort().join('');
    const c = chosenRaw.replace(/[^A-Za-z]/g, '').toUpperCase().split('').sort().join('');
    return a === c;
  }

  if (q.type === 'fill') {
    const alts = q.answer.split('|').map(normFill);
    return alts.includes(normFill(chosenRaw));
  }

  // single
  return q.answer.trim().toUpperCase() === chosenRaw.toUpperCase();
}
