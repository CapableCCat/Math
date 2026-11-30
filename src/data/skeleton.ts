import type { BranchId, SkeletonNode, Stage } from './types';

const n = (
  id: string,
  title: string,
  stage: Stage,
  branch: BranchId,
  prereqs: string[],
  difficulty: 1 | 2 | 3 | 4 | 5,
  extra: Partial<SkeletonNode> = {},
): SkeletonNode => ({
  id,
  title,
  stage,
  branch,
  prereqs,
  difficulty,
  line: 'core',
  ...extra,
});

/**
 * 知识树骨架：97 个节点，只声明「谁依赖谁」。
 * 主干（core）是一条从数数走到微积分的连续链路；
 * 支线（branch）是数论、公考数量关系这类专题。
 */
export const SKELETON: SkeletonNode[] = [
  // ───────────── 小学 ─────────────
  n('p-count', '数的认识与数位', 'primary', 'number', [], 1),
  n('p-add', '加法与减法', 'primary', 'number', ['p-count'], 1),
  n('p-mul', '乘法与除法', 'primary', 'number', ['p-add'], 1),
  n('p-order', '混合运算与运算定律', 'primary', 'number', ['p-mul'], 1),
  n('p-frac', '分数的意义与性质', 'primary', 'number', ['p-mul', 'p-count'], 2),
  n('p-frac-op', '分数的四则运算', 'primary', 'number', ['p-frac', 'p-order'], 2),
  n('p-dec', '小数及其运算', 'primary', 'number', ['p-frac'], 1),
  n('p-unit', '量与计量单位', 'primary', 'number', ['p-count'], 1),
  n('p-ratio', '比与比例', 'primary', 'number', ['p-frac-op'], 2),
  n('p-percent', '百分数', 'primary', 'number', ['p-dec', 'p-ratio'], 2),
  n('p-word', '小学典型应用题', 'primary', 'number', ['p-order', 'p-ratio'], 2),
  n('p-eq-simple', '用字母表示数与简易方程', 'primary', 'algebra', ['p-order'], 2),
  n('p-geo-basic', '图形认识与周长', 'primary', 'geometry', ['p-count'], 1),
  n('p-area', '面积与体积', 'primary', 'geometry', ['p-geo-basic', 'p-mul'], 2),
  n('p-stat-basic', '统计初步', 'primary', 'stat', ['p-add'], 1),

  // ───────────── 初中 ─────────────
  n('j-rational', '有理数与实数', 'junior', 'number', ['p-add', 'p-mul'], 2),
  n('j-power', '幂的运算与科学记数法', 'junior', 'number', ['j-rational'], 2),
  n('j-algebra-expr', '整式及其运算', 'junior', 'algebra', ['j-power'], 2),
  n('j-factor', '因式分解', 'junior', 'algebra', ['j-algebra-expr'], 3),
  n('j-frac-expr', '分式', 'junior', 'algebra', ['j-factor'], 3),
  n('j-radical', '二次根式', 'junior', 'algebra', ['j-power'], 3),
  n('j-linear-eq', '一元一次方程', 'junior', 'algebra', ['j-rational', 'p-eq-simple'], 2),
  n('j-system', '二元一次方程组', 'junior', 'algebra', ['j-linear-eq'], 2),
  n('j-ineq', '一元一次不等式（组）', 'junior', 'algebra', ['j-linear-eq'], 2),
  n('j-quad-eq', '一元二次方程', 'junior', 'algebra', ['j-factor', 'j-linear-eq'], 3),
  n('j-function', '函数的概念与表示', 'junior', 'function', ['j-linear-eq'], 3),
  n('j-linear-fn', '一次函数', 'junior', 'function', ['j-function', 'j-system'], 2),
  n('j-inverse-fn', '反比例函数', 'junior', 'function', ['j-function', 'j-frac-expr'], 3),
  n('j-quad-fn', '二次函数', 'junior', 'function', ['j-quad-eq', 'j-function'], 3),
  n('j-triangle', '三角形与全等', 'junior', 'geometry', ['p-geo-basic'], 2),
  n('j-similar', '勾股定理与相似', 'junior', 'geometry', ['j-triangle', 'j-radical'], 3),
  n('j-circle', '圆的性质', 'junior', 'geometry', ['j-triangle', 'j-similar'], 3),
  n('j-trig-ratio', '锐角三角函数', 'junior', 'geometry', ['j-similar'], 3),
  n('j-stat', '数据分析与概率初步', 'junior', 'stat', ['p-stat-basic'], 2),
  n('j-word', '初中应用题（行程/工程/利润）', 'junior', 'algebra', ['j-system', 'j-quad-eq'], 3),

  // ───────────── 高中 ─────────────
  n('s-set', '集合与常用逻辑用语', 'senior', 'algebra', [], 2),
  n('s-ineq', '一元二次不等式与基本不等式', 'senior', 'algebra', ['j-quad-eq', 'j-ineq'], 3),
  n('s-fn-prop', '函数性质：单调、奇偶、周期、对称', 'senior', 'function', ['j-function'], 3),
  n('s-exp-log', '指数函数与对数函数', 'senior', 'function', ['s-fn-prop', 'j-power'], 3),
  n('s-sequence', '数列：等差与等比', 'senior', 'algebra', ['s-fn-prop', 'j-quad-eq'], 3),
  n('s-trig', '三角函数与三角恒等变换', 'senior', 'function', ['j-trig-ratio', 's-fn-prop'], 4),
  n('s-vector', '平面向量', 'senior', 'geometry', ['j-similar', 'j-trig-ratio'], 3),
  n('s-solid', '立体几何', 'senior', 'geometry', ['j-triangle', 's-vector'], 4),
  n('s-line-circle', '直线与圆的方程', 'senior', 'geometry', ['j-linear-fn', 'j-circle', 's-vector'], 3),
  n('s-conic', '圆锥曲线', 'senior', 'geometry', ['s-line-circle', 'j-quad-fn'], 5),
  n('s-deriv-intro', '导数的概念与应用', 'senior', 'calculus', ['s-fn-prop', 'j-quad-fn'], 4),
  n('s-counting', '计数原理与二项式定理', 'senior', 'counting', ['s-set', 'j-algebra-expr'], 3),
  n('s-prob', '概率与离散型随机变量', 'senior', 'stat', ['s-counting', 'j-stat'], 3),
  n('s-complex', '复数', 'senior', 'number', ['j-radical', 's-vector'], 3),

  // ───────────── 大学 · 微积分 ─────────────
  n('c-fn-limit', '函数与极限', 'college', 'calculus', ['s-fn-prop', 's-exp-log'], 3, { exams: ['数一', '数二', '数三'] }),
  n('c-limit-calc', '极限的计算', 'college', 'calculus', ['c-fn-limit', 's-exp-log', 's-deriv-intro'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-continuity', '连续性与间断点', 'college', 'calculus', ['c-limit-calc'], 3, { exams: ['数一', '数二', '数三'] }),
  n('c-deriv-def', '导数与微分的概念', 'college', 'calculus', ['c-continuity'], 3, { exams: ['数一', '数二', '数三'] }),
  n('c-deriv-rules', '求导法则与高阶导数', 'college', 'calculus', ['c-deriv-def', 's-deriv-intro'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-mvt', '微分中值定理', 'college', 'calculus', ['c-deriv-rules'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-monotone', '单调性、极值与最值', 'college', 'calculus', ['c-mvt'], 3, { exams: ['数一', '数二', '数三'] }),
  n('c-concavity', '凹凸性与函数作图', 'college', 'calculus', ['c-monotone'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-taylor', '泰勒公式', 'college', 'calculus', ['c-mvt', 'c-monotone'], 5, { exams: ['数一', '数二', '数三'] }),
  n('c-indef-int', '不定积分', 'college', 'calculus', ['c-deriv-rules'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-def-int', '定积分与微积分基本定理', 'college', 'calculus', ['c-indef-int', 'c-mvt'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-int-app', '定积分的应用', 'college', 'calculus', ['c-def-int'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-improper', '反常积分', 'college', 'calculus', ['c-def-int', 'c-limit-calc'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-ode', '一阶微分方程', 'college', 'calculus', ['c-indef-int', 'c-def-int'], 4, { exams: ['数一', '数二', '数三'] }),
  n('c-vector-geo', '空间解析几何', 'college', 'geometry', ['s-vector', 's-solid'], 4, { exams: ['数一'] }),
  n('c-multi', '多元函数与偏导数', 'college', 'calculus', ['c-deriv-rules', 'c-def-int'], 5, { exams: ['数一', '数二', '数三'] }),
  n('c-double-int', '二重积分', 'college', 'calculus', ['c-multi', 'c-int-app'], 5, { exams: ['数一', '数二', '数三'] }),
  n('c-series', '无穷级数', 'college', 'calculus', ['c-limit-calc', 'c-taylor'], 5, { exams: ['数一', '数三'] }),
  n('c-vector-int', '曲线积分与曲面积分', 'college', 'calculus', ['c-double-int', 'c-vector-geo'], 5, { exams: ['数一'] }),

  // ───────────── 线性代数 ─────────────
  n('l-det', '行列式', 'college', 'linear', ['j-system', 's-vector'], 4, { exams: ['数一', '数二', '数三'] }),
  n('l-matrix', '矩阵及其运算', 'college', 'linear', ['l-det'], 4, { exams: ['数一', '数二', '数三'] }),
  n('l-vector-group', '向量组与秩', 'college', 'linear', ['l-matrix'], 4, { exams: ['数一', '数二', '数三'] }),
  n('l-system', '线性方程组', 'college', 'linear', ['l-vector-group', 'l-det'], 4, { exams: ['数一', '数二', '数三'] }),
  n('l-eigen', '特征值与特征向量', 'college', 'linear', ['l-system', 'l-det'], 5, { exams: ['数一', '数二', '数三'] }),
  n('l-quadform', '二次型', 'college', 'linear', ['l-eigen'], 5, { exams: ['数一', '数三'] }),

  // ───────────── 概率论 ─────────────
  n('pb-event', '随机事件与概率', 'college', 'prob', ['s-prob', 's-counting'], 3, { exams: ['数一', '数三'] }),
  n('pb-rv', '一维随机变量及其分布', 'college', 'prob', ['pb-event', 'c-def-int'], 4, { exams: ['数一', '数三'] }),
  n('pb-dist', '常见分布', 'college', 'prob', ['pb-rv', 'c-improper'], 4, { exams: ['数一', '数三'] }),
  n('pb-2d', '二维随机变量', 'college', 'prob', ['pb-rv', 'c-double-int'], 5, { exams: ['数一', '数三'] }),
  n('pb-expect', '随机变量的数字特征', 'college', 'prob', ['pb-dist', 'pb-2d'], 4, { exams: ['数一', '数三'] }),
  n('pb-lln', '大数定律与中心极限定理', 'college', 'prob', ['pb-expect'], 4, { exams: ['数一', '数三'] }),
  n('pb-stat', '数理统计初步', 'college', 'prob', ['pb-dist', 'pb-lln'], 5, { exams: ['数一', '数三'] }),

  // ───────────── 公考 · 数量关系 ─────────────
  n('g-numerical', '数字特性与整除', 'exam', 'gongkao', ['j-rational', 'p-mul'], 2, { line: 'branch', exams: ['公考'] }),
  n('g-engineering', '工程问题', 'exam', 'gongkao', ['p-ratio', 'j-linear-eq'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-travel', '行程问题', 'exam', 'gongkao', ['p-ratio', 'j-linear-eq'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-profit', '利润与折扣', 'exam', 'gongkao', ['p-percent', 'j-linear-eq'], 2, { line: 'branch', exams: ['公考'] }),
  n('g-concentration', '浓度问题', 'exam', 'gongkao', ['p-percent', 'p-frac-op'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-ratio-cross', '比例法与十字交叉', 'exam', 'gongkao', ['p-ratio', 'g-concentration'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-equation', '方程与不定方程', 'exam', 'gongkao', ['g-numerical', 'j-system'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-perm', '排列组合与概率', 'exam', 'gongkao', ['s-counting', 's-prob'], 4, { line: 'branch', exams: ['公考'] }),
  n('g-extremum', '最值、容斥与抽屉原理', 'exam', 'gongkao', ['s-counting', 's-set'], 4, { line: 'branch', exams: ['公考'] }),
  n('g-geometry', '几何量计算', 'exam', 'gongkao', ['j-similar', 'p-area'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-sequence', '数列与周期问题', 'exam', 'gongkao', ['s-sequence'], 3, { line: 'branch', exams: ['公考'] }),
  n('g-cow', '牛吃草与工程变式', 'exam', 'gongkao', ['g-engineering'], 4, { line: 'branch', exams: ['公考'] }),

  // ───────────── 拓展 · 数论 ─────────────
  n('n-divisibility', '整除与因数倍数', 'extra', 'counting', ['p-mul', 'p-count'], 2, { line: 'branch', exams: ['公考'] }),
  n('n-prime', '质数与分解质因数', 'extra', 'counting', ['n-divisibility'], 3, { line: 'branch', exams: ['公考'] }),
  n('n-gcd', '最大公因数与最小公倍数', 'extra', 'counting', ['n-prime'], 3, { line: 'branch', exams: ['公考'] }),
  n('n-congruence', '余数与同余', 'extra', 'counting', ['n-divisibility', 'n-gcd'], 4, { line: 'branch', exams: ['公考'] }),
];
