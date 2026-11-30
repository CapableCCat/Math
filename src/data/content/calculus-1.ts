import type { NodeContent, Question } from '../types';

/**
 * 高数 · 极限与微分（9 个节点）
 *
 * 链路：函数与极限 → 极限计算 → 连续性 → 导数概念 → 求导法则
 * → 微分中值定理 → 单调极值 → 凹凸作图 → 泰勒公式。
 * 每个节点都按「概念是什么、考试怎么算、哪里容易错」三件事组织。
 */
export const content: Record<string, NodeContent> = {
  'c-fn-limit': {
    summary:
      '极限描述函数在自变量无限接近某点（或趋于无穷）时，函数值趋向的那个数。它不关心函数在该点有没有定义、取值是多少，是连续、导数、积分共同的基石。',
    keyPoints: [
      '极限刻画的是「趋势」而不是「到达」：当 $x$ 无限接近 $x_0$（但不等于 $x_0$）时，$f(x)$ 无限接近常数 $A$，就记 $\\lim_{x\\to x_0}f(x)=A$。$f$ 在 $x_0$ 处有没有定义、取值是多少，都不影响极限。',
      '$\\varepsilon$-$\\delta$ 定义把「无限接近」说成可以检验的话：任给精度 $\\varepsilon>0$，都能找到 $x_0$ 附近的范围 $\\delta>0$，只要 $0<|x-x_0|<\\delta$，就有 $|f(x)-A|<\\varepsilon$。先给 $\\varepsilon$、再找 $\\delta$，顺序不能反。',
      '单侧极限：$x\\to x_0^-$ 只看左侧，$x\\to x_0^+$ 只看右侧；$\\lim_{x\\to x_0}f(x)$ 存在当且仅当左右极限都存在且相等。分段函数在分界点必须两侧都算。',
      '无穷小是极限为 0 的量，无穷大是绝对值无限增大的量。有限个无穷小的和、积仍是无穷小；无穷小乘有界量仍是无穷小，例如 $x\\sin\\frac{1}{x}\\to0$（$x\\to0$）。',
      '两个基准极限要记牢：$\\lim_{x\\to0}\\frac{\\sin x}{x}=1$，$\\lim_{x\\to\\infty}\\left(1+\\frac{1}{x}\\right)^x=e$。后者是自然常数 $e$ 的来源，也是处理 $1^\\infty$ 型极限的基础。',
      '极限具有局部性：只与 $x_0$ 的某个去心邻域内的函数值有关。在离 $x_0$ 足够远的地方改动函数值，不会改变极限。',
    ],
    formulas: [
      '\\lim_{x\\to x_0}f(x)=A',
      '0<|x-x_0|<\\delta\\quad\\Rightarrow\\quad|f(x)-A|<\\varepsilon',
      '\\lim_{x\\to x_0}f(x)=A\\iff\\lim_{x\\to x_0^-}f(x)=\\lim_{x\\to x_0^+}f(x)=A',
      '\\lim_{x\\to0}\\frac{\\sin x}{x}=1',
      '\\lim_{x\\to\\infty}\\left(1+\\frac{1}{x}\\right)^x=e',
    ],
    pitfalls: [
      '把函数值和极限混为一谈：$f(x)=\\frac{x^2-1}{x-1}$ 在 $x=1$ 无定义，但极限是 2；反过来，$f(1)$ 取什么值也不影响极限。',
      '求分段函数在分界点的极限时只算一侧就下结论。左右极限必须都存在且相等，极限才存在。',
      '把 $\\varepsilon$-$\\delta$ 的顺序说反：不是「存在 $\\delta$ 使对任意 $\\varepsilon$」，而是「对任意 $\\varepsilon>0$，存在 $\\delta>0$」。$\\varepsilon$ 是给定的精度，$\\delta$ 是据此找出的范围。',
      '把 $x\\to\\infty$ 等同于 $x\\to+\\infty$：$x\\to\\infty$ 要同时考虑正、负两个方向；数列极限 $n\\to\\infty$ 才只沿正整数方向。',
    ],
    examples: [
      {
        q: '用 $\\varepsilon$-$\\delta$ 语言说明 $\\lim_{x\\to2}(3x-1)=5$。',
        solution:
          '对任意 $\\varepsilon>0$，要使 $|(3x-1)-5|=3|x-2|<\\varepsilon$，只需 $|x-2|<\\frac{\\varepsilon}{3}$。取 $\\delta=\\frac{\\varepsilon}{3}$，则当 $0<|x-2|<\\delta$ 时，$|(3x-1)-5|<\\varepsilon$，按定义极限为 5。检验：$\\delta=\\frac{\\varepsilon}{3}>0$，且推导中只用了 $|x-2|<\\delta$，没有要求 $x=2$，符合去心邻域的要求。',
      },
      {
        q: '设 $f(x)=\\begin{cases}x^2,&x<1\\\\ 2x-1,&x\\ge1\\end{cases}$，判断 $\\lim_{x\\to1}f(x)$ 是否存在。',
        solution:
          '左极限 $\\lim_{x\\to1^-}x^2=1$；右极限 $\\lim_{x\\to1^+}(2x-1)=1$。两侧相等，故极限为 1。检验：$f(1)=2\\times1-1=1$，函数值恰好也等于极限，说明 $f$ 在 1 处连续；但判断极限存在性时并不需要这一条。',
      },
    ],
    connection:
      '前置「函数性质：单调、奇偶、周期、对称」提供了描述函数变化的语言，极限则把「变化趋势」定量化；「指数函数与对数函数」给出了 $e^x$、$\\ln x$ 这些极限中的基本对象，例如 $(1+\\frac{1}{x})^x\\to e$。学完它才能定义连续，进而用差商的极限定义导数；没有极限的语言，后面的微积分概念都无法开口。',
    advanced:
      '考研选择、填空常考「极限存在与函数值无关」、左右极限、$\\varepsilon$-$\\delta$ 的简单构造；数一数二还会把极限语言用于数列、反常积分和级数收敛的定义。它是后面所有微积分概念的语法。',
  },

  'c-limit-calc': {
    summary:
      '极限计算是把各种未定式化成确定值的一套方法：先化简定型，再用等价无穷小、洛必达、两个重要极限、夹逼或定积分定义。',
    keyPoints: [
      '先代入看类型：能直接算出有限值就是确定型；出现 $\\frac{0}{0}$、$\\frac{\\infty}{\\infty}$、$0\\cdot\\infty$、$\\infty-\\infty$、$1^\\infty$、$0^0$、$\\infty^0$ 才是未定式，需要变形。变形优先做约公因式、通分、有理化、提最高次幂这些代数化简。',
      '四则运算法则的前提是各部分极限都存在、分母极限不为 0。$\\lim f$ 不存在时不能把 $\\lim(f+g)$ 拆成 $\\lim f+\\lim g$，但两个不存在的极限相加可能变成存在。',
      '等价无穷小替换：$x\\to0$ 时 $\\sin x\\sim x$、$\\tan x\\sim x$、$\\arcsin x\\sim x$、$\\arctan x\\sim x$、$\\ln(1+x)\\sim x$、$e^x-1\\sim x$、$1-\\cos x\\sim\\frac{x^2}{2}$、$(1+x)^\\alpha-1\\sim\\alpha x$。替换只能用在乘除的因子上，且必须是整个因子；加减法中直接替换可能丢掉低阶项。',
      '洛必达法则有三个前提，缺一不可：一是类型为 $\\frac{0}{0}$ 或 $\\frac{\\infty}{\\infty}$；二是分子、分母在去心邻域内可导，且分母导数不为 0；三是 $\\lim\\frac{f^{\\prime}}{g^{\\prime}}$ 存在或为无穷。求导后仍是未定式可以再用，但每次都要重新检查。',
      '两个重要极限是整套方法的骨架：$\\lim_{x\\to0}\\frac{\\sin x}{x}=1$ 处理三角型，$\\lim_{x\\to\\infty}(1+\\frac{1}{x})^x=e$（等价地 $\\lim_{u\\to0}(1+u)^{1/u}=e$）处理 $1^\\infty$ 型；$1^\\infty$ 型也可以取对数化成 $0\\cdot\\infty$。',
      '夹逼准则用于 $n$ 项和或含 $n$ 的幂：把式子夹在两个极限相同的量之间。定积分定义用于形如 $\\frac{1}{n}\\sum f(\\frac{k}{n})$ 的和：$\\lim_{n\\to\\infty}\\frac{1}{n}\\sum_{k=1}^{n}f(\\frac{k}{n})=\\int_0^1 f(x)\\,dx$，关键是提出 $\\frac{1}{n}$ 并认出 $f$。',
    ],
    formulas: [
      '\\lim_{x\\to0}\\frac{\\sin x}{x}=1',
      '\\lim_{x\\to\\infty}\\left(1+\\frac{1}{x}\\right)^x=e',
      '\\sin x\\sim x,\\quad\\tan x\\sim x,\\quad\\ln(1+x)\\sim x,\\quad e^x-1\\sim x',
      '1-\\cos x\\sim\\frac{x^2}{2},\\quad(1+x)^\\alpha-1\\sim\\alpha x',
      '\\lim_{x\\to x_0}\\frac{f(x)}{g(x)}=\\lim_{x\\to x_0}\\frac{f^{\\prime}(x)}{g^{\\prime}(x)}',
      '\\lim_{n\\to\\infty}\\frac{1}{n}\\sum_{k=1}^{n}f\\left(\\frac{k}{n}\\right)=\\int_0^1 f(x)\\,dx',
    ],
    pitfalls: [
      '在加减法中直接做等价无穷小替换：$\\lim_{x\\to0}\\frac{\\tan x-\\sin x}{x^3}$ 中把 $\\tan x$、$\\sin x$ 都换成 $x$ 会得到 0，正确答案是 $\\frac{1}{2}$，因为替换丢掉了三阶主部。',
      '不验证类型和条件就用洛必达：不是 $\\frac{0}{0}$ 或 $\\frac{\\infty}{\\infty}$ 不能用；即使 $\\lim\\frac{f^{\\prime}}{g^{\\prime}}$ 不存在，也不能反推原极限不存在，这时应改用夹逼或其他方法。',
      '把 $1^\\infty$ 型直接当成 1：底数趋于 1、指数趋于无穷，结果取决于两者趋近的速度，必须凑成 $(1+u)^{1/u}\\to e$ 或取对数。',
      '四则运算随意拆分：只有各项极限都存在时才能拆；分母极限为 0 时不能直接用商的极限法则。',
    ],
    examples: [
      {
        q: '求 $\\lim_{x\\to0}\\frac{\\tan x-\\sin x}{x^3}$。',
        solution:
          '先通分：$\\tan x-\\sin x=\\frac{\\sin x(1-\\cos x)}{\\cos x}$。因为 $\\sin x\\sim x$，$1-\\cos x\\sim\\frac{x^2}{2}$，$\\cos x\\to1$，所以分子与 $\\frac{x^3}{2}$ 等价，原式为 $\\frac{1}{2}$。检验：用泰勒展开 $\\tan x=x+\\frac{x^3}{3}+o(x^3)$，$\\sin x=x-\\frac{x^3}{6}+o(x^3)$，相减得 $\\frac{x^3}{2}+o(x^3)$，与等价替换结果一致。注意不能把 $\\tan x$ 和 $\\sin x$ 都换成 $x$，那样会得到 0，丢掉三阶主部。',
      },
      {
        q: '求 $\\lim_{x\\to\\infty}\\left(1+\\frac{2}{x}\\right)^{3x}$。',
        solution:
          '这是 $1^\\infty$ 型。令 $u=\\frac{2}{x}$，则 $u\\to0$，$3x=\\frac{6}{u}$，原式为 $\\lim_{u\\to0}(1+u)^{6/u}=\\left[\\lim_{u\\to0}(1+u)^{1/u}\\right]^6=e^6$。检验：取对数，$\\ln$ 原式 $=3x\\ln(1+\\frac{2}{x})=3x(\\frac{2}{x}+o(\\frac{1}{x}))\\to6$，故极限为 $e^6$，两种方法一致。',
      },
    ],
    connection:
      '前置「函数与极限」给出了极限的定义、左右极限和两个基准极限；「指数函数与对数函数」提供了 $e^x$、$\\ln x$ 的运算性质；「导数的概念与应用」让你能用求导工具执行洛必达法则。学完它才能判断连续性、用定义算导数，也才能处理后面的反常积分和级数收敛。',
    advanced:
      '极限计算是考研数学小题、大题的第一道关口，常见组合是等价无穷小加洛必达再加泰勒；数一数三还常把定积分定义和夹逼放在数列极限里考。算得对不算本事，能说清每一步为什么合法才是。',
  },

  'c-continuity': {
    summary:
      '连续就是函数在一点的极限等于该点的函数值，图像在那里不断开；间断点按左右极限的情况分成可去、跳跃、无穷、振荡四类。',
    keyPoints: [
      '连续的定义是 $\\lim_{x\\to x_0}f(x)=f(x_0)$。它同时要求三件事：$f(x_0)$ 有定义、极限存在、极限值等于函数值；缺一条就是间断。',
      '左连续、右连续分别要求左极限、右极限等于函数值；函数在区间上连续，指区间内每一点都连续，端点按单侧连续理解。',
      '初等函数在其定义区间内连续。找间断点时，先求定义域，再找那些两侧都有定义、但该点本身没有定义的点（如 $\\frac{1}{x}$ 的 $x=0$）和分段函数的分界点；只有一侧有定义的定义域边界点（如 $\\ln x$ 的 $x=0$）一般不算间断点。',
      '间断点分两类。第一类：左右极限都存在，其中左右极限相等但不等函数值（或函数值不存在）叫可去间断点，左右极限不等叫跳跃间断点。第二类：至少一侧极限不存在，包括无穷间断和振荡间断。',
      '分段函数在分界点连续求参数：分别算左极限、右极限和函数值，令三者相等。',
      '闭区间连续函数有有界性、最值性、零点定理和介值定理。零点定理说 $f(a)f(b)<0$ 时 $(a,b)$ 内至少有一个零点，常用来证明方程有根。',
    ],
    formulas: [
      '\\lim_{x\\to x_0}f(x)=f(x_0)',
      '\\lim_{x\\to x_0^-}f(x)=\\lim_{x\\to x_0^+}f(x)=f(x_0)',
      'f(a)f(b)<0\\quad\\Rightarrow\\quad\\exists\\xi\\in(a,b),\\ f(\\xi)=0',
      '\\lim_{x\\to0^+}\\frac{1}{x}=+\\infty',
    ],
    pitfalls: [
      '只检查 $f(x_0)$ 有没有定义就判断连续，或者只算极限不看函数值。连续要求极限存在且等于函数值，三件事缺一不可。',
      '把可去间断点和跳跃间断点搞混：可去间断点是左右极限相等（只是不等于函数值或函数值不存在），跳跃间断点是左右极限不相等。',
      '看到 $\\sin\\frac{1}{x}$ 就说是无穷间断：它在 0 附近振荡，极限不存在但函数值有界，属于第二类振荡间断，不是无穷间断。',
      '分段函数在分界点只验证一侧，或者忘记 $f(x_0)$ 由哪一段定义，导致参数算错。',
    ],
    examples: [
      {
        q: '讨论 $f(x)=\\frac{x^2-1}{x-1}$ 在 $x=1$ 处的连续性；若是间断点，指出类型。',
        solution:
          '$f$ 在 $x=1$ 无定义。$x\\ne1$ 时 $f(x)=x+1$，故 $\\lim_{x\\to1}f(x)=2$。极限存在但函数值不存在，属于可去间断点；补充定义 $f(1)=2$ 后函数在 1 处连续。检验：补充定义后 $\\lim_{x\\to1}f(x)=2=f(1)$，满足连续定义。',
      },
      {
        q: '证明方程 $x^3+x-1=0$ 在 $(0,1)$ 内至少有一个实根。',
        solution:
          '令 $f(x)=x^3+x-1$，多项式在 $[0,1]$ 上连续。$f(0)=-1<0$，$f(1)=1+1-1=1>0$，由零点定理，存在 $\\xi\\in(0,1)$ 使 $f(\\xi)=0$。检验：$f$ 在 $[0,1]$ 上连续且端点异号，两个条件都满足；结论只保证至少一个根，不排除更多根。',
      },
    ],
    connection:
      '前置「极限的计算」是连续性的直接工具：连续就是用极限定义的，判断间断点类型也要算左右极限。学完它才能定义导数——可导必连续，所以连续性是可导性的第一道门槛；零点定理还是证明方程有根、讨论函数性态的基本手段。',
    advanced:
      '考研常考间断点分类、分段函数连续性求参数、零点定理证明根的存在；数二数三还会把连续性与渐近线、方程根的个数放在一起考。',
  },

  'c-deriv-def': {
    summary:
      '导数是一点处函数值随自变量变化的瞬时变化率，几何上是切线斜率；微分是用线性函数局部近似函数增量的那一部分。',
    keyPoints: [
      '导数定义：$f^{\\prime}(x_0)=\\lim_{\\Delta x\\to0}\\frac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}$，也可写成 $\\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0}$。它是函数增量与自变量增量之比的极限，即瞬时变化率。',
      '几何意义：$f^{\\prime}(x_0)$ 是曲线 $y=f(x)$ 在点 $(x_0,f(x_0))$ 处切线的斜率，切线方程为 $y-f(x_0)=f^{\\prime}(x_0)(x-x_0)$。物理上，位移对时间的导数是瞬时速度。',
      '可导必连续：因为可导意味着差商的极限存在，乘以 $\\Delta x$ 后 $\\Delta y\\to0$，所以 $f$ 在 $x_0$ 连续。反过来不成立，连续不一定可导。',
      '$|x|$ 在 0 处是标准反例：它连续，但左导数为 $-1$、右导数为 1，左右导数不相等，所以不可导。判断分段函数在分界点是否可导，必须分别算左右导数。',
      '微分：若增量能写成 $\\Delta y=f^{\\prime}(x_0)\\Delta x+o(\\Delta x)$，则称 $f$ 在 $x_0$ 可微，线性主部 $dy=f^{\\prime}(x_0)\\,dx$ 就是微分。一元函数中「可导」与「可微」等价。',
      '用导数定义求极限时注意增量形式：$\\lim_{h\\to0}\\frac{f(x_0+h)-f(x_0-h)}{2h}=f^{\\prime}(x_0)$，而分母是 $h$ 时结果是 $2f^{\\prime}(x_0)$。',
    ],
    formulas: [
      'f^{\\prime}(x_0)=\\lim_{\\Delta x\\to0}\\frac{f(x_0+\\Delta x)-f(x_0)}{\\Delta x}',
      'f^{\\prime}(x_0)=\\lim_{x\\to x_0}\\frac{f(x)-f(x_0)}{x-x_0}',
      '\\Delta y=f^{\\prime}(x_0)\\Delta x+o(\\Delta x)',
      'dy=f^{\\prime}(x_0)\\,dx',
      'y-f(x_0)=f^{\\prime}(x_0)(x-x_0)',
    ],
    pitfalls: [
      '把「连续」当成「可导」：$|x|$ 在 0 连续但左右导数不等，不可导；连续只是可导的必要条件。',
      '求分段函数在分界点的导数时直接套用某一侧的求导公式，而不按定义算左右导数，容易漏掉分界点本身。',
      '混淆 $\\Delta y$ 与 $dy$：$dy=f^{\\prime}(x_0)\\Delta x$ 是增量的线性主部，$\\Delta y-dy=o(\\Delta x)$；$\\Delta x$ 较大时两者差别不能忽略。',
      '导数定义中的增量形式写错：$\\lim_{h\\to0}\\frac{f(x_0+h)-f(x_0-h)}{h}=2f^{\\prime}(x_0)$，不是 $f^{\\prime}(x_0)$。',
    ],
    examples: [
      {
        q: '用定义求 $f(x)=x^2$ 在 $x=1$ 处的导数。',
        solution:
          '$f^{\\prime}(1)=\\lim_{h\\to0}\\frac{(1+h)^2-1}{h}=\\lim_{h\\to0}\\frac{2h+h^2}{h}=\\lim_{h\\to0}(2+h)=2$。检验：用公式 $(x^2)^{\\prime}=2x$，在 $x=1$ 得 2，与定义计算一致。这里 $h$ 可正可负，所以是双侧极限。',
      },
      {
        q: '讨论 $f(x)=|x|$ 在 $x=0$ 处的连续性与可导性。',
        solution:
          '连续性：$\\lim_{x\\to0}|x|=0=f(0)$，故连续。可导性：左导数 $\\lim_{h\\to0^-}\\frac{|h|-0}{h}=\\lim_{h\\to0^-}\\frac{-h}{h}=-1$；右导数 $\\lim_{h\\to0^+}\\frac{h}{h}=1$。左右导数存在但不相等，故 $f^{\\prime}(0)$ 不存在。检验：图像在 0 点是尖点，切线不唯一；这正好说明「连续不一定可导」。',
      },
    ],
    connection:
      '前置「连续性与间断点」提供了可导的必要条件：可导必连续，所以先会判断连续，才能讨论导数。学完它才能建立求导法则、用导数研究单调性和极值；中值定理里的 $f^{\\prime}(\\xi)$ 也完全依赖这个定义。',
    advanced:
      '考研喜欢用导数定义考「某点可导性」和「抽象函数极限」，特别是分段函数分界点、$|x|$ 型、$x^2\\sin\\frac{1}{x}$ 型；数一数二还会考微分形式不变性。',
  },

  'c-deriv-rules': {
    summary:
      '求导法则把复杂函数的导数拆成基本初等函数的导数：四则法则、链式法则、隐函数求导、参数方程求导，高阶导数则是对导数反复求导。',
    keyPoints: [
      '基本导数表是地基：$(x^\\alpha)^{\\prime}=\\alpha x^{\\alpha-1}$，$(\\sin x)^{\\prime}=\\cos x$，$(\\cos x)^{\\prime}=-\\sin x$，$(e^x)^{\\prime}=e^x$，$(a^x)^{\\prime}=a^x\\ln a$，$(\\ln x)^{\\prime}=\\frac{1}{x}$，$(\\arctan x)^{\\prime}=\\frac{1}{1+x^2}$，$(\\arcsin x)^{\\prime}=\\frac{1}{\\sqrt{1-x^2}}$。',
      '四则法则：$(u\\pm v)^{\\prime}=u^{\\prime}\\pm v^{\\prime}$，$(uv)^{\\prime}=u^{\\prime}v+uv^{\\prime}$，$(\\frac{u}{v})^{\\prime}=\\frac{u^{\\prime}v-uv^{\\prime}}{v^2}$。商的法则分子顺序不能反，分母要平方。',
      '复合函数用链式法则：$y=f(g(x))$ 的导数是 $f^{\\prime}(g(x))g^{\\prime}(x)$。由外向内逐层求导，每一层都要乘以内层导数，复合几层就乘几次。',
      '隐函数求导：方程两边同时对 $x$ 求导，把 $y$ 看成 $y(x)$，遇到 $y$ 或 $y$ 的函数时用链式法则多乘一个 $y^{\\prime}$，然后解出 $y^{\\prime}$；求二阶导时再对 $x$ 求导一次并代入 $y^{\\prime}$。',
      '参数方程求导：$x=\\varphi(t)$、$y=\\psi(t)$ 时 $\\frac{dy}{dx}=\\frac{\\psi^{\\prime}(t)}{\\varphi^{\\prime}(t)}$。二阶导要再对 $t$ 求导一次，再除以 $\\varphi^{\\prime}(t)$，即 $\\frac{d^2y}{dx^2}=\\frac{(\\psi^{\\prime}/\\varphi^{\\prime})^{\\prime}}{\\varphi^{\\prime}}$，不能直接写 $\\frac{\\psi^{\\prime\\prime}}{\\varphi^{\\prime\\prime}}$。',
      '高阶导数是对导数再求导。乘积的 $n$ 阶导用莱布尼茨公式 $(uv)^{(n)}=\\sum_{k=0}^{n}C_n^k u^{(k)}v^{(n-k)}$；常见结论：$(e^{ax})^{(n)}=a^ne^{ax}$，$(\\sin x)^{(n)}=\\sin(x+\\frac{n\\pi}{2})$。',
    ],
    formulas: [
      '(uv)^{\\prime}=u^{\\prime}v+uv^{\\prime}',
      '\\left(\\frac{u}{v}\\right)^{\\prime}=\\frac{u^{\\prime}v-uv^{\\prime}}{v^2}',
      '\\frac{dy}{dx}=f^{\\prime}(u)g^{\\prime}(x),\\quad u=g(x)',
      '\\frac{dy}{dx}=\\frac{\\psi^{\\prime}(t)}{\\varphi^{\\prime}(t)}',
      '\\frac{d^2y}{dx^2}=\\frac{\\psi^{\\prime\\prime}(t)\\varphi^{\\prime}(t)-\\psi^{\\prime}(t)\\varphi^{\\prime\\prime}(t)}{[\\varphi^{\\prime}(t)]^3}',
      '(uv)^{(n)}=\\sum_{k=0}^{n}C_n^k u^{(k)}v^{(n-k)}',
    ],
    pitfalls: [
      '链式法则漏乘内层导数：$(\\sin 2x)^{\\prime}=2\\cos 2x$，不是 $\\cos 2x$；复合层数越多越容易漏。',
      '商的导数分子顺序写反：$(\\frac{u}{v})^{\\prime}=\\frac{u^{\\prime}v-uv^{\\prime}}{v^2}$，分子是「前导后不导减前不导后导」，分母要平方。',
      '隐函数求导忘记 $y$ 是 $x$ 的函数：对 $y^2$ 求导得 $2yy^{\\prime}$，不是 $2y$；求二阶导时还要把 $y^{\\prime}$ 的表达式代回去。',
      '参数方程二阶导直接写成 $\\frac{\\psi^{\\prime\\prime}(t)}{\\varphi^{\\prime\\prime}(t)}$：正确做法是先求 $\\frac{dy}{dx}$，再对 $t$ 求导并除以 $\\varphi^{\\prime}(t)$。',
    ],
    examples: [
      {
        q: '求 $y=e^{\\sin x}$ 的导数。',
        solution:
          '外层是 $e^u$，内层是 $u=\\sin x$。$y^{\\prime}=e^{\\sin x}\\cos x$。检验：在 $x=0$ 处，$y^{\\prime}=e^0\\times1=1$；用数值差商 $\\frac{e^{\\sin h}-1}{h}$ 在 $h$ 很小时也接近 1，吻合。',
      },
      {
        q: '设 $x=t^2$，$y=t^3$（$t>0$），求 $\\frac{dy}{dx}$ 与 $\\frac{d^2y}{dx^2}$。',
        solution:
          '$\\frac{dy}{dx}=\\frac{dy/dt}{dx/dt}=\\frac{3t^2}{2t}=\\frac{3t}{2}$。再对 $t$ 求导并除以 $\\frac{dx}{dt}$：$\\frac{d^2y}{dx^2}=\\frac{3/2}{2t}=\\frac{3}{4t}$。检验：由 $x=t^2$ 得 $t=\\sqrt{x}$，$y=x^{3/2}$，于是 $y^{\\prime}=\\frac{3}{2}x^{1/2}$，$y^{\\prime\\prime}=\\frac{3}{4}x^{-1/2}=\\frac{3}{4\\sqrt{x}}=\\frac{3}{4t}$，与参数方程结果一致。',
      },
    ],
    connection:
      '前置「导数与微分的概念」给出了导数的定义和可导性判断；「导数的概念与应用」提供了高中阶段的基本求导公式和变化率直观。学完它才能计算中值定理里的 $f^{\\prime}(\\xi)$、判断单调性，也才能反过来做不定积分；求导不熟，后面的所有计算都会被拖住。',
    advanced:
      '求导是考研计算的基本功，隐函数、参数方程、高阶导数是数一数二的高频点；数三偏重经济应用中的边际与弹性。',
  },

  'c-mvt': {
    summary:
      '罗尔、拉格朗日、柯西中值定理把区间上的整体信息与某点的导数联系起来：只要函数足够光滑，总能在区间内部找到一个点，使该点的导数等于某个平均变化率。',
    keyPoints: [
      '罗尔定理：$f$ 在 $[a,b]$ 连续、在 $(a,b)$ 可导、且 $f(a)=f(b)$，则存在 $\\xi\\in(a,b)$ 使 $f^{\\prime}(\\xi)=0$。几何上两端等高，中间必有水平切线。',
      '拉格朗日中值定理：$f$ 在 $[a,b]$ 连续、在 $(a,b)$ 可导，则存在 $\\xi\\in(a,b)$ 使 $f(b)-f(a)=f^{\\prime}(\\xi)(b-a)$。它把函数在区间上的总增量与某点的瞬时变化率联系起来；罗尔定理是 $f(a)=f(b)$ 的特例。',
      '柯西中值定理：$f,g$ 在 $[a,b]$ 连续、在 $(a,b)$ 可导，且 $g^{\\prime}(x)\\ne0$，则存在 $\\xi$ 使 $\\frac{f(b)-f(a)}{g(b)-g(a)}=\\frac{f^{\\prime}(\\xi)}{g^{\\prime}(\\xi)}$。取 $g(x)=x$ 就得到拉格朗日，所以柯西是拉格朗日的推广；拉格朗日又是罗尔的推广。',
      '三者的条件要逐条核对：闭区间连续、开区间可导，以及附加条件（罗尔的 $f(a)=f(b)$、柯西的 $g^{\\prime}(x)\\ne0$）。少一条结论就可能不成立。',
      '证明题的套路：把要证的等式中的 $\\xi$ 换成 $x$，移项构造 $F(x)$，使 $F^{\\prime}(x)$ 正好出现目标式，再对 $F$ 用罗尔定理。常见辅助函数有 $f(x)e^{\\lambda x}$、$\\frac{f(x)}{x}$、$f(x)-kx$ 等。',
      '中值定理只保证 $\\xi$ 存在，不给出位置，也不保证唯一；常用它证明不等式、方程根的存在性和恒等式，估计 $f^{\\prime}$ 的范围。',
    ],
    formulas: [
      'f^{\\prime}(\\xi)=0',
      'f(b)-f(a)=f^{\\prime}(\\xi)(b-a)',
      '\\frac{f(b)-f(a)}{g(b)-g(a)}=\\frac{f^{\\prime}(\\xi)}{g^{\\prime}(\\xi)}',
      'F(x)=f(x)e^{\\lambda x}',
      '\\frac{f(b)-f(a)}{b-a}=f^{\\prime}(\\xi)',
    ],
    pitfalls: [
      '忽略定理条件：只连续不验证开区间可导，或者不检查 $f(a)=f(b)$（罗尔）、$g^{\\prime}(x)\\ne0$（柯西），就直接使用结论。',
      '把中值定理的 $\\xi$ 当成可以具体求出的点：定理只保证存在，很多题里 $\\xi$ 的位置无法确定，也不需要确定。',
      '证明题里直接对目标等式两边求导，而不是构造辅助函数后用罗尔定理；这样得到的不是证明，只是把结论又写了一遍。',
      '柯西中值定理忘记验证 $g^{\\prime}(x)\\ne0$：例如 $g(x)=x^2$ 在 $[-1,1]$ 上 $g^{\\prime}(0)=0$，且 $g(1)=g(-1)$，分母为 0，定理不能用。',
    ],
    examples: [
      {
        q: '设 $f$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导，且 $f(0)=f(1)=0$。证明存在 $\\xi\\in(0,1)$ 使 $f^{\\prime}(\\xi)=f(\\xi)$。',
        solution:
          '构造 $F(x)=e^{-x}f(x)$。$F$ 在 $[0,1]$ 连续、在 $(0,1)$ 可导，且 $F(0)=F(1)=0$。由罗尔定理，存在 $\\xi$ 使 $F^{\\prime}(\\xi)=0$。而 $F^{\\prime}(x)=e^{-x}[f^{\\prime}(x)-f(x)]$，$e^{-\\xi}\\ne0$，故 $f^{\\prime}(\\xi)-f(\\xi)=0$，即 $f^{\\prime}(\\xi)=f(\\xi)$。检验：把结论代回 $F^{\\prime}$ 的表达式，确实使 $F^{\\prime}(\\xi)=0$；辅助函数的作用是把 $f^{\\prime}-f$ 整体变成某个函数的导数。',
      },
      {
        q: '证明对任意实数 $x,y$，$|\\sin x-\\sin y|\\le|x-y|$。',
        solution:
          '若 $x=y$，两边为 0，结论成立。若 $x\\ne y$，不妨设 $x<y$，对 $f(t)=\\sin t$ 在 $[x,y]$ 上用拉格朗日中值定理：存在 $\\xi\\in(x,y)$ 使 $\\sin y-\\sin x=\\cos\\xi\\cdot(y-x)$。取绝对值，$|\\sin y-\\sin x|=|\\cos\\xi||y-x|\\le|y-x|$。检验：$x=y$ 时两边为 0；$x\\ne y$ 时放缩只用到了 $|\\cos\\xi|\\le1$，逻辑完整。',
      },
    ],
    connection:
      '前置「求导法则与高阶导数」是使用中值定理的计算前提：构造辅助函数后要能正确求导，才能把 $F^{\\prime}(\\xi)=0$ 翻译回目标等式。学完它才能证明单调性、极值第一充分条件，也才能理解泰勒公式的余项；中值定理是「用导数研究函数」的总开关。',
    advanced:
      '中值定理证明题是数一数二的压轴常客，常见套路是构造辅助函数、双中值、与单调性或积分结合；数三也会考但难度略低。',
  },

  'c-monotone': {
    summary:
      '用一阶导数的符号判断函数升降，用驻点和不可导点找极值，再比较端点求闭区间最值。',
    keyPoints: [
      '单调性判定：在区间 $I$ 上，$f^{\\prime}(x)>0$ 则 $f$ 严格递增，$f^{\\prime}(x)<0$ 则严格递减；$f^{\\prime}(x)\\ge0$ 且等号只在孤立点成立时，仍然严格递增。反过来，可导的递增函数满足 $f^{\\prime}(x)\\ge0$。',
      '极值的必要条件：若 $x_0$ 是定义域的内点，$f$ 在 $x_0$ 可导且取极值，则 $f^{\\prime}(x_0)=0$（费马引理）。但 $f^{\\prime}(x_0)=0$ 只是驻点，不一定是极值，例如 $x^3$ 在 0。',
      '极值也可能出现在不可导点，例如 $|x|$ 在 0 处取极小值但 $f^{\\prime}(0)$ 不存在。所以求极值的候选点包括驻点和不可导点，两者都不能漏。',
      '第一充分条件看 $f^{\\prime}$ 在 $x_0$ 两侧是否变号：由正变负为极大值，由负变正为极小值，不变号则不是极值。第二充分条件：$f^{\\prime}(x_0)=0$ 且 $f^{\\prime\\prime}(x_0)<0$ 为极大，$f^{\\prime\\prime}(x_0)>0$ 为极小；$f^{\\prime\\prime}(x_0)=0$ 时失效。',
      '求极值的步骤：确定定义域，求 $f^{\\prime}$，找出驻点和不可导点，列表判断 $f^{\\prime}$ 的符号变化，再算极值。',
      '闭区间上的最值：把所有极值候选点和两个端点的函数值都算出来比较，最大的是最大值，最小的是最小值。实际问题先建立目标函数并写清定义域，再走同一套步骤。',
    ],
    formulas: [
      'f^{\\prime}(x)>0\\quad(x\\in I)',
      'f^{\\prime}(x)<0\\quad(x\\in I)',
      'f^{\\prime}(x_0)=0',
      'f^{\\prime}(x_0)=0,\\quad f^{\\prime\\prime}(x_0)<0',
      'f^{\\prime}(x_0)=0,\\quad f^{\\prime\\prime}(x_0)>0',
      '\\max_{[a,b]}f(x)=\\max\\{f(a),f(b),f(x_1),\\dots,f(x_k)\\}',
    ],
    pitfalls: [
      '把驻点直接当极值点：$x^3$ 在 0 处 $f^{\\prime}(0)=0$，但函数单调递增，0 不是极值点。',
      '求极值时漏掉不可导点：$|x|$ 在 0 处取极小值，但 $f^{\\prime}(0)$ 不存在；只找 $f^{\\prime}=0$ 会漏解。',
      '由 $f^{\\prime\\prime}(x_0)=0$ 就断言不是极值：$x^4$ 在 0 处 $f^{\\prime}(0)=f^{\\prime\\prime}(0)=0$，但仍是极小值；第二充分条件失效时要退回第一充分条件。',
      '求闭区间最值时只比较极值点，忘记算两个端点；也可能把单调区间的并集写成一个区间，例如 $\\frac{1}{x}$ 在 $(-\\infty,0)$ 和 $(0,+\\infty)$ 上分别递减，但不能说在并集上递减。',
    ],
    examples: [
      {
        q: '求 $f(x)=x^3-3x$ 的单调区间与极值。',
        solution:
          '$f^{\\prime}=3x^2-3=3(x-1)(x+1)$。$f^{\\prime}>0$ 当 $x<-1$ 或 $x>1$，$f^{\\prime}<0$ 当 $-1<x<1$。所以递增区间为 $(-\\infty,-1)$ 和 $(1,+\\infty)$，递减区间为 $(-1,1)$。$x=-1$ 处 $f^{\\prime}$ 由正变负，极大值 $f(-1)=2$；$x=1$ 处由负变正，极小值 $f(1)=-2$。检验：$f^{\\prime\\prime}=6x$，$f^{\\prime\\prime}(-1)=-6<0$ 确为极大，$f^{\\prime\\prime}(1)=6>0$ 确为极小。',
      },
      {
        q: '求 $f(x)=x^3-3x$ 在 $[0,3]$ 上的最大值与最小值。',
        solution:
          '由上一题，$f$ 在 $[0,1)$ 递减、在 $(1,3]$ 递增，候选点为端点 0、3 和极小值点 1。$f(0)=0$，$f(1)=-2$，$f(3)=27-9=18$。比较得最大值 18，最小值 $-2$。检验：18 在右端点取到，$-2$ 在内部极小值点取到，端点与驻点都检查过，没有遗漏。',
      },
    ],
    connection:
      '前置「微分中值定理」是单调性判定的理论基础：$f^{\\prime}$ 的符号控制 $f$ 的升降，正是拉格朗日中值定理的直接推论；极值第一充分条件也由中值定理推出。学完它才能讨论凹凸性、作函数图像，也才能解最值应用题。',
    advanced:
      '单调性与极值是考研应用题（最值、不等式证明、方程根个数）的基础；数三常考经济最值，数一数二常考曲线、几何最值。',
  },

  'c-concavity': {
    summary:
      '二阶导数的符号决定曲线弯曲的方向，凹凸性改变的点就是拐点；把单调性、极值、凹凸性和渐近线合起来，就能画出函数图像。',
    keyPoints: [
      '凹凸性看二阶导数：在区间上 $f^{\\prime\\prime}(x)>0$ 时曲线为凹（下凸，碗口向上），$f^{\\prime\\prime}(x)<0$ 时为凸（上凸，碗口向下）。不同教材对「凹」「凸」的叫法可能相反，做题时以 $f^{\\prime\\prime}$ 的符号为准。',
      '对连续函数，也可以用弦与弧的位置关系定义：$f(\\frac{x_1+x_2}{2})<\\frac{f(x_1)+f(x_2)}{2}$ 为凹，反之为凸。这个定义不依赖二阶导数，但计算时还是用 $f^{\\prime\\prime}$ 方便。',
      '拐点是曲线凹凸性改变的点，写成 $(x_0,f(x_0))$。若 $f^{\\prime\\prime}(x_0)$ 存在且点 $(x_0,f(x_0))$ 是拐点，则 $f^{\\prime\\prime}(x_0)=0$；但 $f^{\\prime\\prime}(x_0)=0$ 不一定是拐点，例如 $x^4$ 在 0。',
      '判断拐点：求 $f^{\\prime\\prime}$，找出 $f^{\\prime\\prime}=0$ 的点和 $f^{\\prime\\prime}$ 不存在的点；在 $f$ 连续的前提下，再检查这些点两侧 $f^{\\prime\\prime}$ 是否变号，变号才是拐点。拐点也可能出现在二阶导数不存在的点。',
      '渐近线要分方向看：若 $x\\to+\\infty$ 或 $x\\to-\\infty$ 时 $f(x)\\to b$，则 $y=b$ 是那一侧的水平渐近线；若 $x\\to a^+$ 或 $x\\to a^-$ 时 $f(x)\\to\\infty$，则 $x=a$ 是垂直渐近线；斜渐近线 $y=kx+b$ 的 $k,b$ 要在同一侧求：$k=\\lim_{x\\to+\\infty}\\frac{f(x)}{x}$、$b=\\lim_{x\\to+\\infty}[f(x)-kx]$，$x\\to-\\infty$ 同理，且 $k\\ne0$、$b$ 有限。',
      '作图的顺序：定义域与奇偶周期、截距、$f^{\\prime}$ 定单调区间和极值、$f^{\\prime\\prime}$ 定凹凸区间和拐点、渐近线，最后描点连线。单调性和凹凸性要分别列表，不能混在一起。',
    ],
    formulas: [
      'f^{\\prime\\prime}(x)>0',
      'f^{\\prime\\prime}(x)<0',
      'f\\left(\\frac{x_1+x_2}{2}\\right)<\\frac{f(x_1)+f(x_2)}{2}',
      'f^{\\prime\\prime}(x_0)=0',
      'k=\\lim_{x\\to+\\infty}\\frac{f(x)}{x},\\quad b=\\lim_{x\\to+\\infty}[f(x)-kx]',
    ],
    pitfalls: [
      '把 $f^{\\prime\\prime}(x_0)=0$ 直接当拐点：$x^4$ 在 0 处 $f^{\\prime\\prime}(0)=0$，但两侧 $f^{\\prime\\prime}$ 都为正，凹凸性没有改变，不是拐点。',
      '凹凸名称记反：不同教材对「凹」「凸」的定义可能相反，判断时不要死记名称，要看 $f^{\\prime\\prime}$ 的符号和曲线开口方向。',
      '拐点只写横坐标 $x_0$：拐点是曲线上的点，必须写成 $(x_0,f(x_0))$。',
      '找垂直渐近线时只看分母零点，不验证单侧极限是否为无穷；例如 $\\frac{\\sin x}{x}$ 在 0 处分母为 0，但极限为 1，没有垂直渐近线。',
    ],
    examples: [
      {
        q: '求 $f(x)=x^3-3x^2+1$ 的凹凸区间与拐点。',
        solution:
          '$f^{\\prime}=3x^2-6x$，$f^{\\prime\\prime}=6x-6=6(x-1)$。$x<1$ 时 $f^{\\prime\\prime}<0$，曲线为凸（上凸）；$x>1$ 时 $f^{\\prime\\prime}>0$，曲线为凹（下凸）。$f^{\\prime\\prime}$ 在 1 两侧变号，且 $f(1)=1-3+1=-1$，故拐点为 $(1,-1)$。检验：把 $x=1$ 代入 $f^{\\prime\\prime}$ 得 0，且两侧符号确实相反，符合拐点的判定条件。',
      },
      {
        q: '求曲线 $y=\\frac{x^2}{x-1}$ 的渐近线。',
        solution:
          '先做多项式除法：$\\frac{x^2}{x-1}=x+1+\\frac{1}{x-1}$。当 $x\\to1$ 时，$\\frac{1}{x-1}\\to\\infty$，故 $x=1$ 是垂直渐近线。当 $x\\to\\infty$ 时，$y-(x+1)=\\frac{1}{x-1}\\to0$，故 $y=x+1$ 是斜渐近线；同时没有水平渐近线。检验：分别取 $x=10$ 和 $x=100$，$y-(x+1)$ 分别为 $\\frac{1}{9}$ 和 $\\frac{1}{99}$，确实趋于 0。',
      },
    ],
    connection:
      '前置「单调性、极值与最值」给出了看一阶导数符号的整套流程；凹凸性只是把同样的思想再用到 $f^{\\prime}$ 上，看 $f^{\\prime\\prime}$ 的符号。学完它才能完整作图、求斜渐近线，也为泰勒公式中「用二阶导数判断弯曲方向」提供直观。',
    advanced:
      '凹凸性、拐点、渐近线是数一数二作图和不等式证明的工具；数三常考曲线渐近线与函数图形。',
  },

  'c-taylor': {
    summary:
      '泰勒公式用一点处的各阶导数构造多项式，在局部逼近函数；佩亚诺余项说明误差的阶，拉格朗日余项给出误差的定量表达式。',
    keyPoints: [
      '泰勒公式用 $x_0$ 处的各阶导数构造多项式，在 $x_0$ 附近逼近 $f(x)$：$f(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(x_0)}{k!}(x-x_0)^k+R_n(x)$。$x_0=0$ 时叫麦克劳林公式。',
      '佩亚诺余项：$R_n(x)=o((x-x_0)^n)$，只说明 $x\\to x_0$ 时误差是比 $(x-x_0)^n$ 高阶的无穷小。它适合求极限、判断无穷小的阶，但不能给出具体误差上界。',
      '拉格朗日余项：$R_n(x)=\\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}$，其中 $\\xi$ 介于 $x_0$ 与 $x$ 之间。它给出了误差的表达式，适合估计误差和证明不等式，但要求 $f^{(n+1)}$ 存在。',
      '常用麦克劳林展开要背熟：$e^x=1+x+\\frac{x^2}{2!}+\\cdots$，$\\sin x=x-\\frac{x^3}{3!}+\\cdots$，$\\cos x=1-\\frac{x^2}{2!}+\\frac{x^4}{4!}-\\cdots$，$\\ln(1+x)=x-\\frac{x^2}{2}+\\frac{x^3}{3}-\\cdots$，$(1+x)^\\alpha=1+\\alpha x+\\frac{\\alpha(\\alpha-1)}{2}x^2+\\cdots$。',
      '用泰勒求极限时，展开到分子分母中第一个不抵消的阶为止；加减法中不要用等价无穷小代替泰勒，否则容易丢掉主部。展开阶数不够是这类题最常见的错误。',
      '泰勒公式是拉格朗日中值定理的推广：$n=0$ 时 $f(x)=f(x_0)+f^{\\prime}(\\xi)(x-x_0)$，就是拉格朗日中值定理。所以中值定理的「存在 $\\xi$」和泰勒的「余项」是同一件事的不同精度版本。',
    ],
    formulas: [
      'f(x)=\\sum_{k=0}^{n}\\frac{f^{(k)}(x_0)}{k!}(x-x_0)^k+o((x-x_0)^n)',
      'R_n(x)=\\frac{f^{(n+1)}(\\xi)}{(n+1)!}(x-x_0)^{n+1}',
      'e^x=1+x+\\frac{x^2}{2!}+\\cdots+\\frac{x^n}{n!}+o(x^n)',
      '\\sin x=x-\\frac{x^3}{3!}+o(x^3),\\quad\\cos x=1-\\frac{x^2}{2!}+o(x^2)',
      '\\ln(1+x)=x-\\frac{x^2}{2}+\\frac{x^3}{3}+o(x^3)',
      '(1+x)^\\alpha=1+\\alpha x+\\frac{\\alpha(\\alpha-1)}{2}x^2+o(x^2)',
    ],
    pitfalls: [
      '把佩亚诺余项当成误差估计：$o((x-x_0)^n)$ 只说明误差的阶，不能给出具体上界；要估计误差必须用拉格朗日余项。',
      '展开阶数不够：分子分母抵消后，第一个非零项可能被截断，导致极限算成 0 或算错；应展开到第一个不抵消的阶。',
      '拉格朗日余项中的 $\\xi$ 写成固定点：$\\xi$ 介于 $x_0$ 与 $x$ 之间，随 $x$ 变化，不能当作常数代入具体计算。',
      '阶乘漏写：$n$ 阶泰勒项的分母是 $n!$，不是 $n$；$x^4$ 项要除以 $4!$，不是 4。',
    ],
    examples: [
      {
        q: '用泰勒公式求 $\\lim_{x\\to0}\\frac{e^x-1-x}{x^2}$。',
        solution:
          '$e^x=1+x+\\frac{x^2}{2}+o(x^2)$，所以 $e^x-1-x=\\frac{x^2}{2}+o(x^2)$，原式为 $\\lim_{x\\to0}\\frac{\\frac{x^2}{2}+o(x^2)}{x^2}=\\frac{1}{2}$。检验：用洛必达法则两次，$\\lim_{x\\to0}\\frac{e^x-1}{2x}=\\lim_{x\\to0}\\frac{e^x}{2}=\\frac{1}{2}$，结果一致。',
      },
      {
        q: '用 $n=2$ 的泰勒公式（拉格朗日余项）估计 $e^{0.1}$，并给出误差上界。',
        solution:
          '$e^x=1+x+\\frac{x^2}{2}+R_2(x)$，$R_2(x)=\\frac{e^\\xi}{6}x^3$，$\\xi$ 在 0 与 $x$ 之间。取 $x=0.1$，得 $e^{0.1}\\approx1+0.1+0.005=1.105$。误差 $|R_2|\\le\\frac{e^{0.1}(0.1)^3}{6}$。因为 $e^{0.1}<2$，所以 $|R_2|<\\frac{2\\times0.001}{6}\\approx0.000333$。检验：$e^{0.1}\\approx1.105170$，与近似值 1.105 的差约为 0.00017，确实小于 0.000333。',
      },
    ],
    connection:
      '前置「微分中值定理」提供了「存在 $\\xi$」的余项思想，$n=0$ 的泰勒公式就是拉格朗日中值定理；「单调性、极值与最值」提供了估计误差时常用的有界性、最值工具。学完它才能把极限、不等式、级数展开统一到多项式逼近的框架里。',
    advanced:
      '泰勒公式是数一数二极限与不等式证明的「降维」工具，也直接用于级数展开；数三要求较低，但常用麦克劳林展开求极限。',
  },
};

export const questions: Question[] = [
  // ── c-fn-limit ──────────────────────────────────────────────
  {
    id: 'q-c-fn-limit-1',
    node: 'c-fn-limit',
    type: 'single',
    level: 2,
    stem: '设 $f(x)=\\frac{x^2-4}{x-2}$（$x\\ne2$），且 $f(2)=0$，则 $\\lim_{x\\to2}f(x)$ 等于（ ）',
    options: ['$0$', '$2$', '$4$', '不存在'],
    answer: 'C',
    explain:
      '在 $x\\ne2$ 时 $f(x)=x+2$，所以极限为 4。$f(2)=0$ 不影响极限；选 A 是把函数值当成了极限，选 D 是看到分母为零就误以为极限不存在。',
    hint: '先约掉分子分母的公因式，再看 $x\\to2$ 时剩下的式子。',
    tags: ['概念', '易错'],
  },
  {
    id: 'q-c-fn-limit-2',
    node: 'c-fn-limit',
    also: ['c-continuity'],
    type: 'single',
    level: 3,
    stem: '设 $f(x)=\\begin{cases}e^x,&x<0\\\\ a+x,&x\\ge0\\end{cases}$，若 $\\lim_{x\\to0}f(x)$ 存在，则 $a=$（ ）',
    options: ['$0$', '$1$', '$e$', '不存在'],
    answer: 'B',
    explain:
      '左极限为 $e^0=1$，右极限为 $a+0=a$。极限存在要求左右极限相等，所以 $a=1$。选 C 是只算了左极限，选 D 是误以为分段点处的极限一定不存在。',
    hint: '分界点处分别算 $x\\to0^-$ 和 $x\\to0^+$ 的极限。',
    tags: ['计算'],
  },
  {
    id: 'q-c-fn-limit-3',
    node: 'c-fn-limit',
    type: 'single',
    level: 3,
    stem: '下列命题正确的是（ ）',
    options: [
      '若 $f(x_0)$ 存在，则 $\\lim_{x\\to x_0}f(x)$ 存在',
      '若 $\\lim_{x\\to x_0}f(x)$ 存在，则 $f(x_0)$ 存在',
      '$\\lim_{x\\to x_0}f(x)$ 是否存在只取决于 $x_0$ 的某个去心邻域内的函数值',
      '若 $\\lim_{x\\to x_0^-}f(x)$ 与 $\\lim_{x\\to x_0^+}f(x)$ 都存在，则 $\\lim_{x\\to x_0}f(x)$ 存在',
    ],
    answer: 'C',
    explain:
      '极限只看去心邻域，与 $f(x_0)$ 无关，所以 C 正确。A、B 都把函数值与极限混为一谈；D 忽略了左右极限可能不相等，例如符号函数在 0 处左右极限分别为 $-1$ 和 $1$。',
    hint: '逐条找反例：函数值存在但极限不存在、极限存在但函数值不存在、左右极限都存在但不相等。',
    tags: ['概念'],
  },
  {
    id: 'q-c-fn-limit-4',
    node: 'c-fn-limit',
    type: 'single',
    level: 4,
    stem: '用 $\\varepsilon$-$\\delta$ 定义证明 $\\lim_{x\\to3}(2x-1)=5$ 时，对任意 $\\varepsilon>0$，可取 $\\delta=$（ ）',
    options: ['$\\varepsilon$', '$\\frac{\\varepsilon}{2}$', '$2\\varepsilon$', '$3\\varepsilon$'],
    answer: 'B',
    explain:
      '$|(2x-1)-5|=|2x-6|=2|x-3|$，要使它小于 $\\varepsilon$，只需 $|x-3|<\\frac{\\varepsilon}{2}$，故取 $\\delta=\\frac{\\varepsilon}{2}$。选 A、C、D 的 $\\delta$ 都大于 $\\frac{\\varepsilon}{2}$，当 $|x-3|$ 接近 $\\delta$ 时不能保证 $2|x-3|<\\varepsilon$。',
    hint: '先把 $|f(x)-A|$ 化成「常数乘以 $|x-x_0|$」的形式。',
    tags: ['概念', '计算'],
  },

  // ── c-limit-calc ────────────────────────────────────────────
  {
    id: 'q-c-limit-calc-1',
    node: 'c-limit-calc',
    also: ['c-fn-limit'],
    type: 'single',
    level: 2,
    stem: '$\\lim_{x\\to0}\\frac{\\sin 3x}{x}=$（ ）',
    options: ['$0$', '$1$', '$3$', '不存在'],
    answer: 'C',
    explain:
      '由 $\\sin 3x\\sim3x$，原式为 $\\lim_{x\\to0}\\frac{3x}{x}=3$；也可以令 $u=3x$，化为 $3\\lim_{u\\to0}\\frac{\\sin u}{u}=3$。选 B 是漏乘了系数 3。',
    hint: '把 $3x$ 看成一个整体，凑成 $\\frac{\\sin u}{u}$ 的形式。',
    tags: ['计算'],
  },
  {
    id: 'q-c-limit-calc-2',
    node: 'c-limit-calc',
    type: 'single',
    level: 3,
    stem: '$\\lim_{x\\to0}\\frac{e^x-1-x}{x^2}=$（ ）',
    options: ['$0$', '$\\frac{1}{2}$', '$1$', '不存在'],
    answer: 'B',
    explain:
      '由 $e^x=1+x+\\frac{x^2}{2}+o(x^2)$，分子为 $\\frac{x^2}{2}+o(x^2)$，故极限为 $\\frac{1}{2}$。选 A 是只用 $e^x-1\\sim x$ 把分子换成 0，丢掉了 $\\frac{x^2}{2}$ 这一主部；也可用洛必达法则两次验证。',
    hint: '这是 $\\frac{0}{0}$ 型，展开到 $x^2$ 项，或连续用两次洛必达。',
    tags: ['计算', '易错'],
  },
  {
    id: 'q-c-limit-calc-3',
    node: 'c-limit-calc',
    type: 'single',
    level: 4,
    stem: '$\\lim_{n\\to\\infty}\\frac{1}{n}\\left(\\sin\\frac{\\pi}{n}+\\sin\\frac{2\\pi}{n}+\\cdots+\\sin\\frac{n\\pi}{n}\\right)=$（ ）',
    options: ['$0$', '$\\frac{1}{\\pi}$', '$\\frac{2}{\\pi}$', '$1$'],
    answer: 'C',
    explain:
      '这是 $\\int_0^1\\sin(\\pi x)\\,dx$ 的黎曼和，原式为 $\\left[-\\frac{\\cos(\\pi x)}{\\pi}\\right]_0^1=\\frac{2}{\\pi}$。选 A 是只看到 $\\frac{1}{n}\\to0$，忘了后面有 $n$ 项；选 B 是积分时漏掉了端点差带来的系数 2。',
    hint: '把和式写成 $\\frac{1}{n}\\sum f(\\frac{k}{n})$，认出 $f(x)=\\sin(\\pi x)$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-limit-calc-4',
    node: 'c-limit-calc',
    type: 'single',
    level: 5,
    stem: '$\\lim_{x\\to0}(\\cos x)^{1/x^2}=$（ ）',
    options: ['$e^{-1/2}$', '$e^{1/2}$', '$1$', '$e^{-1}$'],
    answer: 'A',
    explain:
      '这是 $1^\\infty$ 型。取对数，$\\ln$ 原式 $=\\lim_{x\\to0}\\frac{\\ln\\cos x}{x^2}=\\lim_{x\\to0}\\frac{-\\frac{x^2}{2}+o(x^2)}{x^2}=-\\frac{1}{2}$，故原式为 $e^{-1/2}$。选 C 是直接把底数的极限 1 代入，忽略了指数同时趋于无穷。',
    hint: '先取对数，把幂型化成 $\\frac{0}{0}$ 型，再用等价无穷小或洛必达。',
    tags: ['计算', '易错'],
  },

  // ── c-continuity ────────────────────────────────────────────
  {
    id: 'q-c-continuity-1',
    node: 'c-continuity',
    also: ['c-limit-calc'],
    type: 'single',
    level: 2,
    stem: '设 $f(x)=\\frac{x^2-9}{x-3}$（$x\\ne3$），$f(3)=a$。若 $f$ 在 $x=3$ 处连续，则 $a=$（ ）',
    options: ['$0$', '$3$', '$6$', '不存在'],
    answer: 'C',
    explain:
      '$x\\ne3$ 时 $f(x)=x+3$，故 $\\lim_{x\\to3}f(x)=6$。连续要求 $f(3)=\\lim_{x\\to3}f(x)$，所以 $a=6$。选 D 是混淆了「极限存在」与「函数无定义」。',
    hint: '连续的定义是极限值等于函数值，先算极限。',
    tags: ['计算'],
  },
  {
    id: 'q-c-continuity-2',
    node: 'c-continuity',
    type: 'single',
    level: 3,
    stem: '$x=0$ 是函数 $f(x)=\\arctan\\frac{1}{x}$ 的（ ）',
    options: ['可去间断点', '跳跃间断点', '无穷间断点', '振荡间断点'],
    answer: 'B',
    explain:
      '$x\\to0^+$ 时 $\\frac{1}{x}\\to+\\infty$，$\\arctan\\frac{1}{x}\\to\\frac{\\pi}{2}$；$x\\to0^-$ 时 $\\frac{1}{x}\\to-\\infty$，$\\arctan\\frac{1}{x}\\to-\\frac{\\pi}{2}$。左右极限都存在但不相等，所以是跳跃间断点。选 C 是没注意 $\\arctan$ 的值有界，选 D 是把它和 $\\sin\\frac{1}{x}$ 混为一谈。',
    hint: '分别算 $x\\to0^+$ 与 $x\\to0^-$ 时 $\\frac{1}{x}$ 的趋向，再看 $\\arctan$ 的取值。',
    tags: ['概念'],
  },
  {
    id: 'q-c-continuity-3',
    node: 'c-continuity',
    type: 'single',
    level: 3,
    stem: '下列方程在给定区间内一定有实根的是（ ）',
    options: [
      '$x^3+x-1=0$ 在 $(0,1)$ 内',
      '$e^x+1=0$ 在 $(-1,0)$ 内',
      '$\\frac{1}{x}-1=0$ 在 $(-1,1)$ 内',
      '$x^2+1=0$ 在 $(-1,1)$ 内',
    ],
    answer: 'A',
    explain:
      '令 $f(x)=x^3+x-1$，它在 $[0,1]$ 上连续，且 $f(0)=-1<0$、$f(1)=1>0$，由零点定理，$(0,1)$ 内至少有一个根。B 中 $e^x+1>0$ 恒成立；C 的根 $x=1$ 不在开区间 $(-1,1)$ 内，且函数在 $x=0$ 处无定义；D 无实根。',
    hint: '把每个选项移项成 $f(x)=0$，检查闭区间连续和端点异号。',
    tags: ['应用'],
  },
  {
    id: 'q-c-continuity-4',
    node: 'c-continuity',
    also: ['c-limit-calc'],
    type: 'single',
    level: 4,
    stem: '设 $f(x)=\\begin{cases}\\frac{1-\\cos x}{x^2},&x\\ne0\\\\ a,&x=0\\end{cases}$ 在 $x=0$ 处连续，则 $a=$（ ）',
    options: ['$0$', '$\\frac{1}{2}$', '$1$', '$2$'],
    answer: 'B',
    explain:
      '由 $1-\\cos x\\sim\\frac{x^2}{2}$，得 $\\lim_{x\\to0}\\frac{1-\\cos x}{x^2}=\\frac{1}{2}$。连续要求 $a=f(0)=\\frac{1}{2}$。选 A 是只看到分子趋于 0；选 C 是把 $1-\\cos x$ 误当成与 $x^2$ 等价，漏掉了系数 $\\frac{1}{2}$。',
    hint: '先算 $x\\ne0$ 时的极限，再令它等于 $f(0)$。',
    tags: ['计算'],
  },

  // ── c-deriv-def ─────────────────────────────────────────────
  {
    id: 'q-c-deriv-def-1',
    node: 'c-deriv-def',
    type: 'single',
    level: 2,
    stem: '设 $f(x)=x^3$，则 $f^{\\prime}(1)=$（ ）',
    options: ['$0$', '$1$', '$3$', '$\\frac{1}{3}$'],
    answer: 'C',
    explain:
      '由公式 $(x^3)^{\\prime}=3x^2$，在 $x=1$ 处得 3。选 B 是只代入了 $x=1$ 而没有求导，选 D 是把指数写成了系数的倒数。',
    hint: '先用幂函数求导公式，再代入 $x=1$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-deriv-def-2',
    node: 'c-deriv-def',
    type: 'single',
    level: 3,
    stem: '设 $f^{\\prime}(x_0)=2$，则 $\\lim_{h\\to0}\\frac{f(x_0+3h)-f(x_0)}{h}=$（ ）',
    options: ['$2$', '$3$', '$6$', '不存在'],
    answer: 'C',
    explain:
      '原式 $=3\\lim_{h\\to0}\\frac{f(x_0+3h)-f(x_0)}{3h}=3f^{\\prime}(x_0)=6$。选 A 是直接把 $f^{\\prime}(x_0)$ 当答案，忘记了分子增量是 $3h$ 而分母只有 $h$。',
    hint: '把分母凑成 $3h$，看看多出来的系数是多少。',
    tags: ['计算', '易错'],
  },
  {
    id: 'q-c-deriv-def-3',
    node: 'c-deriv-def',
    also: ['c-continuity'],
    type: 'single',
    level: 3,
    stem: '函数 $f(x)=|x|$ 在 $x=0$ 处（ ）',
    options: ['连续且可导', '连续但不可导', '不连续', '可导但不连续'],
    answer: 'B',
    explain:
      '$\\lim_{x\\to0}|x|=0=f(0)$，所以连续；但左导数为 $-1$、右导数为 $1$，左右导数不相等，所以不可导，选 B。选项 D 本身不可能，因为可导必连续。',
    hint: '连续看极限是否等于函数值，可导看左右导数是否相等。',
    tags: ['概念'],
  },
  {
    id: 'q-c-deriv-def-4',
    node: 'c-deriv-def',
    also: ['c-continuity'],
    type: 'single',
    level: 4,
    stem: '设 $f(x)=\\begin{cases}x^2\\sin\\frac{1}{x},&x\\ne0\\\\ 0,&x=0\\end{cases}$，则 $f$ 在 $x=0$ 处（ ）',
    options: ['不连续', '连续但不可导', '可导且 $f^{\\prime}(0)=0$', '可导且 $f^{\\prime}(0)=1$'],
    answer: 'C',
    explain:
      '由 $|x^2\\sin\\frac{1}{x}|\\le x^2\\to0$，得 $f$ 在 0 连续。再按定义，$f^{\\prime}(0)=\\lim_{h\\to0}\\frac{h^2\\sin\\frac{1}{h}}{h}=\\lim_{h\\to0}h\\sin\\frac{1}{h}=0$，故可导。选 B 是看到 $\\sin\\frac{1}{x}$ 就以为不可导；这个函数在 0 可导，只是导函数在 0 不连续。',
    hint: '先夹逼证明连续，再把差商写出来，用 $|h\\sin\\frac{1}{h}|\\le|h|$。',
    tags: ['概念', '易错'],
  },

  // ── c-deriv-rules ───────────────────────────────────────────
  {
    id: 'q-c-deriv-rules-1',
    node: 'c-deriv-rules',
    type: 'single',
    level: 2,
    stem: '设 $y=x^2e^x$，则 $y^{\\prime}=$（ ）',
    options: ['$2xe^x$', '$x^2e^x$', '$xe^x(x+2)$', '$e^x(x^2+2)$'],
    answer: 'C',
    explain:
      '用乘积法则：$y^{\\prime}=2xe^x+x^2e^x=xe^x(x+2)$。选 A 漏掉了 $x^2e^x$ 这一项，选 B 只对 $e^x$ 求了导，选 D 是把 $2x$ 的系数错误地并进了括号。',
    hint: '$(uv)^{\\prime}=u^{\\prime}v+uv^{\\prime}$，两项都要写。',
    tags: ['计算'],
  },
  {
    id: 'q-c-deriv-rules-2',
    node: 'c-deriv-rules',
    type: 'single',
    level: 3,
    stem: '设 $y=\\ln(\\sin x)$，则 $y^{\\prime}=$（ ）',
    options: ['$\\cot x$', '$\\tan x$', '$\\frac{1}{\\sin x}$', '$\\frac{\\cos x}{\\sin^2x}$'],
    answer: 'A',
    explain:
      '外层是 $\\ln u$，内层是 $u=\\sin x$，所以 $y^{\\prime}=\\frac{1}{\\sin x}\\cdot\\cos x=\\cot x$。选 C 漏乘了内层导数 $\\cos x$，选 D 多除了一次 $\\sin x$。',
    hint: '先对外层 $\\ln$ 求导，再乘以内层 $\\sin x$ 的导数。',
    tags: ['计算'],
  },
  {
    id: 'q-c-deriv-rules-3',
    node: 'c-deriv-rules',
    also: ['c-deriv-def'],
    type: 'single',
    level: 4,
    stem: '由方程 $x^2+y^2=1$ 确定 $y=y(x)$，则在点 $(0,1)$ 处 $y^{\\prime\\prime}=$（ ）',
    options: ['$-1$', '$0$', '$1$', '$2$'],
    answer: 'A',
    explain:
      '两边对 $x$ 求导得 $2x+2yy^{\\prime}=0$，即 $y^{\\prime}=-\\frac{x}{y}$。再求导：$y^{\\prime\\prime}=-\\frac{y-xy^{\\prime}}{y^2}$。在 $(0,1)$ 处 $y^{\\prime}=0$，故 $y^{\\prime\\prime}=-\\frac{1}{1}=-1$。选 B 是只求到 $y^{\\prime}=0$ 就停了。',
    hint: '先求 $y^{\\prime}$，再对 $x$ 求一次导，注意 $y$ 和 $y^{\\prime}$ 都随 $x$ 变化。',
    tags: ['计算'],
  },
  {
    id: 'q-c-deriv-rules-4',
    node: 'c-deriv-rules',
    type: 'single',
    level: 4,
    stem: '设 $y=x^2e^x$，$n\\ge2$，则 $y^{(n)}=$（ ）',
    options: [
      '$e^x[x^2+2nx+n(n-1)]$',
      '$e^x[x^2+2x+n(n-1)]$',
      '$e^x(x^2+2nx)$',
      '$e^x(x+n)^2$',
    ],
    answer: 'A',
    explain:
      '取 $u=x^2$、$v=e^x$，用莱布尼茨公式，只有 $k=0,1,2$ 三项非零：$x^2e^x+n\\cdot2xe^x+\\frac{n(n-1)}{2}\\cdot2e^x=e^x[x^2+2nx+n(n-1)]$。选 C 漏掉了 $k=2$ 项，选 B 只把 $n$ 乘到一次项上，选 D 是把二项式定理硬套在导数上。',
    hint: '莱布尼茨公式中 $x^2$ 的三阶及以上导数都是 0，只需算三项。',
    tags: ['计算'],
  },

  // ── c-mvt ───────────────────────────────────────────────────
  {
    id: 'q-c-mvt-1',
    node: 'c-mvt',
    also: ['c-deriv-rules'],
    type: 'single',
    level: 2,
    stem: '下列函数在 $[-1,1]$ 上满足罗尔定理条件的是（ ）',
    options: ['$f(x)=|x|$', '$f(x)=\\frac{1}{x}$', '$f(x)=x^2$', '$f(x)=x^3$'],
    answer: 'C',
    explain:
      '$x^2$ 在 $[-1,1]$ 连续、在 $(-1,1)$ 可导，且 $f(-1)=f(1)=1$，三条都满足。$|x|$ 在 0 不可导；$\\frac{1}{x}$ 在 0 不连续；$x^3$ 的端点值 $-1$ 与 $1$ 不相等。',
    hint: '罗尔定理需要三条：闭区间连续、开区间可导、两端函数值相等。',
    tags: ['概念'],
  },
  {
    id: 'q-c-mvt-2',
    node: 'c-mvt',
    type: 'single',
    level: 3,
    stem: '对 $f(x)=x^3$ 在 $[0,1]$ 上应用拉格朗日中值定理，所得的 $\\xi=$（ ）',
    options: ['$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{\\sqrt{3}}$', '$\\frac{2}{3}$'],
    answer: 'C',
    explain:
      '$f(1)-f(0)=1$，$f^{\\prime}(\\xi)=3\\xi^2$，由 $3\\xi^2=1$ 得 $\\xi=\\frac{1}{\\sqrt{3}}\\in(0,1)$。选 A、B、D 都是解方程 $3\\xi^2=1$ 时算错。',
    hint: '先算 $\\frac{f(1)-f(0)}{1-0}$，再令它等于 $f^{\\prime}(\\xi)$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-mvt-3',
    node: 'c-mvt',
    also: ['c-deriv-rules'],
    type: 'single',
    level: 4,
    stem: '设 $f$ 在 $[0,1]$ 上连续，在 $(0,1)$ 内可导，且 $f(0)=0$、$f(1)=1$。要证明存在 $\\xi\\in(0,1)$ 使 $f^{\\prime}(\\xi)=2\\xi$，应构造的辅助函数是（ ）',
    options: [
      '$F(x)=f(x)-x^2$',
      '$F(x)=f(x)+x^2$',
      '$F(x)=f(x)-2x$',
      '$F(x)=f(x)e^{-x^2}$',
    ],
    answer: 'A',
    explain:
      '令 $F(x)=f(x)-x^2$，则 $F(0)=0$、$F(1)=1-1=0$，且 $F^{\\prime}(x)=f^{\\prime}(x)-2x$。对 $F$ 用罗尔定理得 $F^{\\prime}(\\xi)=0$，即 $f^{\\prime}(\\xi)=2\\xi$。选 C 的导数是 $f^{\\prime}-2$，目标对不上；B、D 的端点值不相等。',
    hint: '把结论移项成 $f^{\\prime}(x)-2x=0$，再找哪个函数的导数正好是这个式子。',
    tags: ['概念', '应用'],
  },
  {
    id: 'q-c-mvt-4',
    node: 'c-mvt',
    type: 'single',
    level: 3,
    stem: '对 $f(x)=x^3-x$ 在 $[-1,1]$ 上应用罗尔定理，满足 $f^{\\prime}(\\xi)=0$ 的 $\\xi$ 有（ ）',
    options: ['0 个', '1 个', '2 个', '3 个'],
    answer: 'C',
    explain:
      '$f(-1)=f(1)=0$，满足罗尔定理条件。$f^{\\prime}(x)=3x^2-1$，令其为 0 得 $x=\\pm\\frac{1}{\\sqrt{3}}$，两个都在 $(-1,1)$ 内，所以有 2 个。这说明罗尔定理只保证存在，不保证唯一。',
    hint: '先解 $f^{\\prime}(x)=0$，再检查解是否都落在开区间内。',
    tags: ['计算', '概念'],
  },

  // ── c-monotone ──────────────────────────────────────────────
  {
    id: 'q-c-monotone-1',
    node: 'c-monotone',
    also: ['c-deriv-rules'],
    type: 'single',
    level: 2,
    stem: '函数 $f(x)=x^2-4x+1$ 的单调递增区间是（ ）',
    options: ['$(-\\infty,2)$', '$(2,+\\infty)$', '$(-2,2)$', '$(0,+\\infty)$'],
    answer: 'B',
    explain:
      '$f^{\\prime}(x)=2x-4$，令 $f^{\\prime}(x)>0$ 得 $x>2$，故递增区间为 $(2,+\\infty)$。选 A 是递减区间，选 C 是把 $f^{\\prime}(x)=0$ 的根错算成了 $\\pm2$。',
    hint: '求导后解不等式 $f^{\\prime}(x)>0$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-monotone-2',
    node: 'c-monotone',
    type: 'single',
    level: 3,
    stem: '函数 $f(x)=xe^{-x}$ 的极大值为（ ）',
    options: ['$0$', '$1$', '$e$', '$\\frac{1}{e}$'],
    answer: 'D',
    explain:
      '$f^{\\prime}(x)=e^{-x}-xe^{-x}=e^{-x}(1-x)$。$x<1$ 时 $f^{\\prime}>0$，$x>1$ 时 $f^{\\prime}<0$，故在 $x=1$ 取极大值 $f(1)=\\frac{1}{e}$。选 C 是把 $e^{-1}$ 写成了 $e$，选 A 是 $x=0$ 处的函数值，但那里不是极值点。',
    hint: '求导后看 $f^{\\prime}$ 由正变负的位置。',
    tags: ['计算'],
  },
  {
    id: 'q-c-monotone-3',
    node: 'c-monotone',
    also: ['c-mvt'],
    type: 'single',
    level: 4,
    stem: '若 $f^{\\prime}(x_0)=0$ 且 $f^{\\prime\\prime}(x_0)=0$，则 $f$ 在 $x_0$ 处（ ）',
    options: ['一定取得极大值', '一定取得极小值', '一定不是极值', '可能取得极值，也可能不取得极值'],
    answer: 'D',
    explain:
      '$x^4$ 在 0 处 $f^{\\prime}(0)=f^{\\prime\\prime}(0)=0$，取极小值；$x^3$ 在 0 处同样两个导数都为 0，但不取极值。所以第二充分条件失效时不能下结论，要退回第一充分条件看 $f^{\\prime}$ 是否变号。',
    hint: '各举一个例子：$x^4$ 和 $x^3$ 在 0 处。',
    tags: ['概念', '易错'],
  },
  {
    id: 'q-c-monotone-4',
    node: 'c-monotone',
    also: ['c-mvt'],
    type: 'single',
    level: 4,
    stem: '函数 $f(x)=x+\\frac{1}{x}$ 在 $[\\frac{1}{2},3]$ 上的最大值为（ ）',
    options: ['$2$', '$\\frac{5}{2}$', '$\\frac{10}{3}$', '不存在'],
    answer: 'C',
    explain:
      '$f^{\\prime}(x)=1-\\frac{1}{x^2}$，在 $(\\frac{1}{2},1)$ 为负、在 $(1,3)$ 为正，故 $x=1$ 是极小值点，$f(1)=2$。比较端点：$f(\\frac{1}{2})=\\frac{5}{2}$，$f(3)=\\frac{10}{3}$，最大值为 $\\frac{10}{3}$。选 A 是把极小值当成了最大值，选 B 是只比较了一个端点。',
    hint: '闭区间最值要同时比较极值点和两个端点。',
    tags: ['计算', '易错'],
  },

  // ── c-concavity ─────────────────────────────────────────────
  {
    id: 'q-c-concavity-1',
    node: 'c-concavity',
    also: ['c-deriv-rules'],
    type: 'single',
    level: 2,
    stem: '曲线 $y=x^3$ 的拐点是（ ）',
    options: ['$(0,0)$', '$(1,1)$', '$(-1,-1)$', '不存在'],
    answer: 'A',
    explain:
      '$y^{\\prime\\prime}=6x$，$x<0$ 时 $y^{\\prime\\prime}<0$，$x>0$ 时 $y^{\\prime\\prime}>0$，在 0 两侧异号，故 $(0,0)$ 是拐点。$(1,1)$ 和 $(-1,-1)$ 只是曲线上的点，$y^{\\prime\\prime}$ 在那里不为 0。',
    hint: '先求二阶导数，找它变号的点。',
    tags: ['概念'],
  },
  {
    id: 'q-c-concavity-2',
    node: 'c-concavity',
    type: 'single',
    level: 3,
    stem: '曲线 $y=x^4-2x^2$ 的拐点个数为（ ）',
    options: ['$0$', '$1$', '$2$', '$3$'],
    answer: 'C',
    explain:
      '$y^{\\prime\\prime}=12x^2-4=4(3x^2-1)$，令其为 0 得 $x=\\pm\\frac{1}{\\sqrt{3}}$。$y^{\\prime\\prime}$ 是开口向上的抛物线，在这两个点两侧都变号，所以有 2 个拐点。选 D 是误把 $x=0$ 也算作拐点，但那里 $y^{\\prime\\prime}=-4\\ne0$。',
    hint: '解 $y^{\\prime\\prime}=0$ 后，逐个检查两侧符号是否改变。',
    tags: ['计算'],
  },
  {
    id: 'q-c-concavity-3',
    node: 'c-concavity',
    also: ['c-limit-calc'],
    type: 'single',
    level: 4,
    stem: '曲线 $y=\\frac{x^2}{x-1}$ 的斜渐近线是（ ）',
    options: ['$y=x$', '$y=x+1$', '$y=x-1$', '不存在'],
    answer: 'B',
    explain:
      '做多项式除法：$\\frac{x^2}{x-1}=x+1+\\frac{1}{x-1}$。当 $x\\to\\infty$ 时，$y-(x+1)=\\frac{1}{x-1}\\to0$，故斜渐近线为 $y=x+1$。选 A 是只算了 $k=1$ 而没有算截距 $b$；$x=1$ 是垂直渐近线，不是斜渐近线。',
    hint: '先把假分式化成「一次式 + 真分式」，一次式就是斜渐近线。',
    tags: ['计算'],
  },
  {
    id: 'q-c-concavity-4',
    node: 'c-concavity',
    also: ['c-monotone'],
    type: 'single',
    level: 3,
    stem: '下列命题正确的是（ ）',
    options: [
      '若 $f^{\\prime\\prime}(x_0)=0$，则点 $(x_0,f(x_0))$ 一定是拐点',
      '若点 $(x_0,f(x_0))$ 是拐点，则 $f^{\\prime\\prime}(x_0)$ 一定存在且等于 0',
      '若 $f$ 在 $x_0$ 处连续，$f^{\\prime\\prime}$ 在 $x_0$ 的某去心邻域内存在，且在 $x_0$ 两侧各自保持相反的符号，则点 $(x_0,f(x_0))$ 是拐点',
      '若 $f^{\\prime\\prime}(x_0)=0$，则点 $(x_0,f(x_0))$ 一定不是拐点',
    ],
    answer: 'C',
    explain:
      'C 中 $f$ 在 $x_0$ 处连续，此时 $f^{\\prime\\prime}$ 在两侧各自保持相反符号意味着凹凸性改变，所以 C 正确。A 的反例是 $x^4$ 在 0；B 的反例是 $y=x|x|$ 在 0，$f^{\\prime\\prime}(0)$ 不存在但仍是拐点；D 的反例是 $x^3$ 在 0，$f^{\\prime\\prime}(0)=0$ 且确实是拐点。',
    hint: '逐条找反例，重点区分「二阶导数为 0」和「二阶导数变号」。',
    tags: ['概念', '易错'],
  },

  // ── c-taylor ────────────────────────────────────────────────
  {
    id: 'q-c-taylor-1',
    node: 'c-taylor',
    type: 'single',
    level: 2,
    stem: '$\\cos x$ 的麦克劳林公式展开到 $x^4$ 项为（ ）',
    options: [
      '$1-\\frac{x^2}{2!}+\\frac{x^4}{4!}+o(x^4)$',
      '$1+\\frac{x^2}{2!}+\\frac{x^4}{4!}+o(x^4)$',
      '$1-\\frac{x^2}{2!}-\\frac{x^4}{4!}+o(x^4)$',
      '$x-\\frac{x^3}{3!}+o(x^3)$',
    ],
    answer: 'A',
    explain:
      '$\\cos x$ 的展开式正负交替：$1-\\frac{x^2}{2!}+\\frac{x^4}{4!}-\\cdots$，到 $x^4$ 项就是 A。B 把第二项符号写错，C 把第四项符号写错，D 是 $\\sin x$ 的展开式。',
    hint: '对 $\\cos x$ 逐次求导，在 0 处取值，注意符号交替。',
    tags: ['概念'],
  },
  {
    id: 'q-c-taylor-2',
    node: 'c-taylor',
    also: ['c-limit-calc'],
    type: 'single',
    level: 3,
    stem: '$\\lim_{x\\to0}\\frac{\\ln(1+x)-x}{x^2}=$（ ）',
    options: ['$-\\frac{1}{2}$', '$\\frac{1}{2}$', '$-1$', '$1$'],
    answer: 'A',
    explain:
      '$\\ln(1+x)=x-\\frac{x^2}{2}+o(x^2)$，所以分子为 $-\\frac{x^2}{2}+o(x^2)$，极限为 $-\\frac{1}{2}$。选 B 是符号写反；选 C 是只展开到 $x$ 项，把分子近似成 0 后无法判断。',
    hint: '把 $\\ln(1+x)$ 展开到 $x^2$ 项，再看分子剩下什么。',
    tags: ['计算'],
  },
  {
    id: 'q-c-taylor-3',
    node: 'c-taylor',
    type: 'single',
    level: 3,
    stem: '关于泰勒公式的余项，下列说法正确的是（ ）',
    options: [
      '佩亚诺余项 $o((x-x_0)^n)$ 可以用来估计具体的误差上界',
      '拉格朗日余项中的 $\\xi$ 是一个确定的常数，与 $x$ 无关',
      '佩亚诺余项说明当 $x\\to x_0$ 时，误差是比 $(x-x_0)^n$ 高阶的无穷小',
      '佩亚诺余项与拉格朗日余项在任何情况下都可以互换使用',
    ],
    answer: 'C',
    explain:
      '佩亚诺余项只说明误差的阶，不能给出具体上界，所以 A 错、C 对。拉格朗日余项中的 $\\xi$ 依赖于 $x$，不是固定常数，B 错；两种余项的用途不同，不能随意互换，D 错。',
    hint: '想清楚「误差的阶」和「误差的具体大小」是两件事。',
    tags: ['概念'],
  },
  {
    id: 'q-c-taylor-4',
    node: 'c-taylor',
    also: ['c-mvt'],
    type: 'single',
    level: 4,
    stem: '用 $n=1$ 的泰勒公式（拉格朗日余项）估计 $\\sin x\\approx x$ 在 $|x|\\le0.1$ 时的误差。把 $|\\sin\\xi|$ 放大为 1、$x^2$ 放大为 $0.01$ 后，按此放大得到的误差估计值是（ ）',
    options: ['$0.1$', '$0.01$', '$0.005$', '$0.001$'],
    answer: 'C',
    explain:
      '$\\sin x=x-\\frac{\\sin\\xi}{2}x^2$，其中 $\\xi$ 在 0 与 $x$ 之间，所以 $|R_1|=\\frac{|\\sin\\xi|}{2}x^2\\le\\frac{1}{2}\\times0.01=0.005$。选 B 是只放大了 $x^2$ 而忘记除以 2，选 D 是把 $x^2$ 误算成了 $x^3$。',
    hint: '写出 $n=1$ 的拉格朗日余项，注意分母是 $2!$，且 $|\\sin\\xi|\\le1$。',
    tags: ['计算', '应用'],
  },
];
