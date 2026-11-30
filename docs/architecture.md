# 设计与实现说明

这份文档写给「三个月后回来改代码的自己」：为什么这么算、哪些地方不能动、想加东西该从哪里下手。

## 一、数据模型

三层，从下往上：

```
skeleton.ts   97 个节点：id / title / stage / branch / prereqs / difficulty / exams
content/*.ts  每个节点的讲解 NodeContent + 若干 Question
data/index.ts 合并成 NODES，算出 children、depth、questionCount，并导出查询函数
```

关键不变量：

- `prereqs` 必须指向已存在的节点，且整张图**无环**（`npm run validate` 会检测）。
- `depth` = 到根的最长路径长度，用来分层排版；同层节点按前置重心排序减少连线交叉。
- 题目的 `node` 是主归属；`also` 是「这题也顺便说明另一个节点」，计入掌握度时权重 ×0.45。
- 内容文件不需要注册：`content/index.ts` 用 `import.meta.glob` 自动聚合，重名题目会被去重并 `console.warn`。

## 二、掌握度（`engine/mastery.ts`）

对每个节点累积一次加权平均：

```
w_i = exp(-age_i / 100)                 // 时间衰减，100 天为半衰尺度
value = (Σ w_i · correct_i + 0.5 × 1.5) / (Σ w_i + 1.5)
```

- 先验 `0.5`、权重 `1.5`：**没测过 = 0.5**，但只抵 1.5 道题，做三四道就能拉开。
  「未知不等于不会」，所以状态单独有一个 `unknown`，UI 里显示「未测」而不是 50%。
- `also` 节点的贡献按 `0.45 × w` 计入。
- 自评：`有把握` 把 value 抬到至少 0.72，`没底` 压到至多 0.4，并记为证据。
- 回潮：最后接触超过 45 天后，每 120 天最多掉 0.22。
- 状态切分：`unknown`（无证据）/ `weak`（< 0.5）/ `learning`（< solidAt）/ `solid`（≥ solidAt，默认 0.8，设置里可调）。

## 三、复习（`engine/srs.ts`）

不用完整的 SM-2，只用一个能解释的分档：

```
intervalDays(m) = 1 / 2 / 4 / 7 / 16 / 35   按掌握度落在哪一档
scheduleReview(prev, mastery)  → due = now + interval ± 加成
```

- 这轮正确率 100% 时延长 60% 上限，错一半就退回短间隔。
- 连续复习（`reps`）额外加成，最多 +60%。
- `due` 优先取用户手动排的 `reviews[node]`，没有就按 `lastAt + interval` 推算。所以即使从没打开过复习页，节点也有到期时间。

## 四、推荐（`engine/recommend.ts`）

三件事，都建立在依赖图上：

1. **目标闭包**：目标节点的所有祖先 + 自己。轨道（`tracks.ts`）就是一组目标节点。
2. **断层收益**：`(1 − m) × (1 + 0.35 × blocked) × (1 + 0.08 × difficulty)`。
   `blocked` 是直接或间接被它挡住的后继节点数——**补一块砖的收益，等于它撑着多少层**。
3. **前沿候选**：只放「前置全部 ≥ 0.5」的节点；分数里乘 `1/(1 + 0.06 × depth)`，越深的越往后。
   已经稳固的节点直接排除。

今日计划 `buildDailyPlan` 固定输出三件事：补漏（gap）/ 新学（learn）/ 复习（review），其中复习优先取逾期最久的。

## 五、诊断（`engine/diagnostic.ts`）

| 模式 | 抽题规则 |
| --- | --- |
| `scan` 基线扫描 | 按学段 + 板块分层，每格最多 3 题，默认 15 题 |
| `target` 目标倒推 | 只从目标闭包里抽，掌握度低的优先，默认 12 题 |
| `node` 单点体检 | 本节点 3 题 + 每个直接前置 1 题（最弱的先） |
| `review` 复习 | 指定节点各 2 题 |

`QuizRunner` 的 `adaptive` 打开时，答错会 `prerequisiteFollowUp` 插一道更基础的前置题到队列下一位——这是「顺藤摸瓜」的关键动作。

## 六、状态与存储（`store/`）

- 单一 `PersistShape`，zustand 持有，300ms 防抖写 IndexedDB（`ds-math-db` → `state` → `root`）。
- IndexedDB 不可用（隐私模式等）时退回 `localStorage` 的 `ds-math-state-v1`。
- 版本字段 `version`（当前 2）；`mergePersist` 会补齐新加的字段，所以加字段是安全的，删字段要写迁移。
- `mistakes: Record<qid, MistakeMeta>` 存错题本上的手工信息：错因（`concept / calc / careless / method`）、一句话备注、手动订正时间。
- 错题列表不单独存，由 `collectWrongItems(attempts, mistakes)`（`src/engine/mistakes.ts`）从作答记录现算：只收答错过的题，`tailCorrect` 记末尾连对次数，`isCorrected` = 手动订正 或 `tailCorrect >= 2`（`CORRECT_STREAK_TO_FIX`）。
- 导入导出就是整个 `PersistShape` 的 JSON。

## 七、界面

- 视觉：纸感底色 + 宋体标题 + 细边框，`src/index.css` 里用 Tailwind v4 的 `@theme` 定义令牌（`paper / ink / accent / seal / moss / amber`）。
- 明暗两套：`:root` 与 `[data-theme='dark']` 各定义一遍令牌，`@theme` 只做 `--color-x: var(--x)` 映射；组件里不判断主题。`src/theme.ts` 管三态（浅色 / 深色 / 跟随系统），`index.html` 有一段内联脚本在首屏前定主题，避免深色用户刷新闪白。SVG 里不能用 `fill="var(--x)"`，要写 `style={{ fill: 'var(--x)' }}`。
- 公式：`MathText` 只信任 KaTeX 的输出，`$...$` 与 `$$...$$` 都会被切出来；内容里忘写 `$` 的纯 LaTeX 会被 `autoMath` 自动补上。
- 知识图谱：`KnowledgeGraph` 是手写的 SVG 分层图，带缩放 / 平移 / 捏合；`k < 0.62` 时自动切 LOD（小色块 + `<title>` 悬停），点一下放大到可读。这是为了让 97 个节点在一屏里还能看出「哪块红」。
- 路由：HashRouter（PWA 静态托管不需要服务端 rewrite）。

## 八、验证

- `npm run validate`：结构 / 环 / LaTeX 渲染 / 答案与选项对齐 / 解析齐全。
- `npm test`：掌握度、间隔、诊断抽题、推荐排序。
- `scripts/e2e.mjs`：Playwright + 本机 Edge，走真实交互（引导 → 答题 → 导入存档 → 各页截图 → 移动端）。
- `scripts/offline.mjs`：装好 Service Worker 后断网重载，确认还能起来。

## 九、还没做的

- **AI**：`src/ai/provider.ts` 只有接口壳，没有实现。接上以后建议先做「换个讲法」和「这题错在哪一步」。
- **桌面封装**：Tauri 需要 Rust，本机没有；Electron 会显著增大体积。现在用 PWA 安装，体验差别主要在文件系统能力，而这个工具不需要。
- **多设备同步**：故意不做。数据在本地，迁移靠导出 JSON。
- **题目难度自适应**：现在难度是静态标注，将来可以按作答情况动态估计（经典 IRT 或简单的 Elo）。
