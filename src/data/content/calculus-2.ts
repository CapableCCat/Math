import type { NodeContent, Question } from '../types';

/**
 * 高数 · 积分与多元（calculus-2）
 * 覆盖：不定积分、定积分、定积分应用、反常积分、一阶微分方程、
 * 空间解析几何、多元函数、二重积分、无穷级数、曲线曲面积分。
 */
export const content: Record<string, NodeContent> = {
  'c-indef-int': {
    summary:
      '已知一个函数的导数，反推出它原来的函数。它是求导的逆运算，也是算定积分、解微分方程的前提。',
    keyPoints: [
      '若 $F$ 的导数等于 $f$，就说 $F$ 是 $f$ 的一个原函数，记作 $\\int f(x)\\,dx=F(x)+C$。常数 $C$ 表示全体原函数，求导后它消失，所以不能丢。',
      '方法按顺序试：先看能不能凑微分，把被积式拆成 $f(u)\\,du$ 的形式，例如 $\\int 2x\\cos(x^2)\\,dx=\\int\\cos u\\,du$；不行再换元（根式、三角换元），再试分部 $\\int u\\,dv=uv-\\int v\\,du$，最后把有理函数拆成部分分式。',
      '基本积分表就是求导公式倒着背：幂函数、指数函数、正弦余弦、$\\frac{1}{x}$ 各一条，其他公式大多由这几条拼出来。',
      '换元后要回代成原变量。不定积分没有上下限，换元不需要换限，但最后答案里不能留新变量。',
      '算完必须把结果求导，看是否等于被积函数。这是不定积分最可靠的自我检查，比背答案有效。',
    ],
    formulas: [
      '\\int x^a\\,dx=\\frac{x^{a+1}}{a+1}+C\\quad(a\\ne-1)',
      '\\int\\frac{1}{x}\\,dx=\\ln|x|+C',
      '\\int e^x\\,dx=e^x+C',
      '\\int\\sin x\\,dx=-\\cos x+C,\\quad\\int\\cos x\\,dx=\\sin x+C',
      '\\int u\\,dv=uv-\\int v\\,du',
      '\\int f(ax+b)\\,dx=\\frac{1}{a}F(ax+b)+C',
    ],
    pitfalls: [
      '漏写 $+C$。$\\int 2x\\,dx=x^2$ 只给出了一个原函数，正确答案是 $x^2+C$；选择题问「全体原函数」时漏 $C$ 直接错。',
      '换元后忘记回代，答案里留着 $t$ 或 $u$；不定积分的答案必须用原来的自变量表示。',
      '$\\int\\frac{1}{x}\\,dx$ 写成 $\\ln x+C$。当 $x<0$ 时 $\\ln x$ 没有定义，正确写法是 $\\ln|x|+C$。',
      '分部时 $u$ 和 $dv$ 选反，越算越复杂；一般按「反、对、幂、指、三」的顺序选 $u$，对数函数和反三角函数优先。',
    ],
    examples: [
      {
        q: '求 $\\int xe^{x^2}\\,dx$。',
        solution:
          '先凑微分：$x\\,dx=\\frac{1}{2}d(x^2)$，所以原式 $=\\frac{1}{2}\\int e^{x^2}\\,d(x^2)=\\frac{1}{2}e^{x^2}+C$。检验：对 $\\frac{1}{2}e^{x^2}+C$ 求导，得 $\\frac{1}{2}e^{x^2}\\cdot2x=xe^{x^2}$，与被积函数一致。',
      },
      {
        q: '求 $\\int x\\ln x\\,dx$。',
        solution:
          '用分部积分，令 $u=\\ln x$、$dv=x\\,dx$，则 $du=\\frac{1}{x}dx$、$v=\\frac{x^2}{2}$。原式 $=\\frac{x^2}{2}\\ln x-\\int\\frac{x^2}{2}\\cdot\\frac{1}{x}dx=\\frac{x^2}{2}\\ln x-\\frac{x^2}{4}+C$。检验：求导得 $x\\ln x+\\frac{x}{2}-\\frac{x}{2}=x\\ln x$，正确。',
      },
    ],
    connection:
      '前置是求导法则（c-deriv-rules）：积分表就是把幂函数、指数函数、三角函数的求导公式反过来写，凑微分则是链式法则的逆用，不会求导就无从判断积分结果对不对。学完它才能算定积分——牛顿-莱布尼茨公式要求先找原函数；一阶线性微分方程的公式法、旋转体体积的计算也都以不定积分为工具。',
    advanced:
      '数一、数二、数三都考，是最基础的计算功。考研直接考时常是有理函数、三角有理式或根式换元，更多时候它藏在定积分、微分方程、二重积分里面，算错一个原函数后面全错。',
  },

  'c-def-int': {
    summary:
      '把区间上的面积和取极限，得到一个与函数整体有关的数；牛顿-莱布尼茨公式把这个极限转化为原函数在两端点的差。',
    keyPoints: [
      '定积分是黎曼和的极限：把 $[a,b]$ 分成 $n$ 份，用 $f(\\xi_i)\\Delta x_i$ 近似每一条窄条的面积，再让最大区间长度趋于 0。它是一个数，不是函数。',
      '变上限积分 $\\Phi(x)=\\int_a^x f(t)\\,dt$ 是 $x$ 的函数。$f$ 连续时 $\\Phi$ 可导，且 $\\frac{d}{dx}\\Phi(x)=f(x)$：$x$ 增加一点，面积只多出高约为 $f(x)$ 的一条窄条。',
      '牛顿-莱布尼茨公式：若 $F$ 是 $f$ 的一个原函数，则 $\\int_a^b f(x)\\,dx=F(b)-F(a)$。证明思路是把面积和与导数反向对应：$\\Phi$ 和 $F$ 的导数都是 $f$，所以二者只差一个常数；再用 $\\Phi(a)=0$ 定出这个常数，得到 $\\Phi(x)=F(x)-F(a)$，取 $x=b$ 就是公式。',
      '计算流程：先求原函数（可用换元、分部），再代上限减下限。换元时上下限要一起换，换完不必回代；分部公式带上下限：$\\int_a^b u\\,dv=[uv]_a^b-\\int_a^b v\\,du$。',
      '常用性质：交换上下限变号；区间可加；对称区间上奇函数积分为 0、偶函数积分为 $2\\int_0^a$。',
    ],
    formulas: [
      '\\int_a^b f(x)\\,dx=F(b)-F(a)',
      '\\Phi(x)=\\int_a^x f(t)\\,dt,\\quad \\frac{d}{dx}\\Phi(x)=f(x)',
      '\\int_a^b f(x)\\,dx=-\\int_b^a f(x)\\,dx',
      '\\int_a^b f=\\int_a^c f+\\int_c^b f',
      '\\int_a^b u\\,dv=[uv]_a^b-\\int_a^b v\\,du',
    ],
    pitfalls: [
      '换元后忘记换上下限，仍然代 $x$ 的旧端点。定积分换元必须「换元同时换限」，否则结果一定错。',
      '算完在结果后面加 $+C$。定积分是一个确定的数，不带任意常数；带 $C$ 说明把定积分和不定积分混了。',
      '被积函数在积分区间内有瑕点却直接用公式。例如 $\\int_{-1}^1\\frac{1}{x^2}dx$，原函数 $-\\frac{1}{x}$ 在 0 处无定义，正确答案是发散，而不是 $-2$。',
      '分部积分漏掉边界项：只写了 $-\\int_a^b v\\,du$，忘记 $[uv]_a^b$。',
    ],
    examples: [
      {
        q: '计算 $\\int_0^2(3x^2+1)\\,dx$。',
        solution:
          '原函数是 $x^3+x$。由牛顿-莱布尼茨公式，$\\int_0^2(3x^2+1)dx=[x^3+x]_0^2=8+2=10$。检验：对 $x^3+x$ 求导得 $3x^2+1$，原函数正确；被积函数在 $[0,2]$ 上为正，积分值应为正，量级也合理。',
      },
      {
        q: '计算 $\\int_0^{\\pi}x\\sin x\\,dx$。',
        solution:
          '分部积分，令 $u=x$、$dv=\\sin x\\,dx$，则 $v=-\\cos x$。原式 $=[-x\\cos x]_0^{\\pi}+\\int_0^{\\pi}\\cos x\\,dx=\\pi+[\\sin x]_0^{\\pi}=\\pi$。检验：被积函数 $x\\sin x$ 在 $(0,\\pi)$ 上为正，积分应为正；对 $-\\cos x$ 求导得 $\\sin x$，分部中的 $v$ 也没算错。',
      },
    ],
    connection:
      '前置一是不定积分（c-indef-int）：牛顿-莱布尼茨公式的右边就是原函数，不会求原函数就无从代值。前置二是微分中值定理（c-mvt）：证明变上限积分的导数时，要用「函数增量等于某点导数乘区间长度」这一结论，才能说面积增量率就是 $f(x)$。学完它，才能算面积、体积、弧长，定义反常积分，也才能理解二重积分与概率密度。',
    advanced:
      '数一、数二、数三必考。考研常把定积分与极限、中值定理、不等式结合出大题；变上限积分求导是选择题的高频点，尤其上限是 $x^2$ 或积分号内含有 $x$ 的情形。',
  },

  'c-int-app': {
    summary:
      '用定积分把「无限多个微小部分累加」的量算出来：面积、旋转体体积、弧长、功和压力都归结为同一个套路。',
    keyPoints: [
      '微元法是主线：选一个积分变量，在小区间上把所求量近似成「密度乘小长度」，写出微元 $dA=f(x)dx$，再从 $a$ 到 $b$ 积分。近似误差必须是 $dx$ 的高阶无穷小，微元才成立。',
      '面积：直角坐标下 $dA=|f(x)-g(x)|dx$，积分前先判断谁在上；与 $x$ 轴围成的面积要分块，曲线穿过 $x$ 轴时不能直接积 $f$。极坐标下 $dA=\\frac{1}{2}r^2d\\theta$。',
      '旋转体体积：绕 $x$ 轴用圆盘法 $dV=\\pi f(x)^2dx$；绕 $y$ 轴用柱壳法 $dV=2\\pi xf(x)dx$（$x\\ge0$）。选哪个公式看「切片」还是「薄壳」更容易写。',
      '弧长：直角坐标 $ds=\\sqrt{1+(y_x)^2}dx$；参数方程 $ds=\\sqrt{(x_t)^2+(y_t)^2}dt$；极坐标 $ds=\\sqrt{r^2+(r_\\theta)^2}d\\theta$。根号里的 $1$ 来自水平方向的 $dx$，不能漏。',
      '旋转曲面面积：$dS=2\\pi|y|ds$（绕 $x$ 轴）；物理上变力做功 $W=\\int F\\,dx$、液体压力 $dF=\\rho gh\\,dA$，都是同一套微元思想。',
    ],
    formulas: [
      'A=\\int_a^b[f(x)-g(x)]\\,dx',
      'V_x=\\pi\\int_a^b f^2(x)\\,dx',
      'V_y=2\\pi\\int_a^b xf(x)\\,dx',
      's=\\int_a^b\\sqrt{1+(y_x)^2}\\,dx',
      'A=\\frac{1}{2}\\int_\\alpha^\\beta r^2(\\theta)\\,d\\theta',
      'S=2\\pi\\int_a^b|y|\\sqrt{1+(y_x)^2}\\,dx',
    ],
    pitfalls: [
      '求面积直接算 $\\int_a^b(f-g)dx$，没判断上下位置，得到负数或正负抵消。正确做法是上减下，或者整体加绝对值再分块。',
      '绕 $y$ 轴旋转时套错公式：用 $\\pi\\int f^2dx$ 算出来的是绕 $x$ 轴的体积；绕 $y$ 轴要么用柱壳 $2\\pi xf(x)$，要么反解 $x=g(y)$ 用圆盘。',
      '弧长公式漏掉根号里的 $1$，写成 $\\int y_x\\,dx$，算出来是函数值之差 $y(b)-y(a)$，不是弧长。',
      '极坐标面积用成直角坐标公式，或者漏掉 $\\frac{1}{2}$；扇形面积 $\\frac{1}{2}r^2\\theta$ 是微元的来源。',
    ],
    examples: [
      {
        q: '求曲线 $y=x$ 与 $y=x^2$ 围成的面积。',
        solution:
          '交点由 $x=x^2$ 得 $x=0,1$。在 $(0,1)$ 上 $x>x^2$，所以 $A=\\int_0^1(x-x^2)dx=[\\frac{x^2}{2}-\\frac{x^3}{3}]_0^1=\\frac{1}{6}$。检验：换一个方向对 $y$ 积分，右边界 $x=\\sqrt{y}$、左边界 $x=y$，$A=\\int_0^1(\\sqrt{y}-y)dy=\\frac{2}{3}-\\frac{1}{2}=\\frac{1}{6}$，两种次序结果一致。',
      },
      {
        q: '曲线 $y=\\sqrt{x}$ 在 $[0,1]$ 上与 $x$ 轴围成的区域绕 $x$ 轴旋转，求旋转体体积。',
        solution:
          '用圆盘法：$V=\\pi\\int_0^1(\\sqrt{x})^2dx=\\pi\\int_0^1x\\,dx=\\frac{\\pi}{2}$。检验：改用柱壳法，区域写成 $0\\le y\\le1$、$y^2\\le x\\le1$，绕 $x$ 轴旋转的柱壳体积为 $2\\pi\\int_0^1y(1-y^2)dy=2\\pi(\\frac{1}{2}-\\frac{1}{4})=\\frac{\\pi}{2}$，两种方法一致。',
      },
    ],
    connection:
      '前置是定积分（c-def-int）：微元法最后一步永远是「把微元从 $a$ 积到 $b$」，定积分的计算和性质是它的直接工具。学完它才能算旋转体体积、弧长、曲面面积，理解第二重积分为什么是「面积乘高」，也是物理中功、压力、质心问题的通用方法。',
    advanced:
      '数一、数二、数三都考。考研常把面积、旋转体体积与参数方程、极坐标结合，数一数二还可能考旋转曲面面积、形心与转动惯量；关键是列对微元，积分算错只是第二步。',
  },

  'c-improper': {
    summary:
      '积分区间无限或被积函数在端点无界时，先算有限部分的定积分，再让边界趋于极限；极限存在就说积分收敛，否则发散。',
    keyPoints: [
      '两类反常积分：无穷区间（如 $\\int_1^{+\\infty}$）和无界函数（如 $\\int_0^1\\frac{1}{\\sqrt{x}}dx$，$0$ 是瑕点）。瑕点在区间内部时必须拆成两段，两边都收敛才算收敛。',
      '定义就是极限：$\\int_a^{+\\infty}f=\\lim_{b\\to+\\infty}\\int_a^b f$；$\\int_a^b f$（$b$ 为瑕点）$=\\lim_{c\\to b^-}\\int_a^c f$。步骤固定：先求原函数算有限积分，再取极限，最后写「收敛于几」或「发散」。',
      '$p$ 积分两组结论要分清：$\\int_1^{+\\infty}\\frac{1}{x^p}dx$ 当 $p>1$ 收敛；$\\int_0^1\\frac{1}{x^p}dx$ 当 $p<1$ 收敛。记忆：无穷远处要求衰减得足够快（$p$ 大），瑕点处要求发散得足够慢（$p$ 小）。',
      '比较判别法（被积函数非负）：大的收敛则小的收敛，小的发散则大的发散。极限形式：$f/g\\to l$（$0<l<+\\infty$）时两者同敛散，通常拿 $f$ 和 $\\frac{1}{x^p}$ 比。',
      '计算时换元、分部照样能用，但换元要同步换限，且要检查瑕点被移到了哪里；取极限时 $\\arctan(+\\infty)=\\frac{\\pi}{2}$，$\\ln(+\\infty)$ 发散。',
    ],
    formulas: [
      '\\int_a^{+\\infty}f(x)\\,dx=\\lim_{b\\to+\\infty}\\int_a^b f(x)\\,dx',
      '\\int_a^b f(x)\\,dx=\\lim_{c\\to b^-}\\int_a^c f(x)\\,dx',
      '\\int_1^{+\\infty}\\frac{dx}{x^p}=\\frac{1}{p-1}\\quad(p>1)',
      '\\int_0^1\\frac{dx}{x^p}=\\frac{1}{1-p}\\quad(0<p<1)',
      '\\int_1^{+\\infty}\\frac{dx}{x}=+\\infty',
    ],
    pitfalls: [
      '看见 $\\int_{-1}^1\\frac{1}{x^2}dx$ 直接用牛顿-莱布尼茨公式得 $-2$。被积函数在 $0$ 处无界，这是反常积分，拆开后两边都发散，正确结论是发散。',
      '把两类 $p$ 积分的条件记反。$\\int_1^{+\\infty}\\frac{1}{x^p}$ 是 $p>1$ 收敛，不是 $p<1$；$\\int_0^1\\frac{1}{x^p}$ 才是 $p<1$ 收敛。',
      '瑕点在区间内部只算了一边就下结论。$\\int_{-1}^1\\frac{1}{x}dx$ 两边分别发散，虽然按主值对称算会得到 0，但积分本身发散。',
      '取极限时把「趋于无穷」当成「等于无穷」直接代入，或者把 $\\arctan(+\\infty)$ 写成 0。极限要写出过程。',
    ],
    examples: [
      {
        q: '计算 $\\int_1^{+\\infty}\\frac{dx}{x^2}$。',
        solution:
          '先算有限积分：$\\int_1^b\\frac{dx}{x^2}=[-\\frac{1}{x}]_1^b=1-\\frac{1}{b}$。再取极限：$\\lim_{b\\to+\\infty}(1-\\frac{1}{b})=1$，所以积分收敛于 1。检验：被积函数为正，结果为正；$p=2>1$，与 $p$ 积分结论一致。',
      },
      {
        q: '计算 $\\int_0^1\\frac{dx}{\\sqrt{x}}$。',
        solution:
          '$0$ 是瑕点，先算 $\\int_c^1x^{-1/2}dx=[2\\sqrt{x}]_c^1=2-2\\sqrt{c}$，再令 $c\\to0^+$，得 2，所以收敛于 2。检验：$p=\\frac{1}{2}<1$，与瑕点型 $p$ 积分结论一致；结果为正且有限。',
      },
    ],
    connection:
      '前置是定积分（c-def-int）：反常积分就是「定积分加极限」，原函数和牛顿-莱布尼茨公式照用，只是代值换成取极限。另一个前置是极限的计算（c-limit-calc）：最后一步永远是算极限，$\\frac{1}{b}\\to0$、$\\arctan b\\to\\frac{\\pi}{2}$ 这类基本极限要熟。学完它才能处理概率密度（如指数分布的无界区间积分）和 $p$ 级数的敛散性。',
    advanced:
      '数一、数二、数三都考，常以选择题判断敛散、填空题算值出现。考研喜欢把反常积分与比较判别法、极限结合，或者问「参数 $p$ 取何值时收敛」。',
  },
  'c-ode': {
    summary:
      '已知未知函数与它的导数之间的关系，求函数本身；一阶方程按可分离、齐次、线性、伯努利四种类型套不同解法。',
    keyPoints: [
      '一阶微分方程含 $x$、$y$ 和 $\\frac{dy}{dx}$。通解含一个任意常数 $C$；代入初始条件定出 $C$ 得特解。解完要回代原方程检验。',
      '可分离变量：$\\frac{dy}{dx}=f(x)g(y)$，当 $g(y)\\ne0$ 时写成 $\\frac{dy}{g(y)}=f(x)dx$，两边积分。除以 $g(y)$ 可能丢掉 $g(y)=0$ 的常数解，最后要单独检查。',
      '齐次方程：$\\frac{dy}{dx}=\\varphi(\\frac{y}{x})$，令 $u=\\frac{y}{x}$，则 $y=ux$、$\\frac{dy}{dx}=u+x\\frac{du}{dx}$，方程化为可分离的 $x\\frac{du}{dx}=\\varphi(u)-u$。',
      '一阶线性 $\\frac{dy}{dx}+P(x)y=Q(x)$：积分因子 $\\mu=e^{\\int P\\,dx}$，则 $\\frac{d}{dx}(\\mu y)=\\mu Q$，两边积分得 $y=e^{-\\int P\\,dx}(\\int Qe^{\\int P\\,dx}dx+C)$。公式不必死背，记住「乘积分因子把左边凑成乘积的导数」。',
      '伯努利方程 $\\frac{dy}{dx}+Py=Qy^n$（$n\\ne0,1$）：令 $z=y^{1-n}$，化为线性方程 $\\frac{dz}{dx}+(1-n)Pz=(1-n)Q$，再用公式法。',
    ],
    formulas: [
      '\\frac{dy}{dx}=f(x)g(y)\\Rightarrow\\int\\frac{dy}{g(y)}=\\int f(x)\\,dx',
      'y=ux,\\quad \\frac{dy}{dx}=u+x\\frac{du}{dx}',
      '\\frac{dy}{dx}+P(x)y=Q(x)',
      '\\mu(x)=e^{\\int P(x)\\,dx},\\quad \\frac{d}{dx}(\\mu y)=\\mu Q',
      'y=e^{-\\int P\\,dx}\\left(\\int Qe^{\\int P\\,dx}dx+C\\right)',
      'z=y^{1-n},\\quad \\frac{dz}{dx}+(1-n)Pz=(1-n)Q',
    ],
    pitfalls: [
      '分离变量时两边除以 $g(y)$，把 $g(y)=0$ 的解丢了。例如 $\\frac{dy}{dx}=y^2$ 有解 $y=0$，通解 $y=-\\frac{1}{x+C}$ 不包含它。',
      '齐次方程换元后忘了 $\\frac{dy}{dx}=u+x\\frac{du}{dx}$，直接把 $y=ux$ 代进去就写 $\\frac{dy}{dx}=u$。',
      '一阶线性公式中指数符号写反：积分因子是 $e^{\\int P\\,dx}$，最后外面乘的是 $e^{-\\int P\\,dx}$，两个符号相反。',
      '伯努利换元指数用错：应令 $z=y^{1-n}$，不是 $y^n$；代完后 $z$ 的方程里系数是 $(1-n)$。',
    ],
    examples: [
      {
        q: '求 $\\frac{dy}{dx}=2xy$ 满足 $y(0)=1$ 的特解。',
        solution:
          '分离变量：$\\frac{dy}{y}=2x\\,dx$（$y\\ne0$），积分得 $\\ln|y|=x^2+C_1$，即 $y=Ce^{x^2}$。代入 $y(0)=1$ 得 $C=1$，所以 $y=e^{x^2}$。检验：求导得 $2xe^{x^2}=2xy$，且 $y(0)=1$，满足方程与初始条件。另 $y=0$ 也是方程的解，但不满足初始条件。',
      },
      {
        q: '求 $\\frac{dy}{dx}-y=e^x$ 的通解。',
        solution:
          '这是一阶线性方程，$P=-1$、$Q=e^x$，积分因子 $\\mu=e^{-x}$。方程两边乘 $\\mu$ 得 $\\frac{d}{dx}(e^{-x}y)=1$，积分得 $e^{-x}y=x+C$，所以 $y=e^x(x+C)$。检验：求导得 $e^x(x+C)+e^x$，减去 $y$ 正好等于 $e^x$，满足原方程。',
      },
    ],
    connection:
      '前置是不定积分（c-indef-int）：分离变量、积分因子的最后一步都是求不定积分，原函数算错方程就解错。另一个前置是定积分（c-def-int）：由变化率求总量的思想与定积分一致，初始条件则相当于确定积分常数。学完它才能处理二阶线性方程、微分方程建模（增长、衰减、冷却），也是考研应用题的入口。',
    advanced:
      '数一、数二、数三都考，一阶方程多在填空题出现，应用题（人口增长、放射性衰变、牛顿冷却）常要求先建模再解。数一还要接着学二阶常系数线性方程。',
  },

  'c-vector-geo': {
    summary:
      '用坐标和向量描述空间中的点、直线、平面与曲面，把立体几何的位置关系变成方程和行列式计算。',
    keyPoints: [
      '空间向量 $\\vec{a}=(a_x,a_y,a_z)$，模 $|\\vec{a}|=\\sqrt{a_x^2+a_y^2+a_z^2}$。数量积 $\\vec{a}\\cdot\\vec{b}=|\\vec{a}||\\vec{b}|\\cos\\theta$ 判断垂直；向量积 $\\vec{a}\\times\\vec{b}$ 垂直于两者，模等于平行四边形面积，方向由右手系确定。',
      '平面用点法式：过 $(x_0,y_0,z_0)$、法向量 $\\vec{n}=(A,B,C)$ 的平面为 $A(x-x_0)+B(y-y_0)+C(z-z_0)=0$。法向量是平面的「身份证」，求平面方程先找法向量。',
      '直线用点向式：$\\frac{x-x_0}{m}=\\frac{y-y_0}{n}=\\frac{z-z_0}{p}$，方向向量 $\\vec{s}=(m,n,p)$。线面关系看 $\\vec{s}$ 与 $\\vec{n}$：$\\vec{s}\\cdot\\vec{n}=0$ 时直线平行于平面或落在平面内，$\\vec{s}\\parallel\\vec{n}$ 时直线垂直于平面。',
      '距离与夹角：点 $(x_0,y_0,z_0)$ 到平面 $Ax+By+Cz+D=0$ 的距离是 $\\frac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}$；线面夹角用正弦 $\\sin\\theta=\\frac{|\\vec{s}\\cdot\\vec{n}|}{|\\vec{s}||\\vec{n}|}$，因为 $\\vec{s}$ 与 $\\vec{n}$ 的夹角是线面夹角的余角。',
      '曲面：缺哪个变量就是柱面（如 $x^2+y^2=R^2$ 是圆柱面）；旋转曲面由母线绕轴旋转得到，例如 $yOz$ 面上的曲线 $f(y,z)=0$ 绕 $z$ 轴旋转得 $f(\\pm\\sqrt{x^2+y^2},z)=0$。空间曲线通常写成两个曲面方程联立。',
    ],
    formulas: [
      '\\vec{a}\\cdot\\vec{b}=a_xb_x+a_yb_y+a_zb_z',
      '\\vec{a}\\times\\vec{b}=(a_yb_z-a_zb_y,\\ a_zb_x-a_xb_z,\\ a_xb_y-a_yb_x)',
      'A(x-x_0)+B(y-y_0)+C(z-z_0)=0',
      '\\frac{x-x_0}{m}=\\frac{y-y_0}{n}=\\frac{z-z_0}{p}',
      'd=\\frac{|Ax_0+By_0+Cz_0+D|}{\\sqrt{A^2+B^2+C^2}}',
      '\\sin\\theta=\\frac{|\\vec{s}\\cdot\\vec{n}|}{|\\vec{s}||\\vec{n}|}',
    ],
    pitfalls: [
      '求线面夹角时用了余弦。直线方向向量与平面法向量的夹角是 $90^\\circ-\\theta$，所以线面夹角的正弦等于 $\\vec{s}$ 与 $\\vec{n}$ 夹角的余弦。',
      '向量积分量顺序记错。$\\vec{a}\\times\\vec{b}$ 的 $y$ 分量是 $a_zb_x-a_xb_z$，不是 $a_xb_z-a_zb_x$；符号反了方向就反了。',
      '求平面方程时把平面内的两个方向向量当成法向量，或者法向量算对了却代错点。',
      '点到平面距离漏绝对值，或者分母写成 $A^2+B^2+C^2$（忘记开根号）。',
    ],
    examples: [
      {
        q: '求过点 $P(1,0,2)$ 且垂直于平面 $2x-y+3z=1$ 的直线方程。',
        solution:
          '所求直线垂直于已知平面，所以它的方向向量就是平面的法向量 $\\vec{n}=(2,-1,3)$。过 $P(1,0,2)$，方程为 $\\frac{x-1}{2}=\\frac{y}{-1}=\\frac{z-2}{3}$。检验：直线上任一点可写成 $(1+2t,-t,2+3t)$，其方向 $(2,-1,3)$ 与 $\\vec{n}$ 平行，确实垂直于平面；且 $t=0$ 时回到 $P$。',
      },
      {
        q: '求点 $P(1,2,3)$ 到平面 $x+2y-2z+4=0$ 的距离。',
        solution:
          '直接代入距离公式：$d=\\frac{|1+2\\cdot2-2\\cdot3+4|}{\\sqrt{1^2+2^2+(-2)^2}}=\\frac{|1+4-6+4|}{3}=\\frac{3}{3}=1$。检验：沿法向量的反方向平移一个单位，平面方程左边从 3 降到 0，恰好到达平面，距离为 1 与结果一致。',
      },
    ],
    connection:
      '前置是平面向量（s-vector）：数量积、垂直与平行的判定在空间里原样保留，只是多了一个 $z$ 分量。另一个前置是立体几何（s-solid）：它给出点、线、面的位置关系和空间想象，解析几何则把这些关系翻译成方程。学完它才能理解二重积分的积分区域、曲面积分中的法向量与侧，以及格林、高斯公式的几何含义。',
    advanced:
      '只有数一考，数二、数三不考空间解析几何。考研多在选择题、填空题考平面方程、直线方程、夹角与距离，也是曲线曲面积分（c-vector-int）确定积分区域和法向量的必备工具。',
  },

  'c-multi': {
    summary:
      '把导数推广到二元及以上的函数：固定其他变量对一个变量求导，再用全微分和链式法则处理多个变量同时变化。',
    keyPoints: [
      '二元函数 $z=f(x,y)$ 的定义域是平面上的点集。二重极限要求点以任意方式趋于 $(x_0,y_0)$ 时函数都趋于同一个值；只要沿两条不同路径极限不同，就能判定极限不存在。',
      '偏导数：对 $x$ 求偏导时把 $y$ 当常数。$f_x(x_0,y_0)$ 的几何意义是曲面被平面 $y=y_0$ 截出的曲线在 $x$ 方向的切线斜率。',
      '全微分：$dz=f_xdx+f_ydy$。可微必连续、必存在偏导数，但偏导数存在推不出可微；判断可微要用定义，看 $\\Delta z-(f_x\\Delta x+f_y\\Delta y)$ 是否为 $\\rho=\\sqrt{\\Delta x^2+\\Delta y^2}$ 的高阶无穷小。',
      '复合函数链式法则：$z=f(u,v)$、$u=u(x,y)$、$v=v(x,y)$ 时，$\\frac{\\partial z}{\\partial x}=f_uu_x+f_vv_x$。有几条路径到 $x$ 就加几项，树状图画清楚再写。',
      '隐函数 $F(x,y,z)=0$ 确定 $z=z(x,y)$ 时，$\\frac{\\partial z}{\\partial x}=-\\frac{F_x}{F_z}$、$\\frac{\\partial z}{\\partial y}=-\\frac{F_y}{F_z}$（$F_z\\ne0$）。',
      '极值：无条件极值先求驻点，再用 $A=f_{xx}$、$B=f_{xy}$、$C=f_{yy}$ 判别：$AC-B^2>0$ 时有极值（$A>0$ 极小，$A<0$ 极大），$AC-B^2<0$ 时不是极值。条件极值用拉格朗日乘数法，构造 $L=f+\\lambda\\varphi$，解方程组。',
    ],
    formulas: [
      'dz=f_x\\,dx+f_y\\,dy',
      '\\frac{\\partial z}{\\partial x}=f_uu_x+f_vv_x',
      '\\frac{\\partial z}{\\partial x}=-\\frac{F_x}{F_z}',
      'AC-B^2',
      'L=f(x,y)+\\lambda\\varphi(x,y)',
      '\\rho=\\sqrt{\\Delta x^2+\\Delta y^2}',
    ],
    pitfalls: [
      '把偏导数存在当成可微。$f(x,y)=\\sqrt{|xy|}$ 在原点两个偏导都为 0，但它不可微；可微是更强的条件。',
      '链式法则漏项。$z=f(x,xy)$ 对 $x$ 求导时，第二个中间变量 $v=xy$ 对 $x$ 的导数是 $y$，不是 1，所以 $z_x=f_u+yf_v$。',
      '求二阶混合偏导 $f_{xy}$ 时，先对 $x$ 求导的结果里仍有 $y$，第二次要对整个结果再对 $y$ 求，不能只对显含 $y$ 的项求。',
      '条件极值只令 $f_x=f_y=0$，完全没用到约束 $\\varphi=0$；或者解拉格朗日方程组时漏掉某个驻点。',
    ],
    examples: [
      {
        q: '设 $z=x^2y+e^{xy}$，求 $z_x$、$z_y$、$z_{xy}$。',
        solution:
          '对 $x$ 求偏导时把 $y$ 当常数：$z_x=2xy+ye^{xy}$。对 $y$ 求偏导：$z_y=x^2+xe^{xy}$。再对 $z_x$ 关于 $y$ 求导：$z_{xy}=2x+e^{xy}+xye^{xy}$。检验：先对 $y$ 再对 $x$ 求 $z_y$，得 $2x+e^{xy}+xye^{xy}$，与 $z_{xy}$ 相同，说明混合偏导相等。',
      },
      {
        q: '求 $z=x^2+y^2$ 在约束 $x+y=1$ 下的最小值。',
        solution:
          '用拉格朗日乘数法，令 $L=x^2+y^2+\\lambda(x+y-1)$。解方程组 $L_x=2x+\\lambda=0$、$L_y=2y+\\lambda=0$、$x+y=1$，得 $x=y=\\frac{1}{2}$，此时 $z=\\frac{1}{2}$。检验：把 $y=1-x$ 代入得 $z=2x^2-2x+1$，这是开口向上的二次函数，最小值在 $x=\\frac{1}{2}$ 处，值为 $\\frac{1}{2}$，与乘数法一致。',
      },
    ],
    connection:
      '前置是求导法则（c-deriv-rules）：偏导数就是把一元求导法则逐个变量地用一遍，链式法则也是它的多变量版本。另一个前置是定积分（c-def-int）：二重积分要把二元函数在区域上累加，必须先理解函数的定义域和极值。学完它才能算二重积分、方向导数与梯度、条件极值，也是概率中二维随机变量联合密度处理的基础。',
    advanced:
      '数一、数二、数三都考。数二、数三偏重二元函数的极值与最值应用；数一还会考方向导数、梯度、多元复合与隐函数求导。考研常把偏导数与二重积分、微分方程结合出综合题。',
  },
  'c-double-int': {
    summary:
      '把定积分推广到平面区域：先沿一个方向累加，再沿另一个方向累加；核心工作是把区域写成两次积分的上下限。',
    keyPoints: [
      '二重积分是二元函数在平面区域上的「体积和」极限；$f\\ge0$ 时它等于以 $D$ 为底、曲面 $z=f(x,y)$ 为顶的曲顶柱体体积。性质与定积分类似：线性、区域可加、保号。',
      '直角坐标：先 $y$ 后 $x$ 时，$\\iint_D f\\,dxdy=\\int_a^b dx\\int_{y_1(x)}^{y_2(x)}f(x,y)dy$。内层积分限含外层变量，外层是常数；先 $x$ 后 $y$ 同理。',
      '交换积分次序：先画出区域 $D$，再用另一种切片重新描述。原式内层是 $y$ 就从 $y$ 的范围反解 $x$，新的内层限含外层变量。考试高频，关键是图要画对。',
      '极坐标：$x=r\\cos\\theta$、$y=r\\sin\\theta$，面积元素 $dxdy=r\\,dr\\,d\\theta$，那个 $r$ 不能漏。圆、圆环、扇形区域，或者被积函数含 $x^2+y^2$ 时优先用极坐标。',
      '对称性可以省算：$D$ 关于 $x$ 轴对称且 $f$ 对 $y$ 为奇函数时积分为 0；关于 $y$ 轴对称且 $f$ 对 $x$ 为奇函数时积分为 0；$D$ 关于 $y=x$ 对称时可以轮换 $x,y$。',
      '选系原则：看区域形状和被积函数哪个更简单。遇到 $e^{-y^2}$、$\\frac{\\sin y}{y}$ 这类原函数积不出的，往往要交换次序把难积的变量放到内层。',
    ],
    formulas: [
      '\\iint_D f(x,y)\\,d\\sigma',
      '\\iint_D f\\,dxdy=\\int_a^b dx\\int_{y_1(x)}^{y_2(x)}f(x,y)\\,dy',
      'x=r\\cos\\theta,\\quad y=r\\sin\\theta,\\quad dxdy=r\\,dr\\,d\\theta',
      '\\iint_D f\\,d\\sigma=\\int_\\alpha^\\beta d\\theta\\int_{r_1(\\theta)}^{r_2(\\theta)}f(r\\cos\\theta,r\\sin\\theta)\\,r\\,dr',
      '\\iint_D 1\\,d\\sigma=A(D)',
    ],
    pitfalls: [
      '极坐标漏掉 $r$。面积元素是 $r\\,dr\\,d\\theta$，不是 $dr\\,d\\theta$；漏掉后单位圆盘面积会算成 $2\\pi$ 而不是 $\\pi$。',
      '交换次序后内层积分限仍写成外层变量的函数。正确结构是内层限可以含外层变量，外层限必须是常数。',
      '区域没分块。比如 $D$ 由 $y=x$、$y=x^2$ 围成，或圆与直线围成，上下边界在不同 $x$ 段不一样，必须拆成几个积分。',
      '不画图直接凭方程写限，容易把内外层写反，或者把 $x$ 型区域当成 $y$ 型。先画区域再定限，比反复检查方程可靠。',
    ],
    examples: [
      {
        q: '计算 $\\iint_D(x+y)\\,dxdy$，其中 $D$ 由 $y=x$、$x=1$ 和 $x$ 轴围成。',
        solution:
          '区域写成 $0\\le x\\le1$、$0\\le y\\le x$。$\\iint_D(x+y)dxdy=\\int_0^1dx\\int_0^x(x+y)dy=\\int_0^1(x^2+\\frac{x^2}{2})dx=\\int_0^1\\frac{3x^2}{2}dx=\\frac{1}{2}$。检验：交换次序，$0\\le y\\le1$、$y\\le x\\le1$，$\\int_0^1dy\\int_y^1(x+y)dx=\\int_0^1(\\frac{1-y^2}{2}+y-y^2)dy=\\frac{1}{2}$，结果一致。',
      },
      {
        q: '计算 $\\iint_De^{-x^2-y^2}dxdy$，其中 $D$ 是 $x^2+y^2\\le1$ 在第一象限的部分。',
        solution:
          '用极坐标，$D$ 写成 $0\\le\\theta\\le\\frac{\\pi}{2}$、$0\\le r\\le1$。原式 $=\\int_0^{\\pi/2}d\\theta\\int_0^1e^{-r^2}r\\,dr=\\frac{\\pi}{2}\\cdot[-\\frac{1}{2}e^{-r^2}]_0^1=\\frac{\\pi}{4}(1-e^{-1})$。检验：被积函数为正，结果为正且小于四分之一单位圆面积 $\\frac{\\pi}{4}$，合理；内层原函数对 $r$ 求导得 $re^{-r^2}$，正确。',
      },
    ],
    connection:
      '前置是多元函数与偏导数（c-multi）：二重积分的积分区域由二元不等式给出，被积函数也是二元函数，先得会看定义域。另一个前置是定积分的应用（c-int-app）：二重积分就是「两次定积分」，微元法和面积、体积的思想直接搬过来。学完它才能算概率中的二维随机变量、曲面面积，也是三重积分和曲面积分的第一步。',
    advanced:
      '数一、数二、数三都考，数二数三常考直角坐标与极坐标计算，数一还会结合三重积分、曲线曲面积分。交换次序和极坐标是考研的固定考点，常与「原函数积不出」的提示一起出现。',
  },

  'c-series': {
    summary:
      '把无穷多个数相加，判断这个和是否趋于一个有限值；正项级数看衰减速度，交错级数看莱布尼茨条件，幂级数把函数展开成多项式。',
    keyPoints: [
      '级数 $\\sum_{n=1}^{\\infty}u_n$ 收敛的定义是部分和 $S_n=u_1+\\cdots+u_n$ 有极限。收敛的必要条件是 $u_n\\to0$，但不充分：调和级数 $\\sum\\frac{1}{n}$ 的通项趋于 0，级数却发散。',
      '正项级数判别链：先看通项是否趋于 0；再试比较判别法（与 $p$ 级数、几何级数比）；比值判别法算 $\\rho=\\lim\\frac{u_{n+1}}{u_n}$，$\\rho<1$ 收敛、$\\rho>1$ 发散、$\\rho=1$ 失效；根值判别法算 $\\rho=\\lim\\sqrt[n]{u_n}$；非负单调函数还可用积分判别法。',
      '交错级数 $\\sum(-1)^{n-1}u_n$：若 $u_n$ 单调递减且趋于 0，则级数收敛（莱布尼茨判别法），且余项满足 $|R_n|\\le u_{n+1}$。',
      '绝对收敛与条件收敛：$\\sum|u_n|$ 收敛叫绝对收敛，绝对收敛必收敛；$\\sum u_n$ 收敛但 $\\sum|u_n|$ 发散叫条件收敛，例如 $\\sum\\frac{(-1)^{n-1}}{n}$。',
      '幂级数 $\\sum a_n(x-x_0)^n$：收敛半径 $R=\\lim|\\frac{a_n}{a_{n+1}}|$（或 $R=1/\\lim\\sqrt[n]{|a_n|}$）；$|x-x_0|<R$ 内绝对收敛，$|x-x_0|>R$ 发散，端点要单独判断。',
      '和函数：在收敛区间内幂级数可以逐项求导、逐项积分，半径不变。常用 $\\frac{1}{1-x}=\\sum x^n$（$|x|<1$），再通过求导或积分得到 $\\ln(1+x)$、$\\arctan x$ 等展开式。',
    ],
    formulas: [
      'S_n=\\sum_{k=1}^{n}u_k,\\quad \\sum_{n=1}^{\\infty}u_n=\\lim_{n\\to\\infty}S_n',
      '\\rho=\\lim_{n\\to\\infty}\\frac{u_{n+1}}{u_n}',
      '\\sum_{n=1}^{\\infty}\\frac{1}{n^p}',
      '\\sum_{n=0}^{\\infty}x^n=\\frac{1}{1-x}\\quad(|x|<1)',
      'R=\\lim_{n\\to\\infty}\\left|\\frac{a_n}{a_{n+1}}\\right|',
      '\\ln(1+x)=\\sum_{n=1}^{\\infty}(-1)^{n-1}\\frac{x^n}{n}\\quad(-1<x\\le1)',
    ],
    pitfalls: [
      '把 $u_n\\to0$ 当成级数收敛的充分条件。$\\sum\\frac{1}{n}$ 是反例；通项趋于 0 只能排除「通项不趋于 0」的级数。',
      '比值判别法算出 $\\rho=1$ 就下结论。此时判别法失效，$\\sum\\frac{1}{n}$ 和 $\\sum\\frac{1}{n^2}$ 的 $\\rho$ 都是 1，但一个发散一个收敛，必须换比较法或积分法。',
      '幂级数只算出收敛半径就写答案，忘记单独检查端点 $x=x_0\\pm R$。端点可能收敛也可能发散，必须代回原级数判断。',
      '交错级数不验证 $u_n$ 单调递减，直接用莱布尼茨判别法。单调性是条件之一，缺了可能发散。',
    ],
    examples: [
      {
        q: '判断级数 $\\sum_{n=1}^{\\infty}\\frac{n+1}{2^n}$ 的敛散性。',
        solution:
          '用比值判别法：$\\frac{u_{n+1}}{u_n}=\\frac{(n+2)/2^{n+1}}{(n+1)/2^n}=\\frac{n+2}{2(n+1)}\\to\\frac{1}{2}<1$，所以级数收敛。检验：通项 $\\frac{n+1}{2^n}\\to0$，与收敛不矛盾；比值极限为 $\\frac{1}{2}$，说明它大致按公比 $\\frac{1}{2}$ 的几何级数衰减，收敛是合理的。',
      },
      {
        q: '求幂级数 $\\sum_{n=1}^{\\infty}\\frac{x^n}{n}$ 的收敛域与和函数。',
        solution:
          '收敛半径 $R=\\lim|\\frac{a_n}{a_{n+1}}|=\\lim\\frac{n+1}{n}=1$。端点：$x=1$ 时为调和级数，发散；$x=-1$ 时为交错级数 $\\sum\\frac{(-1)^n}{n}$，收敛。所以收敛域是 $[-1,1)$。在 $|x|<1$ 内设 $S(x)=\\sum\\frac{x^n}{n}$，逐项求导得 $S_x=\\sum x^{n-1}=\\frac{1}{1-x}$，且 $S(0)=0$，积分得 $S(x)=-\\ln(1-x)$。检验：对 $-\\ln(1-x)$ 求导得 $\\frac{1}{1-x}$，与逐项求导结果一致；$x=0$ 时两边都为 0。',
      },
    ],
    connection:
      '前置是极限的计算（c-limit-calc）：级数收敛就是部分和数列的极限，比较、比值判别法最后都归结为算极限。另一个前置是泰勒公式（c-taylor）：幂级数就是泰勒级数的极限形式，函数展开的系数来自各阶导数。学完它才能做傅里叶级数、近似计算，也是概率中母函数、级数分布的基础。',
    advanced:
      '数一、数三考，数二不考无穷级数。考研重点：正项级数判别、交错级数与绝对/条件收敛、幂级数收敛域与和函数、函数展开成幂级数；数一还会考傅里叶级数。',
  },

  'c-vector-int': {
    summary:
      '把定积分推广到曲线和曲面上：第一类对弧长或面积累加，第二类对坐标累加；格林公式和高斯公式把边界上的积分变成区域内的重积分。',
    keyPoints: [
      '第一类曲线积分 $\\int_L f\\,ds$：$f$ 是线密度，$ds$ 是弧长微元，结果与曲线方向无关。参数化 $x=x(t)$、$y=y(t)$ 后 $ds=\\sqrt{(x_t)^2+(y_t)^2}dt$，$t$ 从小到大。',
      '第二类曲线积分 $\\int_L P\\,dx+Q\\,dy$：变力沿曲线做功，与方向有关，反向变号。参数化后 $dx=x_tdt$、$dy=y_tdt$，上下限按起点到终点的参数顺序，不是按大小。',
      '两类曲线积分的关系：$\\int_L P\\,dx+Q\\,dy=\\int_L(P\\cos\\alpha+Q\\cos\\beta)ds$，其中 $(\\cos\\alpha,\\cos\\beta)$ 是曲线在点处的单位切向量，方向与 $L$ 一致。',
      '格林公式：$L$ 是闭曲线且取正向（逆时针），$D$ 是它围成的区域，$P,Q$ 在 $D$ 上有连续一阶偏导，则 $\\oint_L P\\,dx+Q\\,dy=\\iint_D(Q_x-P_y)dxdy$。曲线不闭就补线，有奇点就挖洞。',
      '第一类曲面积分 $\\iint_\\Sigma f\\,dS$：$f$ 是面密度，与侧无关。曲面写成 $z=z(x,y)$ 时 $dS=\\sqrt{1+(z_x)^2+(z_y)^2}dxdy$，再投影到 $xy$ 平面的区域 $D$。',
      '第二类曲面积分 $\\iint_\\Sigma P\\,dydz+Q\\,dzdx+R\\,dxdy$：通量，与侧有关，换侧变号。高斯公式：$\\Sigma$ 闭且取外侧时，$\\oiint_\\Sigma P\\,dydz+Q\\,dzdx+R\\,dxdy=\\iiint_\\Omega(P_x+Q_y+R_z)dV$。斯托克斯公式把空间闭曲线积分化成曲面积分，了解形式即可。',
    ],
    formulas: [
      '\\int_L f\\,ds=\\int_\\alpha^\\beta f(x(t),y(t))\\sqrt{(x_t)^2+(y_t)^2}\\,dt',
      '\\int_L P\\,dx+Q\\,dy=\\int_\\alpha^\\beta(Px_t+Qy_t)\\,dt',
      '\\oint_L P\\,dx+Q\\,dy=\\iint_D(Q_x-P_y)\\,dxdy',
      '\\iint_\\Sigma f\\,dS=\\iint_D f(x,y,z(x,y))\\sqrt{1+(z_x)^2+(z_y)^2}\\,dxdy',
      '\\oiint_\\Sigma P\\,dydz+Q\\,dzdx+R\\,dxdy=\\iiint_\\Omega(P_x+Q_y+R_z)\\,dV',
      '\\int_L P\\,dx+Q\\,dy=\\int_L(P\\cos\\alpha+Q\\cos\\beta)\\,ds',
    ],
    pitfalls: [
      '格林公式方向用反。正向是逆时针；如果 $L$ 是顺时针，右边要加负号，或者先把方向改过来。',
      '曲线不闭就直接套格林公式。格林公式要求 $L$ 是闭曲线；不闭时补一条辅助线，算完再把辅助线上的积分减掉。',
      '第二类曲线积分参数化后上下限按 $x$ 的大小写，而不是按起点到终点。方向反了结果差一个负号。',
      '第二类曲面积分没定侧。$dxdy$ 前取正对应上侧，取下侧要变号；高斯公式要求曲面取外侧，内侧要加负号。',
    ],
    examples: [
      {
        q: '计算 $\\oint_L(x\\,dy-y\\,dx)$，其中 $L$ 是圆 $x^2+y^2=a^2$，取逆时针方向。',
        solution:
          '参数化 $x=a\\cos t$、$y=a\\sin t$，$t$ 从 $0$ 到 $2\\pi$。$dx=-a\\sin t\\,dt$、$dy=a\\cos t\\,dt$，所以 $x\\,dy-y\\,dx=a^2(\\cos^2t+\\sin^2t)dt=a^2dt$，积分为 $2\\pi a^2$。检验：用格林公式，$P=-y$、$Q=x$，$Q_x-P_y=1-(-1)=2$，$\\iint_D2\\,dxdy=2\\pi a^2$，两种方法一致。',
      },
      {
        q: '计算 $\\int_Ly\\,dx+x\\,dy$，其中 $L$ 是抛物线 $y=x^2$ 上从 $(0,0)$ 到 $(1,1)$ 的一段。',
        solution:
          '参数化 $x=t$、$y=t^2$，$t$ 从 $0$ 到 $1$。$dx=dt$、$dy=2t\\,dt$，原式 $=\\int_0^1(t^2+t\\cdot2t)dt=\\int_0^13t^2dt=1$。检验：$P=y$、$Q=x$ 满足 $Q_x=P_y=1$，积分与路径无关，可取从 $(0,0)$ 到 $(1,1)$ 的直线 $y=x$，得 $\\int_0^12x\\,dx=1$，结果一致。',
      },
    ],
    connection:
      '前置是二重积分（c-double-int）：格林公式把曲线积分变成二重积分，右边就是二重积分；不会定限就算不出结果。另一个前置是空间解析几何（c-vector-geo）：曲线的切向量、曲面的法向量、平面的侧都要用向量表示，格林与高斯公式的几何意义也建立在平面和曲面的定向之上。学完它才能处理电磁学中的环流与通量，也是考研数一曲线曲面积分大题的入口。',
    advanced:
      '只有数一考，数二、数三不考。考研重点是格林公式（补线、挖洞）、第二类曲线积分与路径无关的条件、高斯公式（补面）、两类曲线积分的关系；斯托克斯公式一般只考选择或小问。',
  },

};

export const questions: Question[] = [
  {
    id: 'q-c-indef-int-1',
    node: 'c-indef-int',
    type: 'single',
    level: 2,
    stem: '$\\int\\frac{1}{2x+1}\\,dx$ 的结果是（ ）',
    options: [
      '$\\ln|2x+1|+C$',
      '$\\frac{1}{2}\\ln|2x+1|+C$',
      '$2\\ln|2x+1|+C$',
      '$\\frac{1}{2}\\ln(2x+1)+C$',
    ],
    answer: 'B',
    explain:
      '把 $2x+1$ 看成 $u$，$dx=\\frac{1}{2}du$，所以结果是 $\\frac{1}{2}\\ln|2x+1|+C$。选 A 是漏了系数 $\\frac{1}{2}$；选 C 是把系数乘反了；选 D 在 $2x+1<0$ 时无定义，原函数应带绝对值。',
    hint: '先看内层函数 $2x+1$ 的导数是多少。',
    tags: ['计算'],
  },
  {
    id: 'q-c-indef-int-2',
    node: 'c-indef-int',
    type: 'single',
    level: 2,
    stem: '$\\int x\\cos(x^2)\\,dx$ 的结果是（ ）',
    options: [
      '$\\sin(x^2)+C$',
      '$\\frac{1}{2}\\sin(x^2)+C$',
      '$-\\frac{1}{2}\\sin(x^2)+C$',
      '$\\frac{1}{2}\\cos(x^2)+C$',
    ],
    answer: 'B',
    explain:
      '令 $u=x^2$，则 $du=2x\\,dx$，原式 $=\\frac{1}{2}\\int\\cos u\\,du=\\frac{1}{2}\\sin(x^2)+C$。选 A 漏了 $\\frac{1}{2}$；选 C 符号错；选 D 把正弦和余弦的积分记混，求导后得到的是 $-\\frac{1}{2}\\cdot2x\\sin(x^2)$。',
    hint: '把 $x\\,dx$ 凑成 $d(x^2)$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-indef-int-3',
    node: 'c-indef-int',
    type: 'single',
    level: 3,
    stem: '$\\int\\ln x\\,dx$ 的结果是（ ）',
    options: ['$x\\ln x-x+C$', '$x\\ln x+C$', '$\\frac{1}{2}(\\ln x)^2+C$', '$x\\ln x-1+C$'],
    answer: 'A',
    explain:
      '令 $u=\\ln x$、$dv=dx$，则 $v=x$，原式 $=x\\ln x-\\int x\\cdot\\frac{1}{x}dx=x\\ln x-x+C$。选 C 是把 $\\ln x$ 当成幂函数去积分；选 B、D 漏掉了 $-\\int v\\,du$ 这一项，把它们当成常数处理了。',
    hint: '被积函数只有 $\\ln x$，把 $dv$ 取成 $dx$。',
    tags: ['计算', '易错'],
  },
  {
    id: 'q-c-def-int-1',
    node: 'c-def-int',
    type: 'single',
    level: 1,
    stem: '$\\int_0^1 2x\\,dx$ 的值是（ ）',
    options: ['$1$', '$2$', '$\\frac{1}{2}$', '$0$'],
    answer: 'A',
    explain:
      '原函数是 $x^2$，代入得 $1^2-0^2=1$。它的几何意义是直线 $y=2x$、$x$ 轴和 $x=1$ 围成的三角形面积 $\\frac{1}{2}\\cdot1\\cdot2=1$，与公式结果一致。选 C 是又把三角形面积公式的 $\\frac{1}{2}$ 乘了一次。',
    tags: ['计算'],
  },
  {
    id: 'q-c-def-int-2',
    node: 'c-def-int',
    type: 'single',
    level: 3,
    stem: '设 $f$ 连续，$\\frac{d}{dx}\\int_0^{x^2}\\sin t\\,dt$ 等于（ ）',
    options: ['$\\sin(x^2)$', '$2x\\sin(x^2)$', '$2x\\sin x$', '$\\cos(x^2)$'],
    answer: 'B',
    explain:
      '令 $u=x^2$，由变上限积分求导与链式法则，$\\frac{d}{dx}\\int_0^u\\sin t\\,dt=\\sin u\\cdot\\frac{du}{dx}=2x\\sin(x^2)$。选 A 漏了上限函数的导数 $2x$；选 C 把上限 $x^2$ 直接当成了积分变量。',
    hint: '上限是 $x^2$，求导要乘上限的导数。',
    tags: ['概念', '易错'],
  },
  {
    id: 'q-c-def-int-3',
    node: 'c-def-int',
    type: 'single',
    level: 3,
    stem: '$\\int_0^4|x-2|\\,dx$ 的值是（ ）',
    options: ['$4$', '$8$', '$2$', '$0$'],
    answer: 'A',
    explain:
      '在 $[0,2]$ 上 $|x-2|=2-x$，在 $[2,4]$ 上 $|x-2|=x-2$，所以原式 $=\\int_0^2(2-x)dx+\\int_2^4(x-2)dx=2+2=4$。它等于两个腰长为 2 的等腰直角三角形面积之和。选 D 是忘了在 $x=2$ 处拆分，直接按 $x-2$ 积分得到 0；选 B 是把两个三角形都按矩形面积算，没有乘 $\\frac{1}{2}$。',
    hint: '绝对值在 $x=2$ 处变号，先拆区间。',
    tags: ['计算', '易错'],
  },
  {
    id: 'q-c-def-int-4',
    node: 'c-def-int',
    also: ['c-indef-int'],
    type: 'single',
    level: 4,
    stem: '设 $f$ 连续，$F(x)=\\int_0^x(x-t)f(t)\\,dt$，则 $\\frac{d^2}{dx^2}F(x)$ 等于（ ）',
    options: ['$f(x)$', '$f(x)+xf^{\\prime}(x)$', '$\\int_0^x f(t)\\,dt$', '$f(x)-f(0)$'],
    answer: 'A',
    explain:
      '先把 $x$ 提到积分号外：$F(x)=x\\int_0^xf(t)dt-\\int_0^xtf(t)dt$。求导得 $F^{\\prime}(x)=\\int_0^xf(t)dt+xf(x)-xf(x)=\\int_0^xf(t)dt$，再求导得 $f(x)$。选 B 是把 $F^{\\prime}(x)$ 误当成了 $xf(x)$，再对它求导；选 C 是只求了一阶导。',
    hint: '积分号里的 $x$ 与积分变量 $t$ 无关，可以先拆出来。',
    tags: ['计算', '综合'],
  },
  {
    id: 'q-c-int-app-1',
    node: 'c-int-app',
    type: 'single',
    level: 2,
    stem: '曲线 $y=x$ 与 $y=x^2$ 在 $[0,1]$ 上围成的面积是（ ）',
    options: ['$\\frac{1}{6}$', '$\\frac{1}{3}$', '$\\frac{1}{2}$', '$\\frac{1}{12}$'],
    answer: 'A',
    explain:
      '在 $(0,1)$ 上 $x>x^2$，面积 $A=\\int_0^1(x-x^2)dx=[\\frac{x^2}{2}-\\frac{x^3}{3}]_0^1=\\frac{1}{6}$。选 B 是只算了一个函数的积分 $\\int x^2dx$；选 C 是两曲线在 $x=1$ 处的差，不是面积。',
    tags: ['计算'],
  },
  {
    id: 'q-c-int-app-2',
    node: 'c-int-app',
    type: 'single',
    level: 3,
    stem: '曲线 $y=\\sin x$（$0\\le x\\le\\pi$）与 $x$ 轴围成的区域绕 $x$ 轴旋转，所得旋转体体积是（ ）',
    options: ['$\\frac{\\pi^2}{2}$', '$\\frac{\\pi}{2}$', '$\\pi^2$', '$2\\pi$'],
    answer: 'A',
    explain:
      '$V=\\pi\\int_0^{\\pi}\\sin^2x\\,dx=\\pi\\cdot\\frac{\\pi}{2}=\\frac{\\pi^2}{2}$。选 B 是漏了圆盘公式里的 $\\pi$；选 C 是把 $\\int_0^{\\pi}\\sin^2x\\,dx$ 当成了 $\\pi$ 而不是 $\\frac{\\pi}{2}$。',
    hint: '圆盘法：$dV=\\pi y^2dx$。',
    tags: ['应用'],
  },
  {
    id: 'q-c-int-app-3',
    node: 'c-int-app',
    type: 'single',
    level: 3,
    stem: '曲线 $y=\\frac{2}{3}x^{3/2}$ 从 $x=0$ 到 $x=1$ 的弧长是（ ）',
    options: [
      '$\\frac{2}{3}(2\\sqrt2-1)$',
      '$\\frac{2}{3}(2\\sqrt2+1)$',
      '$\\frac{1}{3}(2\\sqrt2-1)$',
      '$2\\sqrt2-1$',
    ],
    answer: 'A',
    explain:
      '$y_x=\\sqrt{x}$，所以 $s=\\int_0^1\\sqrt{1+x}\\,dx=[\\frac{2}{3}(1+x)^{3/2}]_0^1=\\frac{2}{3}(2\\sqrt2-1)$。选 B 是代下限时把减号写成了加号；选 C 是把根号积分产生的系数算错了。',
    hint: '先算 $y_x$，再套弧长公式。',
    tags: ['计算', '应用'],
  },
  {
    id: 'q-c-improper-1',
    node: 'c-improper',
    type: 'single',
    level: 2,
    stem: '$\\int_1^{+\\infty}\\frac{dx}{x^3}$ 的值是（ ）',
    options: ['$\\frac{1}{2}$', '$\\frac{1}{3}$', '$\\frac{3}{2}$', '发散'],
    answer: 'A',
    explain:
      '先积有限部分：$[-\\frac{1}{2x^2}]_1^b=\\frac{1}{2}-\\frac{1}{2b^2}$，令 $b\\to+\\infty$ 得 $\\frac{1}{2}$。这是 $p=3>1$ 的 $p$ 积分，必收敛；选 B 是把 $\\frac{1}{p}$ 写成了 $\\frac{1}{3}$，选 D 是没有取极限。',
    tags: ['计算'],
  },
  {
    id: 'q-c-improper-2',
    node: 'c-improper',
    type: 'single',
    level: 3,
    stem: '$\\int_0^1\\frac{dx}{x^p}$ 收敛的充要条件是（ ）',
    options: ['$p<1$', '$p>1$', '$p\\le1$', '任意实数 $p$'],
    answer: 'A',
    explain:
      '原函数为 $\\frac{x^{1-p}}{1-p}$（$p\\ne1$），要它在 $0$ 处有有限极限，必须 $1-p>0$，即 $p<1$；$p=1$ 时原函数是 $\\ln x$，趋于 $-\\infty$，发散。选 B 是把无穷区间型 $p$ 积分的条件搬了过来。',
    hint: '瑕点在 $0$，要求 $x^{-p}$ 在 0 附近不能发散得太快。',
    tags: ['概念', '易错'],
  },
  {
    id: 'q-c-improper-3',
    node: 'c-improper',
    type: 'judge',
    level: 3,
    stem: '$\\int_{-1}^1\\frac{dx}{x^2}=-2$。',
    answer: 'F',
    explain:
      '被积函数在 $x=0$ 处无界，这是以 $0$ 为瑕点的反常积分，必须拆成 $\\int_{-1}^0+\\int_0^1$。每一段都发散，所以整个积分发散，不能直接用原函数 $-\\frac{1}{x}$ 代端点。得到 $-2$ 正是忽略瑕点的典型错误。',
    hint: '先检查区间内有没有让被积函数无界的点。',
    tags: ['易错', '概念'],
  },
  {
    id: 'q-c-improper-4',
    node: 'c-improper',
    also: ['c-indef-int'],
    type: 'single',
    level: 4,
    stem: '$\\int_0^{+\\infty}xe^{-x}\\,dx$ 的值是（ ）',
    options: ['$1$', '$\\frac{1}{2}$', '$2$', '发散'],
    answer: 'A',
    explain:
      '分部积分得 $\\int xe^{-x}dx=-(x+1)e^{-x}$，所以 $\\int_0^bxe^{-x}dx=1-(b+1)e^{-b}$。令 $b\\to+\\infty$，$(b+1)e^{-b}\\to0$，结果为 1。选 D 是误以为 $xe^{-x}$ 衰减不够快；实际上指数衰减压过多项式增长。',
    hint: '先分部求原函数，再取上限的极限。',
    tags: ['计算', '综合'],
  },
  {
    id: 'q-c-ode-1',
    node: 'c-ode',
    type: 'single',
    level: 2,
    stem: '方程 $\\frac{dy}{dx}=2xy$ 的通解是（ ）',
    options: ['$y=Ce^{x^2}$', '$y=Ce^{2x}$', '$y=x^2+C$', '$y=Ce^{-x^2}$'],
    answer: 'A',
    explain:
      '分离变量得 $\\frac{dy}{y}=2x\\,dx$，积分得 $\\ln|y|=x^2+C_1$，所以 $y=Ce^{x^2}$。把解求导回代，只有 A 满足方程；选 B 是把 $2x$ 积分成了 $2x$，选 D 是符号错。',
    hint: '先把含 $y$ 的项和含 $x$ 的项分到两边。',
    tags: ['计算'],
  },
  {
    id: 'q-c-ode-2',
    node: 'c-ode',
    type: 'single',
    level: 3,
    stem: '方程 $\\frac{dy}{dx}+y=e^{-x}$ 的通解是（ ）',
    options: ['$y=e^{-x}(x+C)$', '$y=e^x(x+C)$', '$y=Ce^{-x}$', '$y=e^{-x}+C$'],
    answer: 'A',
    explain:
      '$P=1$、$Q=e^{-x}$，积分因子 $\\mu=e^x$，乘后得 $\\frac{d}{dx}(e^xy)=1$，积分得 $e^xy=x+C$，所以 $y=e^{-x}(x+C)$。选 C 是只解了齐次方程；选 D 漏了积分因子带来的 $x$。',
    hint: '一阶线性方程，先算积分因子 $e^{\\int P\\,dx}$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-ode-3',
    node: 'c-ode',
    type: 'single',
    level: 3,
    stem: '方程 $\\frac{dy}{dx}=\\frac{x+y}{x}$ 的通解是（ ）',
    options: ['$y=x\\ln|x|+Cx$', '$y=\\ln|x|+C$', '$y=x\\ln|x|+C$', '$y=Ce^x$'],
    answer: 'A',
    explain:
      '右边是 $1+\\frac{y}{x}$，令 $u=\\frac{y}{x}$，则 $u+x\\frac{du}{dx}=1+u$，即 $x\\frac{du}{dx}=1$，积分得 $u=\\ln|x|+C$，回代 $y=x\\ln|x|+Cx$。选 C 是回代时漏乘了 $x$。',
    hint: '这是齐次方程，令 $u=y/x$。',
    tags: ['计算', '易错'],
  },
  {
    id: 'q-c-ode-4',
    node: 'c-ode',
    type: 'judge',
    level: 3,
    stem: '方程 $\\frac{dy}{dx}=y^2$ 的通解可以写成 $y=-\\frac{1}{x+C}$，它包含了方程的全部解。',
    answer: 'F',
    explain:
      '分离变量时除以 $y^2$，默认 $y\\ne0$，漏掉了常数解 $y=0$；$-\\frac{1}{x+C}$ 只给出非零解。正确说法是通解为 $y=-\\frac{1}{x+C}$，另有特解 $y=0$。',
    hint: '分离变量时除以了什么？它会不会本身等于 0？',
    tags: ['概念', '易错'],
  },
  {
    id: 'q-c-vector-geo-1',
    node: 'c-vector-geo',
    type: 'single',
    level: 2,
    stem: '设 $\\vec{a}=(1,2,-1)$、$\\vec{b}=(2,0,1)$，则 $\\vec{a}\\cdot\\vec{b}$ 等于（ ）',
    options: ['$1$', '$3$', '$-1$', '$0$'],
    answer: 'A',
    explain:
      '数量积按分量相乘再相加：$1\\cdot2+2\\cdot0+(-1)\\cdot1=2-1=1$。选 B 是把 $z$ 分量也乘成了正号；选 C 是符号算错。',
    tags: ['计算'],
  },
  {
    id: 'q-c-vector-geo-2',
    node: 'c-vector-geo',
    type: 'single',
    level: 2,
    stem: '点 $P(1,-2,3)$ 到平面 $2x-y+2z+1=0$ 的距离是（ ）',
    options: ['$\\frac{11}{3}$', '$11$', '$\\frac{11}{9}$', '$1$'],
    answer: 'A',
    explain:
      '代入距离公式：$\\frac{|2\\cdot1-(-2)+2\\cdot3+1|}{\\sqrt{2^2+(-1)^2+2^2}}=\\frac{11}{3}$。选 C 是分母忘记开根号；选 B 是漏了除以法向量模。',
    tags: ['计算'],
  },
  {
    id: 'q-c-vector-geo-3',
    node: 'c-vector-geo',
    type: 'single',
    level: 3,
    stem: '直线 $\\frac{x-1}{1}=\\frac{y}{1}=\\frac{z}{1}$ 与平面 $x+y-z=0$ 的位置关系是（ ）',
    options: ['平行', '垂直', '相交但不垂直', '直线在平面内'],
    answer: 'C',
    explain:
      '方向向量 $\\vec{s}=(1,1,1)$，法向量 $\\vec{n}=(1,1,-1)$，$\\vec{s}\\cdot\\vec{n}=1+1-1=1\\ne0$，所以直线与平面相交；又 $\\vec{s}$ 与 $\\vec{n}$ 不成比例，故不垂直。选 A 需要点积为 0，选 B 需要 $\\vec{s}\\parallel\\vec{n}$，都不成立。',
    hint: '先算方向向量与法向量的数量积。',
    tags: ['概念'],
  },
  {
    id: 'q-c-multi-1',
    node: 'c-multi',
    type: 'single',
    level: 2,
    stem: '设 $z=x^2y^3$，则 $\\frac{\\partial z}{\\partial x}$ 在点 $(1,1)$ 处的值是（ ）',
    options: ['$2$', '$3$', '$6$', '$1$'],
    answer: 'A',
    explain:
      '对 $x$ 求偏导时 $y$ 当常数，$z_x=2xy^3$，代入 $(1,1)$ 得 2。选 C 是求成了 $z_{xy}=6xy^2$；选 B 是求成了 $z_y=3x^2y^2$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-multi-2',
    node: 'c-multi',
    type: 'single',
    level: 3,
    stem: '设 $z=e^{xy}$，则 $\\frac{\\partial^2z}{\\partial x\\partial y}$ 在点 $(0,0)$ 处的值是（ ）',
    options: ['$1$', '$0$', '$e$', '$2$'],
    answer: 'A',
    explain:
      '先对 $x$ 求偏导得 $z_x=ye^{xy}$，再对 $y$ 求导得 $z_{xy}=e^{xy}+xye^{xy}$，代入 $(0,0)$ 得 1。选 B 是把一阶偏导 $z_x$ 在 $(0,0)$ 的值当成了二阶混合偏导；选 C 是把 $e^{xy}$ 在原点直接取成了 $e$。',
    hint: '先对 $x$ 求，再把结果对 $y$ 求。',
    tags: ['计算'],
  },
  {
    id: 'q-c-multi-3',
    node: 'c-multi',
    type: 'single',
    level: 3,
    stem: '设 $z=f(x^2+y^2)$，其中 $f$ 可微，则 $\\frac{\\partial z}{\\partial x}$ 等于（ ）',
    options: [
      '$2xf^{\\prime}(x^2+y^2)$',
      '$f^{\\prime}(x^2+y^2)$',
      '$2xf^{\\prime}(x^2+y^2)+2yf^{\\prime}(x^2+y^2)$',
      '$2yf^{\\prime}(x^2+y^2)$',
    ],
    answer: 'A',
    explain:
      '令 $u=x^2+y^2$，则 $z=f(u)$，$z_x=f^{\\prime}(u)\\cdot u_x=2xf^{\\prime}(x^2+y^2)$。选 C 是把对 $y$ 的项也算进了 $z_x$；选 D 是把 $u_x$ 写成了 $2y$。',
    hint: '外层函数对中间变量求导，再乘中间变量对 $x$ 的偏导。',
    tags: ['计算', '概念'],
  },
  {
    id: 'q-c-multi-4',
    node: 'c-multi',
    type: 'single',
    level: 3,
    stem: '求 $z=x^2+y^2$ 在约束 $x+y=2$ 下的最小值（ ）',
    options: ['$2$', '$0$', '$4$', '$1$'],
    answer: 'A',
    explain:
      '拉格朗日乘数法给出 $2x=\\lambda$、$2y=\\lambda$，所以 $x=y=1$，$z=2$。也可把 $y=2-x$ 代入得 $z=2(x-1)^2+2$，最小值 2。选 B 是只令 $z_x=z_y=0$ 得到 $(0,0)$，但该点不满足约束。',
    hint: '构造 $L=x^2+y^2+\\lambda(x+y-2)$。',
    tags: ['计算', '应用'],
  },
  {
    id: 'q-c-double-int-1',
    node: 'c-double-int',
    type: 'single',
    level: 2,
    stem: '$\\int_0^1dx\\int_0^xdy$ 的值是（ ）',
    options: ['$\\frac{1}{2}$', '$1$', '$\\frac{1}{4}$', '$2$'],
    answer: 'A',
    explain:
      '内层对 $y$ 积分得 $x$，再对 $x$ 积分得 $\\frac{1}{2}$。它的几何意义是直线 $y=x$、$x=1$ 和 $x$ 轴围成的三角形面积 $\\frac{1}{2}$。选 B 是把区域当成了单位正方形。',
    tags: ['计算'],
  },
  {
    id: 'q-c-double-int-2',
    node: 'c-double-int',
    type: 'single',
    level: 3,
    stem: '交换积分次序，$\\int_0^1dx\\int_x^1f(x,y)dy$ 等于（ ）',
    options: [
      '$\\int_0^1dy\\int_0^yf(x,y)dx$',
      '$\\int_0^1dy\\int_y^1f(x,y)dx$',
      '$\\int_0^1dy\\int_0^1f(x,y)dx$',
      '$\\int_0^1dy\\int_x^1f(x,y)dx$',
    ],
    answer: 'A',
    explain:
      '原区域是 $0\\le x\\le1$、$x\\le y\\le1$，即 $y=x$ 上方的三角形。换成先 $x$ 后 $y$：$0\\le y\\le1$、$0\\le x\\le y$，所以是 $\\int_0^1dy\\int_0^yf\\,dx$。选 B 把内外层关系弄反了；选 D 的内层限还含 $x$，不是合法的定限。',
    hint: '先画出区域：它由 $y=x$、$x=1$、$y=1$ 围成。',
    tags: ['概念', '易错'],
  },
  {
    id: 'q-c-double-int-3',
    node: 'c-double-int',
    type: 'single',
    level: 3,
    stem: '$\\iint_D(x^2+y^2)d\\sigma$，其中 $D:x^2+y^2\\le1$，值为（ ）',
    options: ['$\\frac{\\pi}{2}$', '$\\pi$', '$\\frac{\\pi}{4}$', '$2\\pi$'],
    answer: 'A',
    explain:
      '极坐标下 $x^2+y^2=r^2$，面积元素为 $r\\,dr\\,d\\theta$，所以原式 $=\\int_0^{2\\pi}d\\theta\\int_0^1r^3dr=2\\pi\\cdot\\frac{1}{4}=\\frac{\\pi}{2}$。选 B 是漏掉了面积元素里的 $r$，把被积函数当成 $r^2$ 直接积。',
    hint: '圆域优先用极坐标，别忘了面积元素中的 $r$。',
    tags: ['计算'],
  },
  {
    id: 'q-c-double-int-4',
    node: 'c-double-int',
    also: ['c-multi'],
    type: 'single',
    level: 4,
    stem: '$\\iint_De^{-y^2}dxdy$，其中 $D$ 是由直线 $y=x$、$y=1$ 与 $y$ 轴围成的区域，值为（ ）',
    options: ['$\\frac{1-e^{-1}}{2}$', '$1-e^{-1}$', '$\\frac{e^{-1}}{2}$', '$\\frac{1}{2}$'],
    answer: 'A',
    explain:
      '先把区域写成 $0\\le x\\le y\\le1$。对被积函数来说，先对 $y$ 积不出初等原函数，所以换成先对 $x$ 积：原式 $=\\int_0^1dy\\int_0^ye^{-y^2}dx=\\int_0^1ye^{-y^2}dy=\\frac{1-e^{-1}}{2}$。选 B 是内层积分后漏掉了因子 $\\frac{1}{2}$；看到「积不出」就先想换序。',
    hint: '$e^{-y^2}$ 没有初等原函数，试着先对 $x$ 积。',
    tags: ['综合', '易错'],
  },
  {
    id: 'q-c-series-1',
    node: 'c-series',
    type: 'single',
    level: 2,
    stem: '级数 $\\sum_{n=1}^{\\infty}\\frac{1}{n^p}$ 收敛的充要条件是（ ）',
    options: ['$p>1$', '$p<1$', '$p\\ge1$', '$p>0$'],
    answer: 'A',
    explain:
      '$p$ 级数在 $p>1$ 时收敛，$p\\le1$ 时发散；$p=1$ 就是调和级数。选 D 只保证了通项趋于 0，不足以保证收敛。',
    tags: ['概念'],
  },
  {
    id: 'q-c-series-2',
    node: 'c-series',
    type: 'single',
    level: 3,
    stem: '级数 $\\sum_{n=1}^{\\infty}\\frac{(-1)^{n-1}}{n}$ 是（ ）',
    options: ['绝对收敛', '条件收敛', '发散', '无法判断'],
    answer: 'B',
    explain:
      '取绝对值后是调和级数 $\\sum\\frac{1}{n}$，发散；原级数是交错级数，$\\frac{1}{n}$ 单调递减且趋于 0，由莱布尼茨判别法收敛。收敛但不绝对收敛，所以是条件收敛。',
    hint: '先判断加绝对值后的级数。',
    tags: ['概念'],
  },
  {
    id: 'q-c-series-3',
    node: 'c-series',
    type: 'single',
    level: 3,
    stem: '幂级数 $\\sum_{n=0}^{\\infty}\\frac{x^n}{2^n}$ 的收敛半径是（ ）',
    options: ['$2$', '$\\frac{1}{2}$', '$1$', '$+\\infty$'],
    answer: 'A',
    explain:
      '系数 $a_n=\\frac{1}{2^n}$，$R=\\lim|\\frac{a_n}{a_{n+1}}|=\\lim\\frac{2^{n+1}}{2^n}=2$。也可以把它看成公比为 $\\frac{x}{2}$ 的几何级数，$|\\frac{x}{2}|<1$ 即 $|x|<2$ 时收敛。选 B 是把 $R$ 和 $\\frac{1}{R}$ 弄反了。',
    tags: ['计算'],
  },
  {
    id: 'q-c-series-4',
    node: 'c-series',
    also: ['c-taylor'],
    type: 'single',
    level: 4,
    stem: '$\\sum_{n=1}^{\\infty}\\frac{n}{2^n}$ 的和是（ ）',
    options: ['$2$', '$1$', '$4$', '$\\frac{3}{2}$'],
    answer: 'A',
    explain:
      '由 $\\sum_{n=1}^{\\infty}nx^n=\\frac{x}{(1-x)^2}$（$|x|<1$），令 $x=\\frac{1}{2}$ 得 $\\frac{1/2}{(1/2)^2}=2$。也可由 $\\sum x^n=\\frac{1}{1-x}$ 两边求导再乘 $x$ 得到。选 B 是只算了 $\\sum\\frac{1}{2^n}=1$，漏掉了因子 $n$。',
    hint: '从几何级数 $\\sum x^n=\\frac{1}{1-x}$ 出发，求导再乘 $x$。',
    tags: ['计算', '综合'],
  },
  {
    id: 'q-c-vector-int-1',
    node: 'c-vector-int',
    type: 'single',
    level: 2,
    stem: '第一类曲线积分 $\\int_Lf(x,y)\\,ds$ 与曲线方向的关系是（ ）',
    options: ['与方向无关', '反向时变号', '只与起点和终点有关', '恒等于 0'],
    answer: 'A',
    explain:
      '$ds$ 是弧长微元，始终为正，把曲线反向只是改变参数化的方向，不改变弧长和积分值。反向变号的是第二类曲线积分 $\\int P\\,dx+Q\\,dy$。',
    tags: ['概念'],
  },
  {
    id: 'q-c-vector-int-2',
    node: 'c-vector-int',
    type: 'single',
    level: 3,
    stem: '两类曲线积分的关系是（ ）',
    options: [
      '$\\int_LP\\,dx+Q\\,dy=\\int_L(P\\cos\\alpha+Q\\cos\\beta)\\,ds$',
      '$\\int_LP\\,dx+Q\\,dy=\\int_L(P\\sin\\alpha+Q\\sin\\beta)\\,ds$',
      '$\\int_LP\\,dx+Q\\,dy=\\int_L(P+Q)\\,ds$',
      '$\\int_LP\\,dx+Q\\,dy=\\iint_D(Q_x-P_y)\\,dxdy$',
    ],
    answer: 'A',
    explain:
      '第二类曲线积分可以看成向量场 $(P,Q)$ 与单位切向量 $(\\cos\\alpha,\\cos\\beta)$ 的数量积沿弧长累加，所以选 A。选 D 是格林公式，只对闭曲线且取正向时成立，不是两类积分的一般关系。',
    hint: '把 $dx$、$dy$ 写成单位切向量与 $ds$ 的乘积。',
    tags: ['概念'],
  },
  {
    id: 'q-c-vector-int-3',
    node: 'c-vector-int',
    also: ['c-double-int'],
    type: 'single',
    level: 3,
    stem: '设 $L$ 是圆 $x^2+y^2=4$ 取逆时针方向，则 $\\oint_L(x\\,dy-y\\,dx)$ 等于（ ）',
    options: ['$8\\pi$', '$4\\pi$', '$2\\pi$', '$0$'],
    answer: 'A',
    explain:
      '用格林公式，$P=-y$、$Q=x$，$Q_x-P_y=2$，所以原式 $=2\\iint_Ddxdy=2\\cdot\\pi\\cdot2^2=8\\pi$。选 B 是漏乘了被积函数 2；选 C 是把半径当成了 1。',
    hint: '格林公式右边是 $Q_x-P_y$ 在圆上的二重积分。',
    tags: ['计算'],
  },
  {
    id: 'q-c-vector-int-4',
    node: 'c-vector-int',
    also: ['c-double-int'],
    type: 'single',
    level: 4,
    stem: '设 $\\Sigma$ 是球面 $x^2+y^2+z^2=1$ 取外侧，则 $\\oiint_\\Sigma x\\,dydz+y\\,dzdx+z\\,dxdy$ 等于（ ）',
    options: ['$4\\pi$', '$\\frac{4\\pi}{3}$', '$12\\pi$', '$0$'],
    answer: 'A',
    explain:
      '由高斯公式，原式 $=\\iiint_\\Omega(1+1+1)dV=3\\cdot\\frac{4\\pi}{3}=4\\pi$。选 B 是只算了一个分量的体积 $\\frac{4\\pi}{3}$；选 D 是误以为对称性使积分为 0，但这里散度中的三个偏导都等于 $1$，积分值为正。',
    hint: '闭曲面外侧，直接用高斯公式。',
    tags: ['计算', '综合'],
  },

];
