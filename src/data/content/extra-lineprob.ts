import type { Question } from '../types';

export const content: Record<string, never> = {};

export const questions: Question[] = [
  // ---------- l-det ----------
  {
    id: 'x-l-det-1',
    node: 'l-det',
    type: 'judge',
    level: 1,
    stem: '若 $n$ 阶行列式（$n\\ge2$）中有两行元素对应成比例，则该行列式的值为 $0$。',
    answer: 'T',
    explain:
      '由行列式的性质，把一行乘以适当的数再加到另一行上，行列式的值不变。两行成比例时，用其中一行消去另一行，就会造出一行全为 $0$，而含零行的行列式为 $0$。若比例系数为 $0$，说明有一行本身就是零行，结论同样成立。',
    hint: '把成比例的两行相减，试探能不能造出零行。',
    tags: ['概念'],
  },
  {
    id: 'x-l-det-2',
    node: 'l-det',
    type: 'fill',
    level: 2,
    stem: '上三角行列式 $D=\\begin{vmatrix}2&1&3\\\\0&4&5\\\\0&0&6\\end{vmatrix}$ 的值为 ___。',
    answer: '48',
    explain:
      '上三角行列式等于主对角线元素之积，直接算 $2\\times4\\times6=48$。若按第一行硬展开，第二、三项都含零因子，也能得到 $2\\times(4\\times6)-0+0=48$，结果一致，但利用三角结构可以省掉绝大部分计算。',
    hint: '上三角行列式只看主对角线。',
    tags: ['计算'],
  },
  {
    id: 'x-l-det-3',
    node: 'l-det',
    type: 'single',
    level: 3,
    stem: '计算四阶行列式 $D=\\begin{vmatrix}1&2&0&0\\\\3&4&0&0\\\\0&0&2&1\\\\0&0&1&3\\end{vmatrix}$ 的值。',
    options: ['$-10$', '$10$', '$-2$', '$5$'],
    answer: 'A',
    explain:
      '这是分块对角行列式，按拉普拉斯展开可拆成两个二阶行列式之积：左上块 $1\\times4-2\\times3=-2$，右下块 $2\\times3-1\\times1=5$，相乘得 $-10$。只算左上块得到 $-2$ 是漏掉了右下块，把符号丢掉则会得到 $10$。',
    hint: '利用分块对角结构，拆成两个二阶行列式相乘。',
    tags: ['计算'],
  },
  {
    id: 'x-l-det-4',
    node: 'l-det',
    type: 'single',
    level: 4,
    stem: '计算四阶行列式 $D=\\begin{vmatrix}2&1&0&0\\\\1&2&1&0\\\\0&1&2&1\\\\0&0&1&2\\end{vmatrix}$ 的值。',
    options: ['$4$', '$6$', '$3$', '$5$'],
    answer: 'D',
    explain:
      '按第一行展开得 $D=2A-B$，其中 $A$ 是划掉首行首列后的三阶行列式，值为 $4$；$B$ 是划掉首行第二列后的三阶行列式，值为 $3$。所以 $D=2\\times4-3=5$。常见错误是漏掉第二项的负号，或把三阶子式直接当成对角线乘积 $4$ 和 $2$。',
    hint: '按第一行展开，把四阶化成两个三阶行列式。',
    tags: ['计算'],
  },

  // ---------- l-matrix ----------
  {
    id: 'x-l-matrix-1',
    node: 'l-matrix',
    type: 'judge',
    level: 1,
    stem: '对任意同阶方阵 $A,B$，都有 $(A+B)^{2}=A^{2}+2AB+B^{2}$。',
    answer: 'F',
    explain:
      '展开时中间两项是 $AB+BA$，只有当 $AB=BA$ 时才能合并成 $2AB$。矩阵乘法一般不可交换，取 $A$ 为交换两行的矩阵、$B$ 为对角矩阵就能看到 $AB\\ne BA$，所以这个公式一般不成立，要写成 $A^{2}+AB+BA+B^{2}$。',
    hint: '想想 $AB$ 与 $BA$ 是否一定相等。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-l-matrix-2',
    node: 'l-matrix',
    type: 'fill',
    level: 2,
    stem: '设 $A=\\begin{pmatrix}0&1\\\\1&0\\end{pmatrix}$，则 $A^{2024}$ 的第 1 行第 1 列元素为 ___。',
    answer: '1',
    explain:
      '先算低次幂：$A^{2}=\\begin{pmatrix}1&0\\\\0&1\\end{pmatrix}=E$，所以 $A$ 的偶次幂都等于 $E$，奇次幂都等于 $A$。$2024$ 是偶数，故 $A^{2024}=E$，第 1 行第 1 列元素为 $1$。看到大指数不要硬乘，先找周期。',
    hint: '先算 $A^{2}$，看它有什么特殊结构。',
    tags: ['计算'],
  },
  {
    id: 'x-l-matrix-3',
    node: 'l-matrix',
    type: 'single',
    level: 3,
    stem: '设 $A$ 为方阵，且 $A^{2}=A$，则 $(A-E)^{2}$ 等于（　）。',
    options: ['$E$', '$A-E$', '$E-A$', '$A$'],
    answer: 'C',
    explain:
      '直接展开：$(A-E)^{2}=A^{2}-AE-EA+E^{2}=A-A-A+E=E-A$，其中用到 $AE=EA=A$ 与 $A^{2}=A$。漏掉交叉项 $-2A$ 会误选 $E$，把符号写反则得到 $A-E$，所以展开后务必同类项合并。',
    hint: '按多项式乘法展开，再用 $A^{2}=A$ 化简。',
    tags: ['计算'],
  },
  {
    id: 'x-l-matrix-4',
    node: 'l-matrix',
    type: 'single',
    level: 4,
    stem: '设方阵 $A$ 满足 $A^{2}-3A+2E=0$，则 $A^{-1}$ 等于（　）。',
    options: [
      '$\\frac{1}{2}(3E-A)$',
      '$\\frac{1}{2}(A-3E)$',
      '$3E-A$',
      '$A-3E$',
    ],
    answer: 'A',
    explain:
      '把等式改写成 $A(3E-A)=2E$，两边除以 $2$ 得 $A\\cdot\\frac{1}{2}(3E-A)=E$，所以逆矩阵是 $\\frac{1}{2}(3E-A)$。常见错误是移项时把 $2E$ 的因子丢掉，得到 $3E-A$，代回只能得到 $2E$ 而不是 $E$，可据此排除。',
    hint: '把常数项移到右边，再提公因式 $A$。',
    tags: ['计算', '易错'],
  },

  // ---------- l-vector-group ----------
  {
    id: 'x-l-vector-group-1',
    node: 'l-vector-group',
    type: 'judge',
    level: 2,
    stem: '在 $n$ 维向量空间中，任意 $n+1$ 个向量一定线性相关。',
    answer: 'T',
    explain:
      '把这 $n+1$ 个向量作为列排成 $n\\times(n+1)$ 矩阵，它的秩至多为行数 $n$，小于向量个数，所以必存在不全为零的系数使线性组合等于零。直观地说，向量个数超过维数就「装不下」，一定线性相关。',
    hint: '用矩阵的秩与向量个数的关系。',
    tags: ['概念'],
  },
  {
    id: 'x-l-vector-group-2',
    node: 'l-vector-group',
    type: 'fill',
    level: 2,
    stem: '向量组 $\\alpha_1=(1,-1,2)$，$\\alpha_2=(2,-2,4)$，$\\alpha_3=(1,1,0)$ 的秩为 ___。',
    answer: '2',
    explain:
      '注意 $\\alpha_2=2\\alpha_1$，所以 $\\alpha_1,\\alpha_2$ 只贡献一个线性无关向量；而 $\\alpha_3=(1,1,0)$ 与 $\\alpha_1$ 不成比例，两者线性无关。故最大无关组含 2 个向量，秩为 $2$。只数向量个数得到 $3$ 是没先检查比例关系。',
    hint: '先找有没有向量能被其他向量线性表示。',
    tags: ['计算'],
  },
  {
    id: 'x-l-vector-group-3',
    node: 'l-vector-group',
    type: 'single',
    level: 3,
    stem: '设 $\\alpha_1,\\alpha_2,\\alpha_3$ 线性无关，则下列向量组中线性无关的是（　）。',
    options: [
      '$\\alpha_1-\\alpha_2,\\ \\alpha_2-\\alpha_3,\\ \\alpha_3-\\alpha_1$',
      '$\\alpha_1+\\alpha_2,\\ \\alpha_2+\\alpha_3,\\ \\alpha_3+\\alpha_1$',
      '$\\alpha_1+\\alpha_2,\\ \\alpha_2+\\alpha_3,\\ \\alpha_1+2\\alpha_2+\\alpha_3$',
      '$\\alpha_1+\\alpha_2,\\ \\alpha_1-\\alpha_2,\\ 2\\alpha_1$',
    ],
    answer: 'B',
    explain:
      '把候选向量写成 $\\alpha_1,\\alpha_2,\\alpha_3$ 的系数向量，再算系数矩阵的行列式。选项 B 的系数矩阵行列式为 $2\\ne0$，故线性无关。A 中三项相加为零，C 中第三个等于前两个之和，D 中 $2\\alpha_1$ 等于前两个之和，三者都线性相关。',
    hint: '把每个候选向量换成系数向量，用行列式判断。',
    tags: ['计算', '概念'],
  },
  {
    id: 'x-l-vector-group-4',
    node: 'l-vector-group',
    type: 'judge',
    level: 4,
    stem: '对任意同型矩阵 $A,B$，都有 $r(A+B)=r(A)+r(B)$。',
    answer: 'F',
    explain:
      '秩满足次可加性 $r(A+B)\\le r(A)+r(B)$，但等号一般取不到。取 $A=E$、$B=-E$，左边 $r(0)=0$，右边 $r(E)+r(-E)=2$，一个反例即可否定。把「秩的和」与「和的秩」混为一谈是常见错误，只有 $A,B$ 的列空间互不相交时才可能取等。',
    hint: '用 $A$ 与 $-A$ 造一个反例。',
    tags: ['概念', '易错'],
  },

  // ---------- l-system ----------
  {
    id: 'x-l-system-1',
    node: 'l-system',
    type: 'judge',
    level: 2,
    stem: '设 $A$ 为 $m\\times n$ 矩阵，且 $m<n$，则齐次线性方程组 $Ax=0$ 一定有非零解。',
    answer: 'T',
    explain:
      '齐次方程组总有零解，是否存在非零解取决于自由变量的个数。未知数有 $n$ 个，而 $r(A)\\le m<n$，所以 $n-r(A)>0$，至少有一个自由变量，解不唯一，从而一定存在非零解。这也说明列数多于行数时列向量必线性相关。',
    hint: '看 $n-r(A)$ 是否大于零。',
    tags: ['概念'],
  },
  {
    id: 'x-l-system-2',
    node: 'l-system',
    type: 'fill',
    level: 2,
    stem: '已知线性方程组 $\\begin{cases}x_1+2x_2=5\\\\3x_1-x_2=1\\end{cases}$，则 $x_1+x_2=$ ___。',
    answer: '3',
    explain:
      '由第二个方程得 $x_2=3x_1-1$，代入第一个方程得 $x_1+2(3x_1-1)=5$，即 $7x_1=7$，$x_1=1$。于是 $x_2=2$，$x_1+x_2=3$。把两个方程直接相加只会得到 $4x_1+x_2=6$，不能直接得到所求，必须先把解求出来再验证。',
    hint: '先解出 $x_1$，再代回求 $x_2$。',
    tags: ['计算'],
  },
  {
    id: 'x-l-system-3',
    node: 'l-system',
    type: 'single',
    level: 3,
    stem: '设线性方程组 $\\begin{cases}x_1+x_2+x_3=1\\\\x_1+2x_2+3x_3=2\\\\x_1+4x_2+\\lambda x_3=3\\end{cases}$ 有唯一解，则 $\\lambda$ 应满足（　）。',
    options: ['$\\lambda=7$', '$\\lambda\\ne7$', '$\\lambda\\ne1$', '任意实数'],
    answer: 'B',
    explain:
      '用第二、三行分别减第一行，得系数行列式 $\\begin{vmatrix}1&1&1\\\\0&1&2\\\\0&3&\\lambda-1\\end{vmatrix}=\\lambda-7$。有唯一解当且仅当系数行列式非零，即 $\\lambda\\ne7$。当 $\\lambda=7$ 时第三行会被消成 $(0,0,0\\mid-1)$，方程组无解。',
    hint: '先算系数矩阵的行列式，判据是行列式非零。',
    tags: ['计算'],
  },
  {
    id: 'x-l-system-4',
    node: 'l-system',
    type: 'judge',
    level: 4,
    stem: '设 $A$ 为 $3\\times4$ 矩阵，且 $r(A)=3$，则对任意三维列向量 $b$，方程组 $Ax=b$ 都有唯一解。',
    answer: 'F',
    explain:
      '行满秩保证 $b$ 一定能被 $A$ 的列向量线性表示，所以对任意 $b$ 都有解；但未知数有 $4$ 个而 $r(A)=3$，自由变量有 $4-3=1$ 个，所以解不唯一。把「有解」与「唯一解」混为一谈是本题最典型的错误，唯一解还要求秩等于未知数个数。',
    hint: '先判断有没有解，再比较秩与未知数个数。',
    tags: ['概念', '易错'],
  },

  // ---------- l-eigen ----------
  {
    id: 'x-l-eigen-1',
    node: 'l-eigen',
    type: 'judge',
    level: 2,
    stem: '属于不同特征值的特征向量一定线性无关。',
    answer: 'T',
    explain:
      '设 $A\\xi_1=\\lambda_1\\xi_1$、$A\\xi_2=\\lambda_2\\xi_2$ 且 $\\lambda_1\\ne\\lambda_2$。若 $c_1\\xi_1+c_2\\xi_2=0$，左乘 $A$ 再与原式消去 $\\xi_1$，可得 $(\\lambda_1-\\lambda_2)c_2\\xi_2=0$，从而 $c_2=0$，同理 $c_1=0$。这个结论是判断矩阵能否对角化的基础。',
    hint: '对线性组合两边左乘 $A$，再与原式比较。',
    tags: ['概念'],
  },
  {
    id: 'x-l-eigen-2',
    node: 'l-eigen',
    type: 'fill',
    level: 2,
    stem: '设三阶矩阵 $A$ 的特征值为 $2,-1,4$，则 $A$ 的迹 $\\mathrm{tr}(A)=$ ___。',
    answer: '5',
    explain:
      '矩阵的迹等于全部特征值之和，所以 $\\mathrm{tr}(A)=2+(-1)+4=5$。注意迹对应「和」，行列式对应「积」，两者不要记反；本题若求 $|A|$，则应为 $2\\times(-1)\\times4=-8$，可用这个对照检查是否把两个性质混用。',
    hint: '迹等于特征值之和。',
    tags: ['计算'],
  },
  {
    id: 'x-l-eigen-3',
    node: 'l-eigen',
    type: 'single',
    level: 3,
    stem: '设方阵 $A$ 满足 $A^{2}=A$，则 $A$ 的特征值只能是（　）。',
    options: ['$1$ 或 $-1$', '$0$ 或 $1$', '只能是 $0$', '只能是 $1$'],
    answer: 'B',
    explain:
      '设 $A\\xi=\\lambda\\xi$（$\\xi\\ne0$），则 $A^{2}\\xi=\\lambda^{2}\\xi$。由 $A^{2}=A$ 得 $\\lambda^{2}\\xi=\\lambda\\xi$，即 $(\\lambda^{2}-\\lambda)\\xi=0$，所以 $\\lambda=0$ 或 $\\lambda=1$。选项中的 $\\pm1$ 来自把 $A^{2}=E$ 与 $A^{2}=A$ 记混。',
    hint: '对特征向量作用 $A^{2}=A$，得到 $\\lambda$ 的方程。',
    tags: ['概念'],
  },
  {
    id: 'x-l-eigen-4',
    node: 'l-eigen',
    type: 'single',
    level: 4,
    stem: '设三阶矩阵 $A$ 的特征值为 $0,1,2$，则 $r(A)$ 等于（　）。',
    options: ['$1$', '$3$', '$2$', '$0$'],
    answer: 'C',
    explain:
      '三个特征值互不相同，所以 $A$ 可对角化，即存在可逆矩阵 $P$ 使 $P^{-1}AP$ 为对角矩阵，对角元为 $0,1,2$。相似矩阵的秩相同，该对角矩阵的秩为 $2$，故 $r(A)=2$。直接数非零特征值个数是巧合，必须补上「可对角化」这一步才严谨。',
    hint: '特征值互异意味着可对角化，秩等于对角矩阵的秩。',
    tags: ['概念', '计算'],
  },

  // ---------- l-quadform ----------
  {
    id: 'x-l-quadform-1',
    node: 'l-quadform',
    type: 'fill',
    level: 2,
    stem: '二次型 $f=2x_1^{2}+3x_2^{2}-x_3^{2}$ 的正惯性指数为 ___。',
    answer: '2',
    explain:
      '该二次型已经是标准形，平方项系数依次为 $2,3,-1$，其中正系数的个数是 $2$，所以正惯性指数为 $2$，负惯性指数为 $1$。正惯性指数数的是「正系数的个数」，不是系数之和，也不是非零系数的个数 $3$。',
    hint: '数一数标准形里正系数的个数。',
    tags: ['概念'],
  },
  {
    id: 'x-l-quadform-2',
    node: 'l-quadform',
    type: 'judge',
    level: 2,
    stem: '二次型 $f(x_1,x_2)=x_1x_2$ 是正定的。',
    answer: 'F',
    explain:
      '它的矩阵为 $\\begin{pmatrix}0&\\frac{1}{2}\\\\\\frac{1}{2}&0\\end{pmatrix}$，特征值为 $\\frac{1}{2}$ 与 $-\\frac{1}{2}$，一正一负，所以是不定型。也可以直接取点：$x_1=x_2=1$ 时 $f=1>0$，$x_1=1$、$x_2=-1$ 时 $f=-1<0$，两个符号都出现，正定不成立。',
    hint: '看对应矩阵的特征值符号，或找两个取值异号的点。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-l-quadform-3',
    node: 'l-quadform',
    type: 'single',
    level: 3,
    stem: '二次型 $f=(x_1+x_2)^{2}$ 对应的矩阵的秩为（　）。',
    options: ['$2$', '$0$', '$1$', '$3$'],
    answer: 'C',
    explain:
      '展开得 $f=x_1^{2}+2x_1x_2+x_2^{2}$，对应的对称矩阵为 $\\begin{pmatrix}1&1\\\\1&1\\end{pmatrix}$，两行相同，故秩为 $1$。误以为它是两个变量各自的平方、直接答 $2$，是没注意两个变量被完全平方「绑定」成了一个方向。',
    hint: '先写出二次型矩阵，再看行向量之间的关系。',
    tags: ['计算'],
  },
  {
    id: 'x-l-quadform-4',
    node: 'l-quadform',
    type: 'single',
    level: 5,
    stem: '二次型 $f=x_1^{2}+2x_2^{2}-3x_3^{2}+4x_1x_2$ 的规范形为（　）。',
    options: [
      '$y_1^{2}+y_2^{2}-y_3^{2}$',
      '$-y_1^{2}-y_2^{2}-y_3^{2}$',
      '$y_1^{2}-y_2^{2}$',
      '$y_1^{2}-y_2^{2}-y_3^{2}$',
    ],
    answer: 'D',
    explain:
      '只看含 $x_1,x_2$ 的二阶块，其矩阵为 $\\begin{pmatrix}1&2\\\\2&2\\end{pmatrix}$，行列式 $1\\times2-2\\times2=-2<0$，说明这块有一个正、一个负特征值；$x_3$ 的系数 $-3<0$。因此正惯性指数为 $1$、负惯性指数为 $2$，规范形是 $y_1^{2}-y_2^{2}-y_3^{2}$。',
    hint: '用惯性定理，分别判断二阶块与 $x_3$ 项的正负。',
    tags: ['计算'],
  },

  // ---------- pb-event ----------
  {
    id: 'x-pb-event-1',
    node: 'pb-event',
    type: 'judge',
    level: 2,
    stem: '若 $P(A)=0$，则事件 $A$ 与任意事件 $B$ 都相互独立。',
    answer: 'T',
    explain:
      '由 $P(AB)\\le P(A)=0$ 得 $P(AB)=0$，而 $P(A)P(B)=0\\cdot P(B)=0$，两者相等，按定义 $A$ 与 $B$ 独立。这个结论说明概率为 0 的事件在独立性意义上相当于「不会发生」，即使它并非不可能事件，也不影响独立性。',
    hint: '比较 $P(AB)$ 与 $P(A)P(B)$。',
    tags: ['概念'],
  },
  {
    id: 'x-pb-event-2',
    node: 'pb-event',
    type: 'fill',
    level: 2,
    stem: '从 $1,2,3,4,5$ 中任取两个不同的数，两个数都是奇数的概率为 ___。',
    answer: '3/10|0.3',
    explain:
      '基本事件总数为 $C_5^2=10$，两个数都是奇数即从 $1,3,5$ 中取两个，有 $C_3^2=3$ 种，所以概率为 $\\frac{3}{10}$。若分母用排列数 $A_5^2$，分子也必须用 $A_3^2$；分子分母口径不一致是这类题最常见的错误。',
    hint: '先数总取法，再数符合条件的取法。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-event-3',
    node: 'pb-event',
    type: 'single',
    level: 3,
    stem: '甲、乙、丙三人独立破译一份密码，各自成功的概率为 $\\frac{1}{2}$、$\\frac{1}{3}$、$\\frac{1}{4}$，则密码被破译的概率为（　）。',
    options: ['$\\frac{3}{4}$', '$\\frac{1}{4}$', '$\\frac{13}{24}$', '$\\frac{1}{2}$'],
    answer: 'A',
    explain:
      '「被破译」的对立事件是「三人都失败」，其概率为 $\\left(1-\\frac12\\right)\\left(1-\\frac13\\right)\\left(1-\\frac14\\right)=\\frac12\\times\\frac23\\times\\frac34=\\frac14$。所以所求概率为 $1-\\frac14=\\frac34$。把三人成功概率直接相加会得到 $\\frac{13}{12}>1$，显然是错误算法。',
    hint: '用对立事件：先求三人都失败的概率。',
    tags: ['计算', '应用'],
  },
  {
    id: 'x-pb-event-4',
    node: 'pb-event',
    type: 'single',
    level: 4,
    stem: '某厂两条生产线生产同种零件，甲线产量占 $60\\%$、次品率为 $2\\%$，乙线产量占 $40\\%$、次品率为 $5\\%$。任取一个零件，它是次品的概率为（　）。',
    options: ['$0.035$', '$0.012$', '$0.07$', '$0.032$'],
    answer: 'D',
    explain:
      '用全概率公式，按生产线分成两类：$0.6\\times0.02+0.4\\times0.05=0.012+0.02=0.032$。只算甲线贡献 $0.012$ 是漏掉了一类，把两个次品率直接相加得 $0.07$ 则是丢掉了产量权重，两种都是常见错误。',
    hint: '全概率公式：把两条线的次品率按产量加权求和。',
    tags: ['计算', '应用'],
  },

  // ---------- pb-rv ----------
  {
    id: 'x-pb-rv-1',
    node: 'pb-rv',
    type: 'judge',
    level: 2,
    stem: '随机变量的概率密度 $f(x)$ 一定满足 $0\\le f(x)\\le1$。',
    answer: 'F',
    explain:
      '概率密度是「单位长度上的概率密度」，不是概率本身，所以可以大于 1。例如 $X\\sim U(0,0.5)$ 时密度在区间内恒为 $2$，它在区间上的积分仍等于 $1$。把密度当成概率，就会误以为 $f(x)\\le1$，这是最常见的概念错误。',
    hint: '想想区间很短的均匀分布，它的密度是多少。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-pb-rv-2',
    node: 'pb-rv',
    type: 'fill',
    level: 2,
    stem: '设随机变量 $X$ 的概率密度为 $f(x)=cx^{2}$（$0<x<1$），其他位置为 $0$，则常数 $c=$ ___。',
    answer: '3',
    explain:
      '由归一化条件 $\\int_0^1cx^{2}\\,dx=1$，算出 $c\\cdot\\frac{1}{3}=1$，所以 $c=3$。注意归一化是对整个密度积分等于 $1$，不是让密度在某个点的值等于 $1$；把 $c$ 直接当成 $1$ 是常见错误。',
    hint: '让密度在整个区间上的积分等于 $1$。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-rv-3',
    node: 'pb-rv',
    type: 'single',
    level: 3,
    stem: '设 $X\\sim U(0,2)$，则 $P(X^{2}<1)$ 等于（　）。',
    options: ['$\\frac{1}{4}$', '$\\frac{1}{2}$', '$\\frac{3}{4}$', '$1$'],
    answer: 'B',
    explain:
      '在 $0\\le X\\le2$ 上解 $X^{2}<1$，得 $0\\le X<1$。均匀分布下概率等于区间长度占全长的比例，即 $\\frac{1-0}{2-0}=\\frac12$。把 $X^{2}$ 的范围误当成 $0<X^{2}<1$ 就解成 $0<X<1$ 是对的，但忘记开方会得到错误区间。',
    hint: '先把事件 $X^{2}<1$ 化成关于 $X$ 的区间。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-rv-4',
    node: 'pb-rv',
    type: 'single',
    level: 4,
    stem: '设 $X$ 的概率密度为 $f_X(x)=2x$（$0<x<1$），其他位置为 $0$，令 $Y=2X+1$，则当 $1<y<3$ 时 $f_Y(y)$ 等于（　）。',
    options: ['$\\frac{y-1}{4}$', '$y-1$', '$\\frac{y-1}{2}$', '$\\frac{1}{2}$'],
    answer: 'C',
    explain:
      '由 $y=2x+1$ 解出 $x=\\frac{y-1}{2}$，且 $\\frac{dx}{dy}=\\frac12$。代入公式 $f_Y(y)=f_X\\left(\\frac{y-1}{2}\\right)\\cdot\\frac12=2\\cdot\\frac{y-1}{2}\\cdot\\frac12=\\frac{y-1}{2}$。漏乘雅可比因子 $\\frac12$ 会得到 $y-1$，是最常见的错误。',
    hint: '先反解 $x$，再乘上 $\\left|\\frac{dx}{dy}\\right|$。',
    tags: ['计算'],
  },

  // ---------- pb-dist ----------
  {
    id: 'x-pb-dist-1',
    node: 'pb-dist',
    type: 'judge',
    level: 1,
    stem: '若 $X\\sim B(n,p)$，则 $E(X)=np$。',
    answer: 'T',
    explain:
      '二项分布 $X\\sim B(n,p)$ 表示 $n$ 次独立重复试验中成功的次数，每次成功概率为 $p$，所以 $E(X)=np$，同时 $D(X)=np(1-p)$。把 $n$ 与 $p$ 的位置搞反、或把期望写成 $\\frac{n}{p}$，都是常见错误，可以用 $n=1$ 时的两点分布自检。',
    hint: '把二项变量写成 $n$ 个独立两点变量之和。',
    tags: ['概念'],
  },
  {
    id: 'x-pb-dist-2',
    node: 'pb-dist',
    type: 'fill',
    level: 2,
    stem: '设 $X\\sim B\\left(3,\\frac{1}{2}\\right)$，则 $P(X=2)=$ ___。',
    answer: '3/8|0.375',
    explain:
      '代入二项分布公式 $P(X=k)=C_n^k p^{k}(1-p)^{n-k}$，得 $P(X=2)=C_3^2\\left(\\frac12\\right)^{2}\\left(\\frac12\\right)^{1}=3\\times\\frac18=\\frac38$。漏掉组合数 $C_3^2=3$ 会得到 $\\frac18$，是本题最常见的错误。',
    hint: '套二项分布公式，别忘了组合数。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-dist-3',
    node: 'pb-dist',
    type: 'single',
    level: 3,
    stem: '设 $X\\sim U(1,3)$，则 $P(X<2\\mid X>1.5)$ 等于（　）。',
    options: ['$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{4}$', '$\\frac{2}{3}$'],
    answer: 'A',
    explain:
      '条件概率等于 $\\frac{P(1.5<X<2)}{P(X>1.5)}$。均匀分布下概率与区间长度成正比：分子区间长 $0.5$，分母区间长 $1.5$，所以结果为 $\\frac{0.5}{1.5}=\\frac13$。忘记除以条件概率 $P(X>1.5)$ 会直接用 $\\frac{0.5}{2}=\\frac14$，这是典型错误。',
    hint: '按条件概率定义，分子分母都是区间长度之比。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-dist-4',
    node: 'pb-dist',
    type: 'single',
    level: 4,
    stem: '设 $X\\sim P(1)$、$Y\\sim P(2)$ 且相互独立，则 $P(X+Y=2)$ 等于（　）。',
    options: [
      '$\\frac{3}{2}e^{-3}$',
      '$9e^{-3}$',
      '$\\frac{9}{2}e^{-3}$',
      '$\\frac{1}{2}e^{-3}$',
    ],
    answer: 'C',
    explain:
      '独立泊松变量之和仍服从泊松分布，参数相加，所以 $X+Y\\sim P(3)$。于是 $P(X+Y=2)=\\frac{3^{2}}{2!}e^{-3}=\\frac{9}{2}e^{-3}$。用卷积逐项算也能得到同样结果；直接套 $P(1)$ 或 $P(2)$ 的参数是常见错误。',
    hint: '独立泊松变量之和的参数等于两个参数之和。',
    tags: ['计算', '应用'],
  },

  // ---------- pb-2d ----------
  {
    id: 'x-pb-2d-1',
    node: 'pb-2d',
    type: 'judge',
    level: 2,
    stem: '若 $X$ 与 $Y$ 相互独立，则它们的联合密度 $f(x,y)$ 满足 $f(x,y)=f_X(x)f_Y(y)$。',
    answer: 'T',
    explain:
      '独立性的定义是联合分布函数等于两个边缘分布函数之积，对连续型求偏导就得到联合密度等于两个边缘密度之积。反过来，若联合密度能分解成两个一元函数的乘积（在区域为矩形积的情形），也能推出独立，这个判据在二维题里很常用。',
    hint: '从联合分布函数等于边缘分布函数之积出发求导。',
    tags: ['概念'],
  },
  {
    id: 'x-pb-2d-2',
    node: 'pb-2d',
    type: 'fill',
    level: 2,
    stem: '设 $(X,Y)$ 的联合分布律为 $P(X=0,Y=0)=0.2$，$P(X=0,Y=1)=0.3$，$P(X=1,Y=0)=0.2$，$P(X=1,Y=1)=p$，则 $p=$ ___。',
    answer: '0.3|3/10',
    explain:
      '联合分布律中所有概率之和必须等于 $1$，所以 $p=1-(0.2+0.3+0.2)=0.3$。这类题不需要独立性条件，直接用归一化；把某一行的和当成 $1$ 去解 $p$，或漏掉某个格子，都会算错。',
    hint: '所有格子里的概率加起来等于 $1$。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-2d-3',
    node: 'pb-2d',
    type: 'single',
    level: 3,
    stem: '设 $(X,Y)$ 的联合分布律为 $P(X=0,Y=0)=0.1$，$P(X=0,Y=1)=0.2$，$P(X=1,Y=0)=0.3$，$P(X=1,Y=1)=0.4$，则 $P(X+Y\\le1)$ 等于（　）。',
    options: ['$0.5$', '$0.9$', '$0.3$', '$0.6$'],
    answer: 'D',
    explain:
      '满足 $X+Y\\le1$ 的取值组合是 $(0,0)$、$(0,1)$、$(1,0)$，把对应概率相加得 $0.1+0.2+0.3=0.6$。注意 $(1,1)$ 的和为 $2$，不符合条件；只加 $(0,0)$ 与 $(1,1)$ 或漏掉某个组合都会得到错误选项。',
    hint: '先列出所有满足 $X+Y\\le1$ 的取值组合。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-2d-4',
    node: 'pb-2d',
    type: 'single',
    level: 4,
    stem: '设 $(X,Y)$ 的联合密度为 $f(x,y)=x+y$（$0<x<1$，$0<y<1$），其他位置为 $0$，则 $P(X+Y<1)$ 等于（　）。',
    options: ['$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{4}$', '$\\frac{2}{3}$'],
    answer: 'A',
    explain:
      '区域是单位正方形中直线 $x+y=1$ 下方的三角形。先对 $y$ 积分：$\\int_0^{1-x}(x+y)\\,dy=x(1-x)+\\frac{(1-x)^{2}}{2}=\\frac12-\\frac{x^{2}}{2}$，再对 $x$ 从 $0$ 到 $1$ 积分得 $\\frac12-\\frac16=\\frac13$。把区域当成整个正方形得到 $1$，或只算三角形面积 $\\frac12$ 而忘了乘被积函数，都是常见错误。',
    hint: '画出区域，注意被积函数不是常数，要真的积分。',
    tags: ['计算'],
  },

  // ---------- pb-expect ----------
  {
    id: 'x-pb-expect-1',
    node: 'pb-expect',
    type: 'judge',
    level: 1,
    stem: '若 $X$ 与 $Y$ 相互独立，且期望都存在，则 $E(XY)=E(X)E(Y)$。',
    answer: 'T',
    explain:
      '独立时联合分布可分解，期望的乘积公式成立，这是独立最常用的性质之一。反过来不成立：$E(XY)=E(X)E(Y)$ 只能推出不相关，不能推出独立。把「独立」与「不相关」当成等价是后面最容易犯的概念错误。',
    hint: '回顾独立性与不相关的区别。',
    tags: ['概念'],
  },
  {
    id: 'x-pb-expect-2',
    node: 'pb-expect',
    type: 'fill',
    level: 2,
    stem: '设 $X$ 的分布律为 $P(X=-1)=0.2$，$P(X=0)=0.3$，$P(X=1)=0.5$，则 $E(X)=$ ___。',
    answer: '0.3|3/10',
    explain:
      '按期望定义逐项相乘再相加：$E(X)=(-1)\\times0.2+0\\times0.3+1\\times0.5=-0.2+0+0.5=0.3$。负号最容易丢，得到 $0.7$ 或 $0.2$ 都是符号处理错误；算完可以检查期望是否落在最小值与最大值之间。',
    hint: '每个取值乘对应概率，再加起来，注意负号。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-expect-3',
    node: 'pb-expect',
    type: 'single',
    level: 3,
    stem: '设 $X\\sim U(0,2)$，则 $D(X)$ 等于（　）。',
    options: ['$\\frac{2}{3}$', '$\\frac{4}{3}$', '$\\frac{1}{3}$', '$\\frac{1}{2}$'],
    answer: 'C',
    explain:
      '均匀分布 $U(a,b)$ 的方差为 $\\frac{(b-a)^{2}}{12}$，代入 $a=0$、$b=2$ 得 $\\frac{4}{12}=\\frac13$。也可以先算 $E(X)=1$、$E(X^{2})=\\int_0^2\\frac{x^{2}}{2}\\,dx=\\frac43$，再得 $D(X)=\\frac43-1=\\frac13$。把方差公式的分母记成 $2$ 或 $6$ 会得到错误选项。',
    hint: '套均匀分布的方差公式，或按 $E(X^{2})-[E(X)]^{2}$ 算。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-expect-4',
    node: 'pb-expect',
    type: 'single',
    level: 4,
    stem: '设 $X,Y$ 相互独立，$E(X)=1$，$D(X)=1$，$E(Y)=2$，$D(Y)=3$，则 $D(XY)$ 等于（　）。',
    options: ['$3$', '$7$', '$13$', '$10$'],
    answer: 'D',
    explain:
      '独立时 $D(XY)=D(X)D(Y)+D(X)[E(Y)]^{2}+D(Y)[E(X)]^{2}$，代入得 $1\\times3+1\\times4+3\\times1=10$。只算 $D(X)D(Y)=3$ 是漏掉了两个均值项；这个公式可由 $E(X^{2}Y^{2})=E(X^{2})E(Y^{2})$ 展开得到，建议记推导而不是死背。',
    hint: '先写出 $D(XY)=E(X^{2}Y^{2})-[E(XY)]^{2}$，再用独立性展开。',
    tags: ['计算', '易错'],
  },

  // ---------- pb-lln ----------
  {
    id: 'x-pb-lln-1',
    node: 'pb-lln',
    type: 'judge',
    level: 2,
    stem: '中心极限定理要求 $X_1,X_2,\\dots,X_n$ 必须服从正态分布。',
    answer: 'F',
    explain:
      '中心极限定理恰恰说明：只要独立同分布且方差有限，不管原来的分布是什么形状，标准化后的和当 $n$ 充分大时都近似服从 $N(0,1)$。它不需要总体是正态的，「样本来自正态总体」只是 $n$ 较小时也能精确用正态近似的一个特例。',
    hint: '想想「不管原来什么分布」这句话。',
    tags: ['概念', '易错'],
  },
  {
    id: 'x-pb-lln-2',
    node: 'pb-lln',
    type: 'fill',
    level: 3,
    stem: '设 $X_1,\\dots,X_{16}$ 独立同分布，$E(X_i)=0$，$D(X_i)=1$，$\\bar X=\\frac{1}{16}\\sum_{i=1}^{16}X_i$，用切比雪夫不等式估计 $P(|\\bar X|\\ge1)$ 的上界为 ___。',
    answer: '1/16|0.0625',
    explain:
      '先求样本均值的方差：$D(\\bar X)=\\frac{1}{n}D(X_i)=\\frac{1}{16}$。代入切比雪夫不等式 $P(|\\bar X-E(\\bar X)|\\ge\\varepsilon)\\le\\frac{D(\\bar X)}{\\varepsilon^{2}}$，取 $\\varepsilon=1$，得上界 $\\frac{1/16}{1}=\\frac{1}{16}$。忘记先把方差除以 $16$ 是最常见的错误。',
    hint: '先算 $D(\\bar X)=\\frac{\\sigma^{2}}{n}$，再代切比雪夫不等式。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-lln-3',
    node: 'pb-lln',
    type: 'single',
    level: 3,
    stem: '设 $X\\sim B(400,0.5)$，用中心极限定理近似计算 $P(X\\le220)$，结果为（　）。',
    options: ['$\\Phi(1)$', '$\\Phi(2)$', '$\\Phi(4)$', '$\\Phi(0.5)$'],
    answer: 'B',
    explain:
      '二项分布可看成 400 个独立两点变量之和，$E(X)=400\\times0.5=200$，$D(X)=400\\times0.5\\times0.5=100$，标准差为 $10$。标准化得 $P(X\\le220)\\approx\\Phi\\left(\\frac{220-200}{10}\\right)=\\Phi(2)$。把方差 $100$ 当成标准差、或用 $\\sqrt{400}=20$ 作分母都会算错。',
    hint: '先算期望与标准差，再把 220 标准化。',
    tags: ['计算', '应用'],
  },
  {
    id: 'x-pb-lln-4',
    node: 'pb-lln',
    type: 'single',
    level: 4,
    stem: '设 $X_1,\\dots,X_{400}$ 独立同分布，$E(X_i)=1$，$D(X_i)=4$，$\\bar X=\\frac{1}{400}\\sum_{i=1}^{400}X_i$，用中心极限定理近似求 $P(\\bar X>1.1)$，结果为（　）。',
    options: ['$\\Phi(1)$', '$1-\\Phi(0.1)$', '$1-\\Phi(1)$', '$\\Phi(10)$'],
    answer: 'C',
    explain:
      '由中心极限定理，$\\bar X$ 近似服从 $N\\left(1,\\frac{4}{400}\\right)$，标准差为 $\\frac{2}{20}=0.1$。于是 $P(\\bar X>1.1)\\approx1-\\Phi\\left(\\frac{1.1-1}{0.1}\\right)=1-\\Phi(1)$。分母直接用 $\\sigma=2$ 或忘记开方，都会得到错误选项。',
    hint: '样本均值的标准差是 $\\frac{\\sigma}{\\sqrt n}$，先算它再标准化。',
    tags: ['计算', '应用'],
  },

  // ---------- pb-stat ----------
  {
    id: 'x-pb-stat-1',
    node: 'pb-stat',
    type: 'judge',
    level: 2,
    stem: '统计量是样本的函数，且不能含有未知参数。',
    answer: 'T',
    explain:
      '统计量的定义就是「只含样本、不含任何未知参数的函数」，这样在抽样之后才能算出具体数值。若表达式里出现未知的 $\\mu$ 或 $\\sigma$，它就不是统计量，例如 $\\bar X-\\mu$ 在 $\\mu$ 未知时不能作为统计量使用。',
    hint: '想想统计量必须能在抽样后直接算出来。',
    tags: ['概念'],
  },
  {
    id: 'x-pb-stat-2',
    node: 'pb-stat',
    type: 'fill',
    level: 1,
    stem: '从某总体中抽得样本 $2,4,6,8$，则样本均值 $\\bar x=$ ___。',
    answer: '5',
    explain:
      '样本均值是算术平均：$\\bar x=\\frac{1}{4}(2+4+6+8)=\\frac{20}{4}=5$。注意分母是样本个数 $n=4$，不是 $n-1$；$n-1$ 只出现在样本方差的分母里，两者不要混。',
    hint: '把所有样本值加起来，再除以样本个数。',
    tags: ['计算'],
  },
  {
    id: 'x-pb-stat-3',
    node: 'pb-stat',
    type: 'single',
    level: 3,
    stem: '设 $X_1,\\dots,X_n$ 是来自均值 $\\mu$ 的总体的样本，则下列统计量中是 $\\mu$ 的无偏估计的是（　）。',
    options: [
      '$\\frac{1}{n-1}\\sum_{i=1}^{n}X_i$',
      '$\\frac{1}{n}\\sum_{i=1}^{n}X_i$',
      '$\\sum_{i=1}^{n}X_i$',
      '$\\frac{1}{n+1}\\sum_{i=1}^{n}X_i$',
    ],
    answer: 'B',
    explain:
      '样本均值的期望为 $E\\left(\\frac1n\\sum X_i\\right)=\\frac1n\\cdot n\\mu=\\mu$，所以它是 $\\mu$ 的无偏估计。第二项 $\\frac{1}{n-1}\\sum X_i$ 的期望是 $\\frac{n}{n-1}\\mu$，有偏；直接求和会把期望放大 $n$ 倍；除以 $n+1$ 则会缩小。',
    hint: '对每个候选统计量求期望，看是否等于 $\\mu$。',
    tags: ['概念', '计算'],
  },
  {
    id: 'x-pb-stat-4',
    node: 'pb-stat',
    type: 'judge',
    level: 4,
    stem: '设 $X_1,\\dots,X_n$ 是来自正态总体 $N(\\mu,\\sigma^{2})$ 的样本，$S^{2}$ 为样本方差，则 $\\frac{(n-1)S^{2}}{\\sigma^{2}}\\sim\\chi^{2}(n-1)$。',
    answer: 'T',
    explain:
      '这是正态总体抽样分布的基本定理：$\\frac{(n-1)S^{2}}{\\sigma^{2}}=\\sum_{i=1}^{n}\\left(\\frac{X_i-\\bar X}{\\sigma}\\right)^{2}$ 服从自由度为 $n-1$ 的卡方分布。自由度少 1 是因为计算离差平方和时用 $\\bar X$ 代替了 $\\mu$，消耗了一个约束；若 $\\mu$ 已知则应换成自由度 $n$。',
    hint: '把离差平方和写成标准正态变量平方和，注意用了 $\\bar X$ 会少一个自由度。',
    tags: ['概念', '易错'],
  },
];
