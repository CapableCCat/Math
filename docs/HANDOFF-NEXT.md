# 新对话交接 · 2026-12-02 13:44

这份文档是写给**下一个对话**的：你接手时先读完它，就知道这个项目是什么、做到哪、哪里不能碰、下一步该干什么。旧的 `docs/HANDOFF.md` 是功能状态清单（已有什么 / 还缺什么），这份是「上下文 + 交接」。

---

## 〇、三十秒版本

一个人自学数学用的查缺补漏工具。**本地优先的 PWA**，Vite + React 19 + TS + Tailwind v4，数据全在浏览器 IndexedDB 里，不联网、无账号。

核心不是题库，是**依赖图 + 诊断**：97 个知识点连成一张有向无环图，用少量题探你断在哪一层，然后顺着依赖链补，再按间隔重复复习。

- 代码：`E:\\Project\\Own Project\\Math`，远程 `git@github.com:CapableCCat/Math.git`，分支 `main`，**HEAD `ca5fe2b`，工作区干净，已推送**。
- 题库 **768 道**，97 节点，6 学段，10 板块，全部人工编写 + 脚本体检通过。
- 单测 23 个全绿；`tsc` / `build` / `e2e` / 暗色截图 / 离线验证全通过。
- 用户是项目所有者和唯一使用者，非程序员背景，会中文提需求，**倾向「你先做，遇到问题再问」**。

---

## 一、它现在能干什么（11 项，全部可用）

| 功能 | 路由 | 说明 |
| --- | --- | --- |
| 知识图谱 | `/tree` | 分层 DAG，滚轮缩放、拖拽平移、双指捏合；缩太小自动切色块热力图（LOD）；点节点看前置 / 后续 / 掌握度 |
| 基线扫描 | `/diagnose` | 六学段 + 十板块抽样 15 题，答错顺带追一道前置题（定位断层的核心手段） |
| 目标倒推 | `/diagnose` | 选一个目标节点，只从它的祖先闭包出题 |
| 单点体检 | `/diagnose?node=` | 本节点 3 题 + 直接前置各 1 题 |
| 节点页三段式 | `/node/:id` | **读 → 测（3 题）→ 记（自评 + 一句话笔记）**；自评可点、可撤销、有回显 |
| 今天这一串 | `/session` | **清错题 → 补漏 → 新学 → 复习**，一条线走完；开始时冻结步骤，中途不会变 |
| 复习队列 | `/review` | 1/2/4/7/16/35 天分档，按本轮正确率改间隔；未来 30 天日程 |
| 错题本 | `/mistakes` | 按题 / 按知识点两种视图；四种错因、一句话备注、**订正要连对两次**、塞回复习、题目质量标记 |
| 统计 | `/stats` | 30 天热力、掌握度分布、学段 × 板块矩阵、十题滚动正确率、会话记录 |
| 暗色模式 | 顶栏 / 设置·外观 | 三态：浅色 / 深色 / 跟随系统；首屏内联脚本防闪白 |
| 数据备份 | 设置·数据 | 导出 / 导入 JSON（换机器、换浏览器靠它） |

---

## 二、代码地图（改之前先看这里）

```
src/
  data/
    types.ts          Stage / BranchId / SkeletonNode / NodeContent / Question 类型
    skeleton.ts       97 节点骨架（DAG），只写标题和前置，不写内容
    tracks.ts         6 条目标轨道（夯实基础 / 数一二三 / 公考 / 自由）
    index.ts          骨架 + 内容合并成 NODES/NODE_MAP/QUESTIONS_BY_NODE，提供 ancestorsOf / searchNodes 等
    content/
      index.ts        import.meta.glob 自动聚合所有内容模块（新加文件不用改这里）
      primary|junior|senior|calculus-1|calculus-2|linear-prob|gongkao.ts   原始 380 题
      extra-*.ts      追加的 388 题（题号前缀 x-）
  engine/            纯函数，无 React，全部有单测或可单测
    types.ts          Attempt / ReviewState / MistakeMeta / Settings / PersistShape
    mastery.ts        掌握度公式（见下）
    srs.ts            间隔重复
    recommend.ts      断层排序 gapReport、前沿候选 frontierCandidates、今日计划 buildDailyPlan
                      repairPath() 已实现（按依赖顺序排列待补节点），但尚未接 UI
    diagnostic.ts     四种出题策略 + 答错追问前置
    mistakes.ts       错题聚合 collectWrongItems / isCorrected / remainingToFix
    stats.ts          连击、正确率、日桶
    time.ts           日期格式化
  store/
    index.ts          zustand 单一 data: PersistShape + 所有 action
    db.ts             IndexedDB（失败降级 localStorage，失败静默——尚无用户提示）
    hooks.ts          useMastery / usePlan / useTrack / usePersist
  components/
    Shell.tsx         侧栏 + 顶栏 + 移动端底部导航 + pageMeta 标题映射
    KnowledgeGraph.tsx  SVG 分层 DAG（自己算布局，没有第三方图库）
    QuestionCard.tsx  四种题型判分（single/multi/judge/fill）；judgeAnswer 已 export，尚无单测
    QuizRunner.tsx    队列式答题 + 自适应插前置题；elapsed 耗时已记录但界面未展示
    MathText.tsx      $...$ / $$...$$ 走 KaTeX；autoMath 兜底裸 LaTeX
    ui.tsx            StatusPill / Ring / Bar / Difficulty / Modal / Empty ...
    ThemeToggle.tsx   三态主题按钮
  pages/            10 个页面，一个文件一页
  theme.ts            主题解析与应用（唯一入口 setThemeMode）
  ai/provider.ts      AI 讲解接口占位，未接任何模型
```

**已知死字段**：`PersistShape.snapshots` 在类型里存在、`EMPTY_PERSIST` 里初始化，但全库从未写入，是留给「每日快照成长曲线」功能的占位，尚未落地。

---

## 三、必须知道的不变量与坑（这些踩过）

1. **掌握度不是开关**：`value = (Σw·correct + 0.5×1.5) / (Σw + 1.5)`，`w = exp(-age/100天)`；`also` 节点按 0.45 权重折算；自评 3 分会抬到 ≥0.72、1 分压到 ≤0.4；45 天没碰最多衰减 0.22。改公式要同步 `tests/engine.test.ts`。
2. **没有证据 ≠ 不会**：`statusOf(value, evidence, solidAt)` 里 `evidence=false` 一律 `unknown`，界面显示「未测」而不是 50%。
3. **Session 必须冻结**：`/session` 在 `begin()` 里 `setFrozen(liveSteps)`。不冻结的话，答题改变掌握度 → `buildDailyPlan` 重算 → 步骤内容中途换掉（这个 bug 修过，别改回去）。
4. **Session 的每一步只能有一个节点**：`Step.node` 被 `setReview` / 掌握度 delta 复用。所以「清错题」步只取错题最多的**那个**节点，不混节点。若要扩展 repairPath 多节点进 Session，必须先重新审查这个约束。
5. **SVG 不能写 `fill="var(--x)"`**：必须 `style={{ fill: 'var(--x)' }}`。主题换色靠 CSS 变量，`.tsx` 里不要出现十六进制颜色（曾经有 40 处，已清理）。
6. **TS 7 的单文件检查**：`npx tsc --noEmit <file>` 在有 tsconfig 的仓库里会报 `TS5112` 且退出码可能是 0，**必须加 `--ignoreConfig`** 才是真检查。全量检查用 `npx tsc --noEmit -p tsconfig.json`。
7. **`src/data/index.ts` 用了 `import.meta.glob`**，Node 脚本里 import 它会炸。所以 `scripts/validate.ts` / `scripts/seed.ts` 自己扫目录 + 动态 import 内容模块。
8. **错题不单独存**：由 `collectWrongItems(attempts, mistakes)` 现算；订正判据 = 手动标记 或 末尾连对 2 次（`CORRECT_STREAK_TO_FIX`）。改判据会改变所有历史数据的显示。
9. **题库只新增文件，不改老文件**：多 agent 并行写内容时靠这条避免冲突；`content/index.ts` 自动聚合。
10. **PWA 缓存**：改完要 `npm run build` 才会更新 `dist/sw.js`；dev 模式下没有 SW，别在 dev 里测离线。
11. **数据版本号没有迁移链**：`mergePersist` 里写死 `version: r.version ?? 2`，没有按版本号执行迁移的逻辑。如果结构变化，必须手写 migration step，不能只靠 `?? defaultValue` 兜底。

---

## 四、怎么跑起来、怎么验收

```bash
npm install                       # 首次
npm run dev                       # http://localhost:5173
启动.bat                          # 构建 + preview 到 4173（给非程序员用）
```

五个验收命令（改完必跑，全绿才算完）：

```bash
npx tsc --noEmit -p tsconfig.json     # 类型
npm run validate                      # 内容体检：97 节点 / 768 题 / KaTeX 全渲染
npx vitest run                        # 23 个单测
npm run build                         # 构建 + 生成 SW
node scripts/e2e.mjs                  # 真浏览器走一遍（需 dev 在 5183）
```

`scripts/` 里的验收脚本（用 Playwright + 本机 Edge，不是 Chromium）：

| 脚本 | 干什么 | 前置 |
| --- | --- | --- |
| `e2e.mjs` | 引导 → 答题 → 各页截图 | dev server 5183 |
| `dark.mjs` | 暗色逐页截图 + 浅色对照 | 同上 |
| `sessionflow.mjs` | 走完「今天这一串」并验证收尾 | 同上 |
| `nodeflow.mjs` | 节点页读→测→记 + 自评选中/撤销 | 同上 |
| `mistakes.mjs` | 错题标记、备注、按知识点视图 | 同上 |
| `offline.mjs` | 装 SW 后断网重载 | preview（需显式传 URL） |
| `seed.ts` | 造一份假存档 `shots/seed.json` | `npx tsx scripts/seed.ts` |

截图都落在 `shots/`（已 gitignore，可随时重跑）。

> **注意**：e2e 脚本硬编码了本机 Edge（`channel: 'msedge'`）和端口 5183，在 CI（Linux）里跑不起来。若要加 CI e2e，需要改成通过环境变量 `BROWSER` 和 `PORT` 控制。

---

## 五、还没做 / 明确缺的（按建议优先级）

### 功能缺口

1. **AI 讲解没接**（P1）。`src/ai/provider.ts` 只有接口（`explainQuestion` 未接模型时返回 null）。要接的话：节点页答错后、错题本每题下方各加一个「AI 解释」入口，接 OpenAI 兼容接口，注意**不能把整份题库发出去**，只发当前这一道；密钥 / 地址在设置里配置。
2. **错题补漏路径未闭环**（P1）。`repairPath()` 在 `src/engine/recommend.ts` 末尾已实现，但无任何 UI 调用。错题的知识点视图里检测到了前置薄弱（`upstreamWeak`），只显示标记，没有跳转动作。最小改动：加「去补前置」按钮，跳 `/node/:prereqId`。
3. **`snapshots` 是死字段**（P1）。`PersistShape.snapshots` 全库从未写入，是「每日掌握度快照→成长曲线」的占位。要么在 `finishSession` 时写入并在统计页画折线，要么删掉这个字段（需版本号升 3 + migration）。
4. **没有 CI**（P1）。仓库是公开的，但没有 GitHub Actions；想加就三步：install → tsc + validate + vitest + build（e2e 因本机 Edge 依赖暂跳过）。
5. **原生封装没做**（P3）。PWA 已可安装到桌面/手机；Tauri/Electron/Capacitor 三条路线的配置要点在 `docs/desktop.md`，本机没有 Rust，未验证。
6. **多设备同步没有**（搁置）。目前靠导出/导入 JSON。要做就得引入后端或 WebDAV，与「不联网」的定位冲突，先别急。
7. **证明题、计算过程题判不了**（设计边界）。只支持四种客观题型，设置页「关于」里写明了，不是 bug。

### 性能与稳定性

8. **IndexedDB 降级时无用户提示**（P2）。`db.ts` 的 `savePersist` 在 IDB 失败后静默降级 localStorage，localStorage 有 5MB 上限，超限后数据静默丢失，用户完全不知道。需要在写入最终失败时向 Shell 推一个持续性警告。
9. **`computeMastery` 全量重算**（P2，当前量级无感知，中期隐患）。`useMastery` 的 memo 依赖整个 attempts 数组，每次答题都重算所有历史。几个月后 attempts 累积数千条时开销会明显。

### 用户体验

10. **fill 题偏少**（P3）。全库 768 道：单选 533 / 判断 127 / 填空 106 / 多选 2。原始内容文件（非 extra-*）里填空题只有 3 道，微积分和线代题库几乎全是单选。需补充来自可靠来源的填空题（教材例题、真题），新增到 extra-*.ts，不改旧文件。填空题的 answer 字段必须用 `|` 覆盖等价写法。
11. **移动端图谱偏挤，LOD 阈值未真机验证**（P3）。双指捏合已实现，但 97 节点在手机窄屏下密集，LOD 切换阈值硬编码，尚未在真机上验过合适与否。
12. **统计页缺周环比**（P3）。只有 30 天柱状和滚动正确率，没有「本周 vs 上周」的题量和正确率对比。逻辑可以直接基于 `dailyBuckets`，工作量小。

### 可维护性

13. **数据版本无迁移链**（P4）。见第三节第 11 条。
14. **`elapsed` 记录了但无处展示**（P4）。`Attempt.elapsed`（答题耗时，秒）已记录进 attempts，但统计和错题本都没用到它。慢而对说明在想，快而错说明看错题，有参考价值，目前白存着。

### 测试与文档

15. **`judgeAnswer` 无单测**（P5）。填空容错逻辑（normFill：Unicode 减号 / 全角字符 / `\\left\\right` 等）是刚加的，最容易被扩展时意外破坏，但 `tests/engine.test.ts` 里没有对应用例。`judgeAnswer` 已 export，可直接 import 测。
16. **e2e 脚本 CI 不兼容**（P5）。见「四」里的注意事项。

---

## 六、下一步最值得做的三件事

1. **接 AI 换个讲法**（用户明确期待过，接口已备好，工作量小、感知强）。
2. **把「错题」真正闭环**：知识点视图里加「去补前置」跳转按钮，把 `repairPath` 接上 UI。
3. **加 CI**：加一个 `.github/workflows/ci.yml`，push 时自动跑 tsc + validate + vitest + build。

---

## 七、和用户协作的约定

- 全程中文交流，代码注释中文，commit **标题英文、正文中文**，按功能分点提交（用户明确要求过）。
- 用户希望「遇到问题随时问」，不要憋着猜；但设计细节由我们定（他说过「你想怎么样设计还是看你自己」）。
- **商业化 / 与教育机构合作的话题已明确暂停**（2026-11-30 20:41），不要再提。
- 他会在下班/回宿舍时要求暂停，并要一份交接文档——**这时候第一件事是保证工作区干净、已推送、文档已更新**。
- 他的设备：Windows + Edge，代理端口 7897（SSH 直连 GitHub 不需要代理）。`docs/豆包.md` 是个人笔记，**故意被 .gitignore 排除**，不要加进仓库。

---

## 八、当前仓库状态（2026-12-02 13:44）

```
ca5fe2b feat(session): start the daily run with the questions you still got wrong
2f80110 feat(mistakes): require two correct answers in a row before a question counts as fixed
db080f6 docs: record the question review outcome and add MIT license
53a8a40 fix(quiz): accept unicode minus and full-width input in fill answers
388ca5f fix(content): correct three questions flagged in review
22c933d chore(scripts): capture dark-mode mistakes node view
743098f feat(mistakes): group wrong answers by knowledge node
27b42c6 docs: add readme, architecture, content spec, desktop notes and status list
...（其余 9 个为首次入库的分层提交）
```

- 许可：MIT（`LICENSE`）。
- 28 道曾经可疑的题：**已全部逐题复核**，25 道确认无误、3 道已改，结论记在 `docs/HANDOFF.md` 第五节。
- 没有未提交改动，没有未推送提交。
- 2026-12-02：通过代码审查整理了 13 项未完成优化点，记录在本文档「五」节（新版，原版更精简）。
