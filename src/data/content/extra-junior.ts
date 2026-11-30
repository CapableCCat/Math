import type { Question } from '../types';

/**
 * 初中补充题库：20 个节点各 4 题，共 80 题。
 * 与 junior.ts 的题目刻意错开考法：尽量考「逆向求参数、判断辨析、多步综合」，
 * 不重复「同考点换数字」的直接计算。
 * 写作口径见 docs/content-spec.md：正文只允许纯文本 + $...$，
 * 公式字符串里每个 KaTeX 反斜杠在源码中双写。
 */

export const content: Record<string, never> = {};

export const questions: Question[] = [
  // ───────────── j-rational 有理数与实数 ─────────────
  {
    id: 'x-j-rational-1',
    node: 'j-rational',
    type: 'fill',
    level: 1,
    stem: '计算 $|-5|+(-2)=$ ____。',
    answer: '3',
    explain:
      '先算绝对值：$|-5|=5$，再算加法 $5+(-2)=3$。易错点是把 $|-5|$ 直接写成 $-5$，那样会得到 $-7$；绝对值表示数轴上到原点的距离，结果一定非负，所以要先去掉绝对值再运算。',
    tags: ['计算'],
  },
  {
    id: 'x-j-rational-2',
    node: 'j-rational',
    type: 'judge',
    level: 2,
    stem: '若 $a<0$，则 $\\frac{|a|}{a}=-1$。',
    answer: 'T',
    explain:
      '因为 $a<0$，所以 $|a|=-a$，于是 $\\frac{|a|}{a}=\\frac{-a}{a}=-1$。易错点是忽略 $a<0$ 这个条件，把绝对值当成正数直接约成 $1$；去掉绝对值前必须先判断符号。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-rational-3',
    node: 'j-rational',
    type: 'judge',
    level: 3,
    stem: '若 $a$、$b$ 都是无理数，则 $a+b$ 一定是无理数。',
    answer: 'F',
    explain:
      '两个无理数的和可能是有理数，例如 $\\sqrt{2}+(-\\sqrt{2})=0$，而 $0$ 是有理数。只想到 $\\sqrt{2}+\\sqrt{3}$ 仍为无理数就断定封闭，是忽略了反例；判断这类命题为假，举出一个反例即可。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-rational-4',
    node: 'j-rational',
    type: 'single',
    level: 4,
    stem: '已知 $|x|=3$，$|y|=2$，且 $x+y>0$，则 $x-y$ 的值是（ ）',
    options: ['$1$', '$5$', '$-1$ 或 $-5$', '$1$ 或 $5$'],
    answer: 'D',
    explain:
      '由 $|x|=3$ 得 $x=\\pm 3$，由 $|y|=2$ 得 $y=\\pm 2$，共四种组合。$x+y>0$ 排除 $x=-3$ 的两种，剩下 $(3,2)$ 与 $(3,-2)$，分别得 $x-y=1$ 和 $5$。易错点是漏掉符号讨论，或把条件理解成 $x$、$y$ 都为正。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-power 幂的运算与科学记数法 ─────────────
  {
    id: 'x-j-power-1',
    node: 'j-power',
    type: 'fill',
    level: 1,
    stem: '若 $2^n=16$，则 $n=$ ____。',
    answer: '4',
    explain:
      '因为 $2^4=16$，所以 $n=4$。这类题要把右边的数化成同底数的幂，再比较指数。易错点是拿 $16\\div 2=8$ 当作指数，或把 $16$ 拆成 $2\\times 8$ 后没有继续化成同底。',
    tags: ['计算'],
  },
  {
    id: 'x-j-power-2',
    node: 'j-power',
    type: 'judge',
    level: 2,
    stem: '判断：$(-3)^2$ 与 $-3^2$ 的值相等。',
    answer: 'F',
    explain:
      '$(-3)^2=9$，而 $-3^2$ 表示 $3^2$ 的相反数，等于 $-9$，两者不相等。易错点是把 $-3^2$ 看成 $(-3)\\times(-3)$；乘方没有括号时，负号不参与乘方，先算乘方再添负号。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-power-3',
    node: 'j-power',
    type: 'single',
    level: 3,
    stem: '用科学记数法表示 $0.00042$，结果是（ ）',
    options: ['$4.2\\times 10^{-4}$', '$4.2\\times 10^{-5}$', '$42\\times 10^{-5}$', '$4.2\\times 10^{-3}$'],
    answer: 'A',
    explain:
      '科学记数法写成 $a\\times 10^n$，其中 $1\\le a<10$。$0.00042$ 的小数点右移 $4$ 位得 $4.2$，所以是 $4.2\\times 10^{-4}$。易错点是数错小数点位数；$42\\times 10^{-5}$ 数值对但 $a$ 不小于 $10$，不是标准形式。',
    tags: ['计算'],
  },
  {
    id: 'x-j-power-4',
    node: 'j-power',
    type: 'single',
    level: 4,
    stem: '已知 $2^x=3$，$2^y=5$，则 $2^{2x-y}$ 的值是（ ）',
    options: ['$\\frac{9}{5}$', '$\\frac{6}{5}$', '$\\frac{3}{5}$', '$45$'],
    answer: 'A',
    explain:
      '由幂的运算，$2^{2x-y}=\\frac{(2^x)^2}{2^y}=\\frac{3^2}{5}=\\frac{9}{5}$。易错点是把 $2^{2x}$ 算成 $2\\cdot 2^x$，也就是指数相乘与幂相乘混淆；把指数相减转成幂相除时也容易除反。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-algebra-expr 整式及其运算 ─────────────
  {
    id: 'x-j-algebra-expr-1',
    node: 'j-algebra-expr',
    type: 'judge',
    level: 1,
    stem: '判断：单项式 $-\\frac{2x^2y}{3}$ 的系数是 $-\\frac{2}{3}$。',
    answer: 'T',
    explain:
      '单项式的系数是数字因数。把 $-\\frac{2x^2y}{3}$ 写成 $-\\frac{2}{3}x^2y$，系数就是 $-\\frac{2}{3}$。易错点是漏掉负号，或把分母 $3$ 误当成了次数的一部分；次数只看字母的指数和。',
    tags: ['概念'],
  },
  {
    id: 'x-j-algebra-expr-2',
    node: 'j-algebra-expr',
    type: 'single',
    level: 2,
    stem: '化简 $(2x^2-3x+1)-(x^2-2x+3)$ 的结果是（ ）',
    options: ['$x^2-x-2$', '$x^2-5x+4$', '$x^2-x+4$', '$3x^2-5x+4$'],
    answer: 'A',
    explain:
      '括号前是负号，去括号时里面每一项都要变号：$2x^2-3x+1-x^2+2x-3=x^2-x-2$。易错点是只给第一项变号，得到 $x^2-5x+4$；合并同类项时要把系数连同符号一起算。',
    tags: ['计算', '易错'],
  },
  {
    id: 'x-j-algebra-expr-3',
    node: 'j-algebra-expr',
    type: 'fill',
    level: 3,
    stem: '已知 $a^2-b^2=12$，$a+b=4$，则 $a-b=$ ____。',
    answer: '3',
    explain:
      '由平方差公式 $a^2-b^2=(a+b)(a-b)$，代入得 $12=4(a-b)$，所以 $a-b=3$。易错点是把 $a^2-b^2$ 与 $(a-b)^2$ 混淆，后者展开是 $a^2-2ab+b^2$；两式相除时也要注意 $a+b\\ne 0$。',
    tags: ['计算', '公式'],
  },
  {
    id: 'x-j-algebra-expr-4',
    node: 'j-algebra-expr',
    type: 'single',
    level: 4,
    stem: '已知 $a+b=3$，$ab=1$，则 $a^4+b^4$ 的值为（ ）',
    options: ['$47$', '$49$', '$45$', '$43$'],
    answer: 'A',
    explain:
      '先求 $a^2+b^2=(a+b)^2-2ab=9-2=7$，再求 $a^4+b^4=(a^2+b^2)^2-2a^2b^2=49-2=47$。易错点是算出 $a^2b^2=1$ 后忘记乘 $2$，或把 $(ab)^2$ 与 $2ab$ 混为一谈。',
    tags: ['计算', '公式'],
  },

  // ───────────── j-factor 因式分解 ─────────────
  {
    id: 'x-j-factor-1',
    node: 'j-factor',
    type: 'judge',
    level: 1,
    stem: '判断：$x^2+4$ 可以在实数范围内分解为 $(x+2)(x+2)$。',
    answer: 'F',
    explain:
      '$(x+2)(x+2)=(x+2)^2=x^2+4x+4$，中间多出 $4x$，与原式不相等。$x^2+4$ 是平方和，在实数范围内不能再分解；只有平方差 $x^2-4$ 才能拆成 $(x-2)(x+2)$。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-factor-2',
    node: 'j-factor',
    type: 'fill',
    level: 2,
    stem: '若 $x^2+6x+k$ 是一个完全平方式，则 $k=$ ____。',
    answer: '9',
    explain:
      '完全平方式 $(x+3)^2=x^2+6x+9$，对比系数得 $k=9$。也可用「一次项系数一半的平方」：$(6\\div 2)^2=9$。易错点是直接把 $6$ 平方得 $36$，忘了先除以 $2$。',
    tags: ['计算', '公式'],
  },
  {
    id: 'x-j-factor-3',
    node: 'j-factor',
    type: 'single',
    level: 3,
    stem: '分解因式 $2x^2-7x+3$ 的结果是（ ）',
    options: ['$(2x-1)(x-3)$', '$(2x+1)(x+3)$', '$(2x-3)(x-1)$', '$(2x-1)(x+3)$'],
    answer: 'A',
    explain:
      '十字相乘：$2x^2$ 拆成 $2x\\cdot x$，$3$ 拆成 $(-1)\\times(-3)$，交叉相乘得 $2x\\cdot(-3)+x\\cdot(-1)=-7x$，符合一次项，所以原式 $=(2x-1)(x-3)$。易错点是只配首尾不看交叉项，误选 $(2x+1)(x+3)$。',
    tags: ['计算'],
  },
  {
    id: 'x-j-factor-4',
    node: 'j-factor',
    type: 'single',
    level: 4,
    stem: '已知 $x^2+x-1=0$，则 $x^3+2x^2+3$ 的值为（ ）',
    options: ['$4$', '$3$', '$5$', '$6$'],
    answer: 'A',
    explain:
      '由 $x^2+x-1=0$ 得 $x^2+x=1$，设法降次：$x^3+2x^2+3=x\\cdot x^2+2x^2+3$，把 $x^2=1-x$ 代入得 $-x^2-x+5=-(x^2+x)+5=-1+5=4$。易错点是硬解方程再代入，或降次后忘记用 $x^2+x=1$。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-frac-expr 分式 ─────────────
  {
    id: 'x-j-frac-expr-1',
    node: 'j-frac-expr',
    type: 'judge',
    level: 1,
    stem: '判断：$\\frac{a}{b}=\\frac{a+1}{b+1}$（$b\\ne -1$）一定成立。',
    answer: 'F',
    explain:
      '分式的基本性质是分子、分母同乘或同除以同一个不为 $0$ 的式子，而这里两边加的是 $1$，不是乘法。取 $a=1$、$b=2$，左边 $\\frac{1}{2}$，右边 $\\frac{2}{3}$，不相等。易错点是把「同加」误当成了「同乘」。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-frac-expr-2',
    node: 'j-frac-expr',
    type: 'fill',
    level: 2,
    stem: '约分：$\\frac{6x^2y}{9xy^2}=$ ____。',
    answer: '2x/(3y)|2x/3y',
    explain:
      '系数 $6$ 与 $9$ 约去公因数 $3$；字母按同底数幂相除：$x^2\\div x=x$，$y\\div y^2=\\frac{1}{y}$，所以结果是 $\\frac{2x}{3y}$。易错点是漏掉分母的 $y$，或把 $y^2$ 约分后直接写成 $y$。',
    tags: ['计算'],
  },
  {
    id: 'x-j-frac-expr-3',
    node: 'j-frac-expr',
    type: 'single',
    level: 3,
    stem: '计算 $\\frac{1}{x-1}-\\frac{2}{x^2-1}$ 的结果是（ ）',
    options: ['$\\frac{1}{x+1}$', '$\\frac{1}{x-1}$', '$\\frac{x-3}{x^2-1}$', '$-\\frac{1}{x+1}$'],
    answer: 'A',
    explain:
      '先把 $x^2-1$ 分解成 $(x-1)(x+1)$，公分母是 $(x-1)(x+1)$。通分后得 $\\frac{x+1-2}{(x-1)(x+1)}=\\frac{x-1}{(x-1)(x+1)}=\\frac{1}{x+1}$。易错点是通分时只变分母不变分子，或忽略 $x\\ne\\pm 1$。',
    tags: ['计算'],
  },
  {
    id: 'x-j-frac-expr-4',
    node: 'j-frac-expr',
    type: 'single',
    level: 4,
    stem: '已知 $\\frac{1}{a}-\\frac{1}{b}=3$，则 $\\frac{2a+3ab-2b}{a-2ab-b}$ 的值为（ ）',
    options: ['$\\frac{3}{5}$', '$-\\frac{3}{5}$', '$\\frac{5}{3}$', '$3$'],
    answer: 'A',
    explain:
      '由 $\\frac{1}{a}-\\frac{1}{b}=3$ 得 $\\frac{b-a}{ab}=3$，即 $b-a=3ab$，所以 $a-b=-3ab$。分子 $=2(a-b)+3ab=-3ab$，分母 $=(a-b)-2ab=-5ab$，原式 $=\\frac{3}{5}$。易错点是把 $a-b$ 的符号写反，得到 $-\\frac{3}{5}$。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-radical 二次根式 ─────────────
  {
    id: 'x-j-radical-1',
    node: 'j-radical',
    type: 'fill',
    level: 1,
    stem: '计算 $\\sqrt{12}\\cdot\\sqrt{3}=$ ____。',
    answer: '6',
    explain:
      '二次根式相乘，把被开方数相乘：$\\sqrt{12}\\cdot\\sqrt{3}=\\sqrt{36}=6$。也可以先化简 $\\sqrt{12}=2\\sqrt{3}$，再乘得 $2\\times 3=6$。易错点是写成 $\\sqrt{15}$，把根号内的乘法当成了加法。',
    tags: ['计算'],
  },
  {
    id: 'x-j-radical-2',
    node: 'j-radical',
    type: 'judge',
    level: 2,
    stem: '判断：$\\sqrt{2}$ 的倒数是 $\\frac{\\sqrt{2}}{2}$。',
    answer: 'T',
    explain:
      '$\\sqrt{2}$ 的倒数是 $\\frac{1}{\\sqrt{2}}$，分母有理化时分子分母同乘 $\\sqrt{2}$，得 $\\frac{\\sqrt{2}}{2}$。易错点是误以为倒数是 $-\\sqrt{2}$，把倒数与相反数混为一谈；倒数要求两数相乘得 $1$。',
    tags: ['概念', '计算'],
  },
  {
    id: 'x-j-radical-3',
    node: 'j-radical',
    type: 'single',
    level: 3,
    stem: '若 $\\sqrt{x-3}+|y+2|=0$，则 $x+y$ 的值为（ ）',
    options: ['$1$', '$5$', '$-1$', '$-5$'],
    answer: 'A',
    explain:
      '二次根式与绝对值都非负，两个非负数相加为 $0$，只能各自为 $0$：$x-3=0$，$y+2=0$，得 $x=3$、$y=-2$，所以 $x+y=1$。易错点是只让其中一个为 $0$，或把 $y+2=0$ 解成 $y=2$。',
    tags: ['计算', '易错'],
  },
  {
    id: 'x-j-radical-4',
    node: 'j-radical',
    type: 'single',
    level: 4,
    stem: '已知 $a=\\sqrt{5}+2$，则 $a^2-4a$ 的值为（ ）',
    options: ['$1$', '$4\\sqrt{5}$', '$9$', '$-1$'],
    answer: 'A',
    explain:
      '先因式分解：$a^2-4a=a(a-4)=(\\sqrt{5}+2)(\\sqrt{5}-2)=5-4=1$。也可直接代入：$a^2=9+4\\sqrt{5}$，$4a=4\\sqrt{5}+8$，相减同样得 $1$。易错点是展开 $a^2$ 时把 $2\\sqrt{5}$ 的系数算错。',
    tags: ['计算', '公式'],
  },

  // ───────────── j-linear-eq 一元一次方程 ─────────────
  {
    id: 'x-j-linear-eq-1',
    node: 'j-linear-eq',
    type: 'judge',
    level: 1,
    stem: '判断：方程 $2x+1=2x-3$ 无解。',
    answer: 'T',
    explain:
      '两边同时减去 $2x$，得 $1=-3$，这是矛盾式，所以方程无解。易错点是看到两边都有 $2x$ 就以为有无数解；只有当约去后剩下恒等式（如 $1=1$）时，才是无数解。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-linear-eq-2',
    node: 'j-linear-eq',
    type: 'fill',
    level: 2,
    stem: '若关于 $x$ 的方程 $2x+a=5$ 与 $3x-1=5$ 的解相同，则 $a=$ ____。',
    answer: '1',
    explain:
      '先解 $3x-1=5$，得 $x=2$。两个方程解相同，把 $x=2$ 代入 $2x+a=5$：$4+a=5$，所以 $a=1$。易错点是只解出一个方程就结束，或代入时把 $2x$ 算成 $2+x$；同解问题必须两条方程都用到。',
    tags: ['计算'],
  },
  {
    id: 'x-j-linear-eq-3',
    node: 'j-linear-eq',
    type: 'judge',
    level: 3,
    stem: '判断：若关于 $x$ 的方程 $3(x-1)=2x+m$ 的解是负数，则 $m<-3$。',
    answer: 'T',
    explain:
      '解方程：去括号得 $3x-3=2x+m$，移项得 $x=m+3$。解是负数即 $m+3<0$，所以 $m<-3$。易错点是解出 $x=m+3$ 后把「负数」对应的不等号写反，或移项时把 $m$ 的符号弄错。',
    tags: ['计算', '易错'],
  },
  {
    id: 'x-j-linear-eq-4',
    node: 'j-linear-eq',
    type: 'single',
    level: 4,
    stem: '若关于 $x$ 的方程 $kx-3=2x+1$ 的解是正整数，且 $k$ 为整数，则 $k$ 的所有可能取值之和为（ ）',
    options: ['$13$', '$12$', '$10$', '$14$'],
    answer: 'A',
    explain:
      '整理得 $(k-2)x=4$，所以 $x=\\frac{4}{k-2}$。$x$ 为正整数，则 $k-2$ 是 $4$ 的正约数 $1,2,4$，得 $k=3,4,6$，和为 $13$。易错点是漏掉 $k-2$ 取负时 $x$ 为负，或误把 $k=2$ 也算进去。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-system 二元一次方程组 ─────────────
  {
    id: 'x-j-system-1',
    node: 'j-system',
    type: 'fill',
    level: 1,
    stem: '方程组 $\\begin{cases}y=2x\\\\3x+y=10\\end{cases}$ 的解中 $y=$ ____。',
    answer: '4',
    explain:
      '把 $y=2x$ 代入第二个方程：$3x+2x=10$，解得 $x=2$，再回代得 $y=4$。易错点是解出 $x=2$ 后忘记回代求 $y$，题目问的是 $y$；代入消元的关键是选中一个方程只含一个未知数。',
    tags: ['计算'],
  },
  {
    id: 'x-j-system-2',
    node: 'j-system',
    type: 'judge',
    level: 2,
    stem: '判断：$\\begin{cases}x=1\\\\y=2\\end{cases}$ 是方程 $2x+3y=8$ 的解。',
    answer: 'T',
    explain:
      '把 $x=1$、$y=2$ 代入左边：$2\\times 1+3\\times 2=8$，等于右边，所以这组值是方程的解。易错点是看到两个未知数就以为必须联立方程组；单个二元一次方程的解是使等式成立的一对数值。',
    tags: ['概念'],
  },
  {
    id: 'x-j-system-3',
    node: 'j-system',
    type: 'single',
    level: 3,
    stem: '已知 $\\begin{cases}2x+3y=12\\\\x-y=1\\end{cases}$，则 $x^2-y^2$ 的值为（ ）',
    options: ['$5$', '$1$', '$13$', '$6$'],
    answer: 'A',
    explain:
      '由 $x-y=1$ 得 $x=y+1$，代入 $2x+3y=12$：$2y+2+3y=12$，解得 $y=2$、$x=3$。所以 $x^2-y^2=9-4=5$。易错点是解出 $x$、$y$ 后把 $x^2-y^2$ 当成 $(x-y)^2=1$，或用错平方差。',
    tags: ['计算'],
  },
  {
    id: 'x-j-system-4',
    node: 'j-system',
    type: 'single',
    level: 4,
    stem: '甲、乙两人解方程组 $\\begin{cases}ax+by=2\\\\cx-7y=8\\end{cases}$，甲正确解得 $\\begin{cases}x=3\\\\y=-2\\end{cases}$；乙因把 $c$ 看错，解得 $\\begin{cases}x=-2\\\\y=2\\end{cases}$。则 $a+b+c$ 的值为（ ）',
    options: ['$7$', '$5$', '$9$', '$3$'],
    answer: 'A',
    explain:
      '甲的解满足两个方程：$3a-2b=2$，$3c+14=8$，得 $c=-2$。乙只把 $c$ 看错，其解仍满足第一个方程：$-2a+2b=2$，即 $b=a+1$。代回得 $3a-2(a+1)=2$，解得 $a=4$、$b=5$，故 $a+b+c=7$。易错点是以为乙的解也满足第二个方程。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-ineq 一元一次不等式（组） ─────────────
  {
    id: 'x-j-ineq-1',
    node: 'j-ineq',
    type: 'fill',
    level: 1,
    stem: '用不等式表示「$x$ 的 $2$ 倍与 $1$ 的差小于 $3$」：____。',
    answer: '2x-1<3',
    explain:
      '先把文字翻译成式子：$x$ 的 $2$ 倍是 $2x$，与 $1$ 的差是 $2x-1$，小于 $3$ 写作 $2x-1<3$。易错点是「差」的顺序写反成 $1-2x$，或把「小于」写成「小于等于」；列不等式时先定运算顺序再定符号。',
    tags: ['概念', '计算'],
  },
  {
    id: 'x-j-ineq-2',
    node: 'j-ineq',
    type: 'judge',
    level: 2,
    stem: '判断：不等式 $\\frac{x-1}{2}\\ge\\frac{x}{3}$ 的解集是 $x\\ge 3$。',
    answer: 'T',
    explain:
      '两边同乘 $6$（正数，不等号方向不变）：$3(x-1)\\ge 2x$，展开得 $3x-3\\ge 2x$，所以 $x\\ge 3$。易错点是去分母时漏乘不含分母的项，或乘负数时忘记变号；本题乘的是正数，方向不变。',
    tags: ['计算'],
  },
  {
    id: 'x-j-ineq-3',
    node: 'j-ineq',
    type: 'single',
    level: 3,
    stem: '若关于 $x$ 的不等式组 $\\begin{cases}x-a>0\\\\3-2x>1\\end{cases}$ 无解，则 $a$ 的取值范围是（ ）',
    options: ['$a\\ge 1$', '$a>1$', '$a\\le 1$', '$a<1$'],
    answer: 'A',
    explain:
      '第二个不等式解得 $x<1$，第一个解得 $x>a$，解集是 $a<x<1$，它无解当且仅当 $a\\ge 1$。易错点是漏掉端点 $a=1$：此时不等式组变成 $1<x<1$，也是空集，所以等号能取。',
    tags: ['计算', '易错'],
  },
  {
    id: 'x-j-ineq-4',
    node: 'j-ineq',
    type: 'single',
    level: 4,
    stem: '某次知识竞赛共有 $20$ 道题，答对一题得 $5$ 分，答错或不答一题扣 $2$ 分。若参赛者得分要超过 $60$ 分，则他至少要答对（ ）',
    options: ['$14$ 道', '$15$ 道', '$16$ 道', '$17$ 道'],
    answer: 'B',
    explain:
      '设答对 $x$ 道，则答错或不答 $20-x$ 道，得分为 $5x-2(20-x)=7x-40$。要求 $7x-40>60$，即 $x>\\frac{100}{7}\\approx 14.3$，所以最少答对 $15$ 道。易错点是按 $x\\ge 14.3$ 取 $14$，忽略「超过」不含等号、且题数必须取整。',
    tags: ['应用', '易错'],
  },

  // ───────────── j-quad-eq 一元二次方程 ─────────────
  {
    id: 'x-j-quad-eq-1',
    node: 'j-quad-eq',
    type: 'single',
    level: 1,
    stem: '方程 $x^2=4x$ 的解是（ ）',
    options: ['$x=4$', '$x=0$ 或 $x=4$', '$x=\\pm 2$', '$x=0$'],
    answer: 'B',
    explain:
      '移项得 $x^2-4x=0$，提公因式 $x(x-4)=0$，所以 $x=0$ 或 $x=4$。易错点是两边同时除以 $x$，把 $x=0$ 这个解约掉；等式两边除以含未知数的式子前，必须先讨论它是否为零。',
    tags: ['计算', '易错'],
  },
  {
    id: 'x-j-quad-eq-2',
    node: 'j-quad-eq',
    type: 'judge',
    level: 2,
    stem: '判断：方程 $(x-1)(x+2)=0$ 的两个根是 $x=1$ 和 $x=2$。',
    answer: 'F',
    explain:
      '由两个因式的乘积为 $0$，得 $x-1=0$ 或 $x+2=0$，所以两根是 $x=1$ 和 $x=-2$。易错点是解 $x+2=0$ 时把符号写错，得到 $x=2$；把根分别代回原方程检验，就能发现 $x=2$ 不成立。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-quad-eq-3',
    node: 'j-quad-eq',
    type: 'fill',
    level: 3,
    stem: '设 $x_1,x_2$ 是方程 $x^2-4x+1=0$ 的两个根，则 $\\frac{1}{x_1}+\\frac{1}{x_2}=$ ____。',
    answer: '4',
    explain:
      '由韦达定理 $x_1+x_2=4$，$x_1x_2=1$。通分得 $\\frac{1}{x_1}+\\frac{1}{x_2}=\\frac{x_1+x_2}{x_1x_2}=\\frac{4}{1}=4$。易错点是忘记通分公式直接分子分母分别相加，或把 $x_1+x_2$ 的符号写成 $-4$。',
    tags: ['计算'],
  },
  {
    id: 'x-j-quad-eq-4',
    node: 'j-quad-eq',
    type: 'single',
    level: 4,
    stem: '已知关于 $x$ 的方程 $x^2-2x+m=0$ 的一个根是另一个根的 $3$ 倍，则 $m$ 的值为（ ）',
    options: ['$\\frac{3}{4}$', '$1$', '$3$', '$\\frac{4}{3}$'],
    answer: 'A',
    explain:
      '设两根为 $t$ 和 $3t$。由韦达定理 $t+3t=2$，得 $t=\\frac{1}{2}$；又两根之积 $t\\cdot 3t=3t^2=m$，所以 $m=3\\times\\frac{1}{4}=\\frac{3}{4}$。易错点是只用两根之和求出 $t$ 就停笔，忘了用两根之积求 $m$。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-function 函数的概念与表示 ─────────────
  {
    id: 'x-j-function-1',
    node: 'j-function',
    type: 'fill',
    level: 1,
    stem: '已知 $f(x)=2x+1$，则 $f(3)=$ ____。',
    answer: '7',
    explain:
      '把 $x=3$ 代入表达式：$f(3)=2\\times 3+1=7$。易错点是把 $f(3)$ 理解成 $f\\times 3$，或代入时只算 $2+3$；$f(x)$ 表示「把输入 $x$ 按规则 $2x+1$ 计算」，括号里是输入值。',
    tags: ['计算'],
  },
  {
    id: 'x-j-function-2',
    node: 'j-function',
    type: 'judge',
    level: 2,
    stem: '判断：函数 $y=x^2$ 的图像经过点 $(-2,4)$。',
    answer: 'T',
    explain:
      '点在函数图像上，等价于坐标满足解析式。把 $x=-2$ 代入得 $y=(-2)^2=4$，与点的纵坐标一致，所以图像经过该点。易错点是看到 $x$ 为负就认为 $y$ 也为负；平方的结果一定非负。',
    tags: ['概念'],
  },
  {
    id: 'x-j-function-3',
    node: 'j-function',
    type: 'single',
    level: 3,
    stem: '已知 $f(x)=3x-1$，则 $f(f(1))$ 的值为（ ）',
    options: ['$5$', '$2$', '$8$', '$4$'],
    answer: 'A',
    explain:
      '由内向外依次计算：先算 $f(1)=3\\times 1-1=2$，再算 $f(2)=3\\times 2-1=5$。易错点是直接把 $f(1)=2$ 当作答案，或把 $f(f(1))$ 展开成 $f(1)\\times f(1)=4$；函数嵌套要从里往外代入。',
    tags: ['计算'],
  },
  {
    id: 'x-j-function-4',
    node: 'j-function',
    type: 'single',
    level: 4,
    stem: '已知 $f(x)=x^2-2x$，若 $f(a)=f(a+1)$，则 $a$ 的值为（ ）',
    options: ['$\\frac{1}{2}$', '$1$', '$-\\frac{1}{2}$', '$2$'],
    answer: 'A',
    explain:
      '分别代入：$f(a)=a^2-2a$，$f(a+1)=(a+1)^2-2(a+1)=a^2-1$。由 $f(a)=f(a+1)$ 得 $-2a=-1$，所以 $a=\\frac{1}{2}$。检验：$f\\left(\\frac{1}{2}\\right)=-\\frac{3}{4}=f\\left(\\frac{3}{2}\\right)$。易错点是展开 $(a+1)^2$ 时漏掉 $2a$ 项。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-linear-fn 一次函数 ─────────────
  {
    id: 'x-j-linear-fn-1',
    node: 'j-linear-fn',
    type: 'fill',
    level: 1,
    stem: '一次函数 $y=3x-2$ 的图像与 $y$ 轴的交点坐标是 ____。',
    answer: '(0,-2)',
    explain:
      '与 $y$ 轴的交点横坐标为 $0$，代入得 $y=3\\times 0-2=-2$，所以交点是 $(0,-2)$。易错点是把与 $x$ 轴的交点搞混，或把 $b=-2$ 写成 $(0,2)$；与 $y$ 轴的交点纵坐标就是常数项 $b$。',
    tags: ['计算'],
  },
  {
    id: 'x-j-linear-fn-2',
    node: 'j-linear-fn',
    type: 'judge',
    level: 2,
    stem: '判断：一次函数 $y=-3x+1$ 中，$y$ 随 $x$ 的增大而增大。',
    answer: 'F',
    explain:
      '一次函数 $y=kx+b$ 的增减性由 $k$ 决定：这里 $k=-3<0$，所以 $y$ 随 $x$ 的增大而减小。易错点是只看 $b=1>0$ 就判断递增；$b$ 只决定图像与 $y$ 轴的交点位置，不决定增减性。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-linear-fn-3',
    node: 'j-linear-fn',
    type: 'single',
    level: 3,
    stem: '已知一次函数的图像经过点 $(1,3)$ 和 $(-1,5)$，则这个一次函数的解析式是（ ）',
    options: ['$y=-x+4$', '$y=x+2$', '$y=-x+2$', '$y=x+4$'],
    answer: 'A',
    explain:
      '设 $y=kx+b$，代入两点得 $\\begin{cases}k+b=3\\\\-k+b=5\\end{cases}$，两式相加得 $2b=8$，$b=4$，代回得 $k=-1$，所以 $y=-x+4$。易错点是斜率算成 $\\frac{5-3}{-1-1}=1$ 时符号处理错，或用错点的顺序。',
    tags: ['计算'],
  },
  {
    id: 'x-j-linear-fn-4',
    node: 'j-linear-fn',
    type: 'single',
    level: 4,
    stem: '已知一次函数 $y=kx+b$（$k\\ne 0$）的图像经过点 $(2,0)$，且与两坐标轴围成的三角形面积为 $4$，则 $b$ 的值为（ ）',
    options: ['$4$', '$-4$', '$4$ 或 $-4$', '$2$ 或 $-2$'],
    answer: 'C',
    explain:
      '由 $(2,0)$ 在图像上得 $2k+b=0$，即 $k=-\\frac{b}{2}$。图像与 $y$ 轴交于 $(0,b)$，三角形面积 $=\\frac{1}{2}\\times 2\\times|b|=|b|=4$，所以 $b=\\pm 4$。易错点是只取 $b=4$，忽略 $b<0$ 时三角形面积仍为 $4$。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-inverse-fn 反比例函数 ─────────────
  {
    id: 'x-j-inverse-fn-1',
    node: 'j-inverse-fn',
    type: 'fill',
    level: 1,
    stem: '反比例函数 $y=\\frac{4}{x}$ 中，当 $x=2$ 时，$y=$ ____。',
    answer: '2',
    explain:
      '把 $x=2$ 代入解析式：$y=\\frac{4}{2}=2$。易错点是把反比例函数误当成一次函数去加减，或把 $\\frac{4}{2}$ 算成 $4-2$；只要代入数值按除法算即可。',
    tags: ['计算'],
  },
  {
    id: 'x-j-inverse-fn-2',
    node: 'j-inverse-fn',
    type: 'judge',
    level: 2,
    stem: '判断：反比例函数 $y=-\\frac{6}{x}$ 的图像经过点 $(2,-3)$。',
    answer: 'T',
    explain:
      '把 $x=2$ 代入解析式得 $y=-\\frac{6}{2}=-3$，与点的纵坐标一致，所以图像经过该点。也可用 $xy=k$ 检验：$2\\times(-3)=-6=k$。易错点是漏看负号，把 $k$ 当成 $6$，从而误判。',
    tags: ['概念', '计算'],
  },
  {
    id: 'x-j-inverse-fn-3',
    node: 'j-inverse-fn',
    type: 'single',
    level: 3,
    stem: '反比例函数 $y=\\frac{k}{x}$ 的图像经过点 $P(2,3)$，过点 $P$ 作 $x$ 轴的垂线，垂足为 $Q$，则 $\\triangle POQ$ 的面积是（ ）',
    options: ['$3$', '$6$', '$\\frac{3}{2}$', '$12$'],
    answer: 'A',
    explain:
      '由 $P(2,3)$ 得 $k=2\\times 3=6$。$\\triangle POQ$ 中 $OQ=2$、$PQ=3$，面积 $=\\frac{1}{2}\\times 2\\times 3=3$；也可直接用结论：面积为 $\\frac{1}{2}|k|=3$。易错是忘记乘 $\\frac{1}{2}$，或把 $|k|$ 当成面积。',
    tags: ['计算'],
  },
  {
    id: 'x-j-inverse-fn-4',
    node: 'j-inverse-fn',
    also: ['j-linear-fn'],
    type: 'single',
    level: 4,
    stem: '一次函数 $y=x-2$ 与反比例函数 $y=\\frac{3}{x}$ 的图像交于 $A$、$B$ 两点，则线段 $AB$ 的长为（ ）',
    options: ['$4\\sqrt{2}$', '$2\\sqrt{2}$', '$4$', '$8$'],
    answer: 'A',
    explain:
      '联立得 $x-2=\\frac{3}{x}$，即 $x^2-2x-3=0$，解得 $x=3$ 或 $x=-1$，对应点 $(3,1)$、$(-1,-3)$。$AB=\\sqrt{(3+1)^2+(1+3)^2}=\\sqrt{32}=4\\sqrt{2}$。易错点是漏掉 $x=-1$ 这个根，或两点间距离公式里坐标差写反。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-quad-fn 二次函数 ─────────────
  {
    id: 'x-j-quad-fn-1',
    node: 'j-quad-fn',
    type: 'fill',
    level: 1,
    stem: '抛物线 $y=x^2-4x+3$ 的对称轴是直线 $x=$ ____。',
    answer: '2',
    explain:
      '对称轴公式 $x=-\\frac{b}{2a}$，这里 $a=1$、$b=-4$，所以 $x=-\\frac{-4}{2}=2$。也可配方成 $y=(x-2)^2-1$，顶点横坐标即对称轴。易错点是代入公式时漏掉 $b$ 的负号，算成 $-2$。',
    tags: ['计算'],
  },
  {
    id: 'x-j-quad-fn-2',
    node: 'j-quad-fn',
    type: 'judge',
    level: 2,
    stem: '判断：二次函数 $y=x^2-2x+3$ 的图像与 $x$ 轴有两个交点。',
    answer: 'F',
    explain:
      '判别式 $\\Delta=(-2)^2-4\\times 1\\times 3=4-12=-8<0$，所以图像与 $x$ 轴没有交点。易错点是看到 $a>0$ 就认为抛物线一定穿过 $x$ 轴；开口向上时图像也可能整个在 $x$ 轴上方。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-quad-fn-3',
    node: 'j-quad-fn',
    type: 'single',
    level: 3,
    stem: '二次函数 $y=x^2-2x-3$ 中，当 $y<0$ 时，$x$ 的取值范围是（ ）',
    options: ['$-1<x<3$', '$x<-1$ 或 $x>3$', '$x<3$', '$-3<x<1$'],
    answer: 'A',
    explain:
      '令 $y=0$ 得 $x^2-2x-3=0$，即 $(x-3)(x+1)=0$，与 $x$ 轴交于 $x=-1$、$x=3$。开口向上，所以 $y<0$ 的区间在两根之间：$-1<x<3$。易错点是不画草图，把区间写成两根之外。',
    tags: ['计算'],
  },
  {
    id: 'x-j-quad-fn-4',
    node: 'j-quad-fn',
    type: 'single',
    level: 4,
    stem: '已知抛物线 $y=ax^2+bx+c$ 经过点 $(0,3)$，且当 $x=1$ 时取得最大值 $4$，则 $a+b+c$ 的值为（ ）',
    options: ['$4$', '$3$', '$2$', '$5$'],
    answer: 'A',
    explain:
      '最大值在顶点处取得，设 $y=a(x-1)^2+4$。代入 $(0,3)$：$3=a+4$，得 $a=-1$，所以 $y=-(x-1)^2+4=-x^2+2x+3$。因此 $a+b+c=-1+2+3=4$。易错点是设成 $y=a(x+1)^2+4$，把顶点横坐标的符号弄反。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-triangle 三角形与全等 ─────────────
  {
    id: 'x-j-triangle-1',
    node: 'j-triangle',
    type: 'fill',
    level: 1,
    stem: '三角形的两边长分别为 $3$ 和 $5$，则第三边 $x$ 的取值范围是 ____。',
    answer: '2<x<8',
    explain:
      '三角形任意两边之和大于第三边、任意两边之差小于第三边，所以 $5-3<x<5+3$，即 $2<x<8$。易错点是只写 $x<8$，漏掉差的下界；两个端点都取不到，不能写成 $\\le$。',
    tags: ['概念', '计算'],
  },
  {
    id: 'x-j-triangle-2',
    node: 'j-triangle',
    type: 'judge',
    level: 2,
    stem: '判断：直角三角形中，$30^\\circ$ 角所对的直角边等于斜边的一半。',
    answer: 'T',
    explain:
      '把两个全等的含 $30^\\circ$ 角的直角三角形拼成一个等边三角形，可以证明 $30^\\circ$ 角所对的直角边等于斜边的一半。易错点是记成 $60^\\circ$ 角所对的边；$60^\\circ$ 角所对的直角边是斜边的 $\\frac{\\sqrt{3}}{2}$ 倍。',
    tags: ['概念'],
  },
  {
    id: 'x-j-triangle-3',
    node: 'j-triangle',
    type: 'judge',
    level: 3,
    stem: '判断：等腰三角形的一个内角为 $50^\\circ$，则它的顶角一定是 $80^\\circ$。',
    answer: 'F',
    explain:
      '$50^\\circ$ 可能是顶角，此时顶角就是 $50^\\circ$；也可能是底角，此时顶角 $=180^\\circ-2\\times 50^\\circ=80^\\circ$。所以顶角为 $50^\\circ$ 或 $80^\\circ$，不一定为 $80^\\circ$。易错点是默认已知角是底角，漏掉分类讨论。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-triangle-4',
    node: 'j-triangle',
    type: 'single',
    level: 4,
    stem: '在 $\\triangle ABC$ 中，$AB=AC$，$\\angle A=40^\\circ$，$BD$ 平分 $\\angle ABC$ 交 $AC$ 于点 $D$，则 $\\angle BDC$ 的度数为（ ）',
    options: ['$75^\\circ$', '$70^\\circ$', '$105^\\circ$', '$80^\\circ$'],
    answer: 'A',
    explain:
      '由 $AB=AC$ 得底角 $\\angle ABC=\\angle C=\\frac{180^\\circ-40^\\circ}{2}=70^\\circ$。$BD$ 平分 $\\angle ABC$，所以 $\\angle ABD=35^\\circ$。在 $\\triangle ABD$ 中，$\\angle ADB=180^\\circ-40^\\circ-35^\\circ=105^\\circ$，故 $\\angle BDC=180^\\circ-105^\\circ=75^\\circ$。易错点是求成 $\\angle ABD$ 或忽略邻补角。',
    tags: ['计算'],
  },

  // ───────────── j-similar 勾股定理与相似 ─────────────
  {
    id: 'x-j-similar-1',
    node: 'j-similar',
    also: ['j-triangle'],
    type: 'fill',
    level: 1,
    stem: '在 $\\triangle ABC$ 中，$D$、$E$ 分别是边 $AB$、$AC$ 的中点，若 $DE=4$，则 $BC=$ ____。',
    answer: '8',
    explain:
      '连接三角形两边中点的线段是中位线，它平行于第三边且等于第三边的一半，所以 $BC=2DE=8$。易错点是记成中位线等于第三边的两倍，把关系弄反；画不出图时可在草稿上标出两个中点帮助记忆。',
    tags: ['计算'],
  },
  {
    id: 'x-j-similar-2',
    node: 'j-similar',
    type: 'judge',
    level: 2,
    stem: '判断：两个相似三角形的周长比等于它们的相似比。',
    answer: 'T',
    explain:
      '相似三角形对应边成比例。设相似比为 $k$，则三条边都是另一个三角形的 $k$ 倍，周长也是 $k$ 倍，所以周长比等于相似比。易错点是把它和面积比混淆，面积比等于相似比的平方。',
    tags: ['概念'],
  },
  {
    id: 'x-j-similar-3',
    node: 'j-similar',
    type: 'single',
    level: 3,
    stem: '在 $\\triangle ABC$ 中，点 $D$ 在 $AB$ 上，点 $E$ 在 $AC$ 上，$DE\\parallel BC$，$AD:DB=2:1$，若 $DE=4$，则 $BC$ 的长为（ ）',
    options: ['$6$', '$8$', '$2$', '$12$'],
    answer: 'A',
    explain:
      '由 $DE\\parallel BC$ 得 $\\triangle ADE\\sim\\triangle ABC$，相似比 $=\\frac{AD}{AB}=\\frac{2}{2+1}=\\frac{2}{3}$。所以 $\\frac{DE}{BC}=\\frac{2}{3}$，$BC=4\\times\\frac{3}{2}=6$。易错点是直接把 $AD:DB=2:1$ 当作相似比，忽略对应的边应是 $AD$ 与 $AB$。',
    tags: ['计算', '易错'],
  },
  {
    id: 'x-j-similar-4',
    node: 'j-similar',
    type: 'single',
    level: 4,
    stem: '在 $\\triangle ABC$ 中，$\\angle ACB=90^\\circ$，$CD\\perp AB$ 于点 $D$，若 $AD=4$，$BD=9$，则 $CD$ 的长为（ ）',
    options: ['$6$', '$\\frac{13}{2}$', '$36$', '$\\sqrt{13}$'],
    answer: 'A',
    explain:
      '由 $\\angle ACB=90^\\circ$、$CD\\perp AB$ 可得 $\\triangle ACD\\sim\\triangle CBD$，所以 $\\frac{CD}{AD}=\\frac{BD}{CD}$，即 $CD^2=AD\\cdot BD=4\\times 9=36$，$CD=6$。易错点是把 $CD$ 当成 $AD$ 与 $BD$ 的差或和直接加减，或用错对应边。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-circle 圆的性质 ─────────────
  {
    id: 'x-j-circle-1',
    node: 'j-circle',
    type: 'fill',
    level: 1,
    stem: '半径为 $5$ 的圆中，最长的弦长为 ____。',
    answer: '10',
    explain:
      '直径是圆中最长的弦，半径 $5$ 的圆直径为 $10$，所以最长弦长为 $10$。易错点是写 $5$，把半径当成了弦；弦的两个端点都在圆上，经过圆心的弦最长，长度恰好是直径。',
    tags: ['概念'],
  },
  {
    id: 'x-j-circle-2',
    node: 'j-circle',
    type: 'judge',
    level: 2,
    stem: '判断：平分弦的直径垂直于这条弦。',
    answer: 'F',
    explain:
      '垂径定理说的是「垂直于弦的直径平分弦」。反过来，若被平分的弦恰好是直径，另一条直径与它不一定垂直；只有被平分的弦不是直径时，结论才成立。易错点是忽略「弦不能是直径」这个前提。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-circle-3',
    node: 'j-circle',
    type: 'judge',
    level: 3,
    stem: '判断：在半径为 $4$ 的圆中，圆心角为 $90^\\circ$ 的弦长为 $4\\sqrt{2}$。',
    answer: 'T',
    explain:
      '设圆心为 $O$、弦为 $AB$，则 $OA=OB=4$，$\\angle AOB=90^\\circ$。由勾股定理 $AB=\\sqrt{OA^2+OB^2}=\\sqrt{16+16}=4\\sqrt{2}$。易错点是误用弧长公式，或以为弦长等于半径的两倍；圆心角 $90^\\circ$ 时弦长是半径的 $\\sqrt{2}$ 倍。',
    tags: ['计算'],
  },
  {
    id: 'x-j-circle-4',
    node: 'j-circle',
    type: 'single',
    level: 4,
    stem: '四边形 $ABCD$ 内接于圆，且 $\\angle A:\\angle B:\\angle C=2:3:4$，则 $\\angle D$ 的度数为（ ）',
    options: ['$90^\\circ$', '$60^\\circ$', '$120^\\circ$', '$100^\\circ$'],
    answer: 'A',
    explain:
      '圆内接四边形对角互补，$\\angle A+\\angle C=180^\\circ$。设三个角为 $2k,3k,4k$，则 $2k+4k=180^\\circ$，得 $k=30^\\circ$，所以 $\\angle B=90^\\circ$，$\\angle D=180^\\circ-\\angle B=90^\\circ$。易错点是只算出 $\\angle A$ 与 $\\angle C$ 就停笔，忘了利用 $\\angle B$ 求对角。',
    tags: ['计算'],
  },

  // ───────────── j-trig-ratio 锐角三角函数 ─────────────
  {
    id: 'x-j-trig-ratio-1',
    node: 'j-trig-ratio',
    type: 'fill',
    level: 1,
    stem: '计算 $\\sin 30^\\circ+\\cos 60^\\circ=$ ____。',
    answer: '1',
    explain:
      '$\\sin 30^\\circ=\\frac{1}{2}$，$\\cos 60^\\circ=\\frac{1}{2}$，相加得 $1$。易错点是记错特殊角的函数值，把 $\\cos 60^\\circ$ 写成 $\\frac{\\sqrt{3}}{2}$；$30^\\circ$ 与 $60^\\circ$ 的正余弦值要对照着记。',
    tags: ['计算'],
  },
  {
    id: 'x-j-trig-ratio-2',
    node: 'j-trig-ratio',
    type: 'judge',
    level: 2,
    stem: '判断：在直角三角形 $ABC$ 中，$\\angle C=90^\\circ$，若 $\\angle A=45^\\circ$，则 $\\sin A=\\cos A$。',
    answer: 'T',
    explain:
      '$\\angle A=45^\\circ$ 时 $\\angle B=45^\\circ$，两条直角边相等。$\\sin A$ 与 $\\cos A$ 都是某条直角边与斜边的比，而两直角边相等，所以二者相等，都等于 $\\frac{\\sqrt{2}}{2}$。易错点是以为 $45^\\circ$ 时正弦、余弦不相等。',
    tags: ['概念'],
  },
  {
    id: 'x-j-trig-ratio-3',
    node: 'j-trig-ratio',
    type: 'single',
    level: 3,
    stem: '在直角三角形 $ABC$ 中，$\\angle C=90^\\circ$，若 $\\sin A=\\frac{3}{5}$，则 $\\tan A$ 的值为（ ）',
    options: ['$\\frac{3}{4}$', '$\\frac{4}{3}$', '$\\frac{3}{5}$', '$\\frac{4}{5}$'],
    answer: 'A',
    explain:
      '由 $\\sin A=\\frac{3}{5}$，可设 $\\angle A$ 的对边为 $3k$、斜边为 $5k$，由勾股定理邻边为 $4k$，所以 $\\tan A=\\frac{3k}{4k}=\\frac{3}{4}$。易错点是写成 $\\frac{4}{3}$，那是邻边比对边，恰好是 $\\tan A$ 的倒数。',
    tags: ['计算'],
  },
  {
    id: 'x-j-trig-ratio-4',
    node: 'j-trig-ratio',
    type: 'single',
    level: 4,
    stem: '在直角三角形 $ABC$ 中，$\\angle C=90^\\circ$，$\\tan A=2$，$AC=3$，则 $AB$ 的长为（ ）',
    options: ['$3\\sqrt{5}$', '$6$', '$\\sqrt{5}$', '$9$'],
    answer: 'A',
    explain:
      '$\\tan A=\\frac{BC}{AC}=\\frac{BC}{3}=2$，所以 $BC=6$。再由勾股定理 $AB=\\sqrt{AC^2+BC^2}=\\sqrt{9+36}=\\sqrt{45}=3\\sqrt{5}$。易错点是求出 $BC=6$ 就当作答案，或把 $\\tan A$ 写成 $\\frac{AC}{BC}$。',
    tags: ['计算', '易错'],
  },

  // ───────────── j-stat 数据分析与概率初步 ─────────────
  {
    id: 'x-j-stat-1',
    node: 'j-stat',
    type: 'fill',
    level: 1,
    stem: '一组数据 $2,3,3,5,7$ 的平均数是 ____。',
    answer: '4',
    explain:
      '平均数等于所有数据之和除以数据个数：$(2+3+3+5+7)\\div 5=20\\div 5=4$。易错点是数错数据个数（这里是 $5$ 个），或把出现两次的 $3$ 只算一次；求和时每个数据都要计入。',
    tags: ['计算'],
  },
  {
    id: 'x-j-stat-2',
    node: 'j-stat',
    type: 'judge',
    level: 2,
    stem: '判断：一组数据的众数一定只有一个。',
    answer: 'F',
    explain:
      '众数是出现次数最多的数据，可以有多个。例如 $1,2,2,3,3$ 中 $2$ 和 $3$ 都出现两次，众数有两个。易错点是看到「最多」就以为唯一；众数只看出现次数，不看数据的大小。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-j-stat-3',
    node: 'j-stat',
    type: 'judge',
    level: 3,
    stem: '判断：若一组数据的平均数为 $6$，则把这组数据中的每个数都加上 $2$ 后，新数据的平均数为 $8$。',
    answer: 'T',
    explain:
      '设原数据为 $x_1,x_2,\\dots,x_n$，平均数为 $6$，则总和为 $6n$。每个数加 $2$ 后总和为 $6n+2n=8n$，所以新平均数为 $8$。易错点是以为平均数不变，或以为每个数乘 $2$ 才是这个结论。',
    tags: ['概念', '计算'],
  },
  {
    id: 'x-j-stat-4',
    node: 'j-stat',
    type: 'single',
    level: 4,
    stem: '已知数据 $1,2,3,x,5$ 的平均数是 $3$，则这组数据的方差是（ ）',
    options: ['$2$', '$10$', '$1.5$', '$2.5$'],
    answer: 'A',
    explain:
      '由平均数得 $(1+2+3+x+5)\\div 5=3$，解得 $x=4$。五个数与平均数 $3$ 的差为 $-2,-1,0,1,2$，平方和为 $10$，方差 $=\\frac{10}{5}=2$。易错点是求出 $x$ 就停笔，或忘记除以数据个数。',
    tags: ['计算'],
  },

  // ───────────── j-word 初中应用题 ─────────────
  {
    id: 'x-j-word-1',
    node: 'j-word',
    type: 'fill',
    level: 1,
    stem: '一件商品进价 $100$ 元，先提价 $20\\%$，则提价后的售价为 ____ 元。',
    answer: '120',
    explain:
      '提价 $20\\%$ 是在进价基础上增加 $100\\times 20\\%=20$ 元，所以售价为 $100+20=120$ 元。也可直接算 $100\\times(1+20\\%)=120$。易错点是拿 $100\\times 20\\%=20$ 当作售价，忘记加上原价。',
    tags: ['应用'],
  },
  {
    id: 'x-j-word-2',
    node: 'j-word',
    type: 'judge',
    level: 2,
    stem: '判断：甲、乙两人从相距 $20$ 千米的两地同时出发相向而行，速度分别为 $4$ 千米/时和 $6$ 千米/时，$2$ 小时后两人相遇。',
    answer: 'T',
    explain:
      '相向而行时，两人接近的速度是速度和 $4+6=10$ 千米/时，$2$ 小时共接近 $10\\times 2=20$ 千米，正好等于两地距离，所以相遇。易错点是只用一个速度乘时间，或把「相向」与「同向」的模型搞混。',
    tags: ['应用'],
  },
  {
    id: 'x-j-word-3',
    node: 'j-word',
    type: 'judge',
    level: 3,
    stem: '判断：某商品进价 $80$ 元，标价 $120$ 元，按标价打八折出售时，利润率为 $20\\%$。',
    answer: 'T',
    explain:
      '打八折后售价 $=120\\times 0.8=96$ 元，利润 $=96-80=16$ 元，利润率 $=\\frac{16}{80}=20\\%$。易错点是拿折扣后的售价直接减标价，或把利润率的分母写成售价 $96$；初中阶段利润率统一以进价为分母。',
    tags: ['应用'],
  },
  {
    id: 'x-j-word-4',
    node: 'j-word',
    also: ['j-linear-eq'],
    type: 'single',
    level: 4,
    stem: '某人从家到学校，若每分钟走 $60$ 米，会迟到 $5$ 分钟；若每分钟走 $80$ 米，会提前 $3$ 分钟。则家到学校的距离为（ ）',
    options: ['$1920$ 米', '$1800$ 米', '$2000$ 米', '$1600$ 米'],
    answer: 'A',
    explain:
      '设到上课还有 $x$ 分钟。按 $60$ 米/分走，用时 $x+5$；按 $80$ 米/分走，用时 $x-3$。路程相等：$60(x+5)=80(x-3)$，解得 $x=27$，路程 $=60\\times 32=1920$ 米。易错点是「迟到」「提前」的加减方向弄反。',
    tags: ['应用', '易错'],
  },
];
