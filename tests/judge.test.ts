import { describe, expect, it } from 'vitest';
import { judgeAnswer, normFill, TRUE_WORDS, FALSE_WORDS } from '../src/engine/judge';
import type { Question } from '../src/data/types';

/** 快速造一道题 */
function q(type: Question['type'], answer: string): Question {
  return { id: 'test', node: 'x', type, stem: '', answer, options: [] } as unknown as Question;
}

// ─────────────────── normFill ───────────────────
describe('normFill', () => {
  it('去首尾空格并转小写', () => {
    expect(normFill('  Hello  ')).toBe('hello');
  });

  it('Unicode 减号/连字符统一为 ASCII -', () => {
    // U+2212 MINUS SIGN, U+2013 EN DASH, U+FF0D FULLWIDTH HYPHEN
    expect(normFill('\u2212x')).toBe('-x');
    expect(normFill('\u2013x')).toBe('-x');
    expect(normFill('\uff0d1')).toBe('-1');
  });

  it('全角数字转 ASCII', () => {
    expect(normFill('\uff10\uff11\uff12')).toBe('012');
  });

  it('全角小写字母转 ASCII', () => {
    expect(normFill('\uff41\uff42\uff43')).toBe('abc');
  });

  it('去除内部空格', () => {
    expect(normFill('1 + 2')).toBe('1+2');
  });

  it('去除中文标点', () => {
    expect(normFill('，。；：、')).toBe('');
  });

  it('中文括号转半角', () => {
    expect(normFill('（x）')).toBe('(x)');
  });

  it('去除 \\left 和 \\right', () => {
    expect(normFill('\\left(x\\right)')).toBe('(x)');
  });
});

// ─────────────────── 单选题 ───────────────────
describe('judgeAnswer › 单选 (single)', () => {
  it('大小写不敏感', () => {
    expect(judgeAnswer(q('single', 'A'), 'a')).toBe(true);
    expect(judgeAnswer(q('single', 'a'), 'A')).toBe(true);
  });

  it('答错了是 false', () => {
    expect(judgeAnswer(q('single', 'A'), 'B')).toBe(false);
  });

  it('空作答返回 false', () => {
    expect(judgeAnswer(q('single', 'A'), '')).toBe(false);
    expect(judgeAnswer(q('single', 'A'), '   ')).toBe(false);
  });
});

// ─────────────────── 判断题 ───────────────────
describe('judgeAnswer › 判断 (judge)', () => {
  it('TRUE_WORDS 中的任意词都判为正确', () => {
    for (const word of TRUE_WORDS) {
      expect(judgeAnswer(q('judge', '正确'), word)).toBe(true);
      expect(judgeAnswer(q('judge', '对'), word)).toBe(true);
    }
  });

  it('FALSE_WORDS 中的任意词都判为错误', () => {
    for (const word of FALSE_WORDS) {
      expect(judgeAnswer(q('judge', '错误'), word)).toBe(true);
      expect(judgeAnswer(q('judge', '错'), word)).toBe(true);
    }
  });

  it('答案正确选错误 → false', () => {
    expect(judgeAnswer(q('judge', '正确'), '错误')).toBe(false);
    expect(judgeAnswer(q('judge', '对'), 'false')).toBe(false);
  });

  it('答案错误选正确 → false', () => {
    expect(judgeAnswer(q('judge', '错误'), '正确')).toBe(false);
    expect(judgeAnswer(q('judge', '错'), 'true')).toBe(false);
  });

  it('答案不在词表时退化为字符串匹配', () => {
    // answer = "yes"，不在词表，chosen = "yes" → 相同字符串 true
    expect(judgeAnswer(q('judge', 'yes'), 'yes')).toBe(true);
    expect(judgeAnswer(q('judge', 'yes'), 'no')).toBe(false);
  });
});

// ─────────────────── 多选题 ───────────────────
describe('judgeAnswer › 多选 (multi)', () => {
  it('顺序无关', () => {
    expect(judgeAnswer(q('multi', 'AB'), 'BA')).toBe(true);
    expect(judgeAnswer(q('multi', 'ACD'), 'CAD')).toBe(true);
  });

  it('完全一致才正确', () => {
    expect(judgeAnswer(q('multi', 'AB'), 'A')).toBe(false);
    expect(judgeAnswer(q('multi', 'AB'), 'ABC')).toBe(false);
  });

  it('分隔符/空格容忍', () => {
    // answer 有逗号，chosen 有空格 — 只保留字母后比较
    expect(judgeAnswer(q('multi', 'A,B'), 'B A')).toBe(true);
  });
});

// ─────────────────── 填空题 ───────────────────
describe('judgeAnswer › 填空 (fill)', () => {
  it('完全相同', () => {
    expect(judgeAnswer(q('fill', '3'), '3')).toBe(true);
  });

  it('等价写法用 | 分隔均可得分', () => {
    expect(judgeAnswer(q('fill', '1/2|0.5'), '0.5')).toBe(true);
    expect(judgeAnswer(q('fill', '1/2|0.5'), '1/2')).toBe(true);
    expect(judgeAnswer(q('fill', '1/2|0.5'), '1/3')).toBe(false);
  });

  it('全角数字容忍', () => {
    expect(judgeAnswer(q('fill', '123'), '\uff11\uff12\uff13')).toBe(true);
  });

  it('Unicode 减号容忍', () => {
    expect(judgeAnswer(q('fill', '-1'), '\u2212' + '1')).toBe(true);
  });

  it('空格不影响', () => {
    expect(judgeAnswer(q('fill', 'x+1'), 'x + 1')).toBe(true);
  });

  it('大小写不敏感', () => {
    expect(judgeAnswer(q('fill', 'abc'), 'ABC')).toBe(true);
  });

  it('空作答返回 false', () => {
    expect(judgeAnswer(q('fill', '3'), '')).toBe(false);
  });
});
