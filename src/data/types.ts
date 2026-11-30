/**
 * DS 数学查缺补漏系统 —— 数据模型
 *
 * 设计原则：
 * 1. 知识是「有向无环图」：每个节点只依赖它的直接前置（prereqs），
 *    跨级的深层依赖由算法沿边展开，不在数据里重复声明。
 * 2. 内容与结构分离：skeleton.ts 定义「有哪些节点、谁依赖谁」，
 *    content/*.ts 定义「这个节点讲什么、练什么」。
 * 3. 题库中的每道题都必须挂到一个主节点上，可选挂若干次节点，
 *    这样答错一道题可以同时给多个知识点记一笔。
 */

/** 学段 */
export type Stage = 'primary' | 'junior' | 'senior' | 'college' | 'exam' | 'extra';

/** 知识板块（用于分组、统计、配色） */
export type BranchId =
  | 'number' // 数与运算
  | 'algebra' // 代数与方程
  | 'function' // 函数与分析
  | 'geometry' // 几何
  | 'stat' // 统计与概率
  | 'calculus' // 微积分
  | 'linear' // 线性代数
  | 'prob' // 概率论
  | 'counting' // 计数与数论
  | 'gongkao'; // 数量关系

/** 节点层级：主干（必学链路） / 支线（拓展、专题） */
export type Line = 'core' | 'branch';

/** 骨架：只描述结构与元信息 */
export interface SkeletonNode {
  id: string;
  title: string;
  stage: Stage;
  branch: BranchId;
  prereqs: string[];
  line: Line;
  difficulty: 1 | 2 | 3 | 4 | 5;
  /** 命中的考试：'数一' | '数二' | '数三' | '公考' */
  exams?: string[];
  /** 别名 / 检索关键词 */
  aliases?: string[];
}

/** 讲解内容：学习者真正要读的东西 */
export interface NodeContent {
  /** 一句话定位：这个知识点到底在解决什么问题 */
  summary: string;
  /** 核心要点，3-6 条，按「先是什么、再怎么算、最后注意什么」组织 */
  keyPoints: string[];
  /** 公式卡，KaTeX 源码（不要包 $$） */
  formulas?: string[];
  /** 常见坑，2-4 条，必须具体到"错在哪一步" */
  pitfalls?: string[];
  /** 例题，1-2 道，带完整解答过程 */
  examples?: WorkedExample[];
  /** 与前后的关系：为什么必须先学前置、学了它能干什么 */
  connection?: string;
  /** 进阶视角（考研/公考怎么考），可选 */
  advanced?: string;
}

export interface WorkedExample {
  q: string;
  solution: string;
}

export type QuestionType = 'single' | 'multi' | 'judge' | 'fill';

/** 题目 */
export interface Question {
  id: string;
  /** 主节点：这道题主要考什么 */
  node: string;
  /** 次节点：答错时一并记过的知识点 */
  also?: string[];
  type: QuestionType;
  /** 1 基础 · 2 常规 · 3 综合 · 4 拔高 · 5 压轴 */
  level: 1 | 2 | 3 | 4 | 5;
  stem: string;
  /** single / multi 的选项，judge / fill 不需要 */
  options?: string[];
  /**
   * 答案：
   *  - single: 'A' ~ 'F'
   *  - multi:  'ABD'（升序字母）
   *  - judge:  'T' | 'F'
   *  - fill:   '答案1|可接受的等价写法2'
   */
  answer: string;
  explain: string;
  /** 提示，答错后先给提示再给解析 */
  hint?: string;
  /** 细标签：'概念' | '计算' | '应用' | '易错' */
  tags?: string[];
}

/** 合并后的完整知识节点 */
export interface KnowledgeNode extends SkeletonNode {
  content: NodeContent;
  /** 直属后继（由骨架反向计算） */
  children: string[];
  /** 依赖深度：根为 0 */
  depth: number;
  /** 该节点缺少撰写内容（用于开发期提醒） */
  missingContent?: boolean;
  /** 该节点的题目数量 */
  questionCount: number;
}

export const STAGE_META: Record<Stage, { label: string; short: string; order: number }> = {
  primary: { label: '小学', short: '小学', order: 0 },
  junior: { label: '初中', short: '初中', order: 1 },
  senior: { label: '高中', short: '高中', order: 2 },
  college: { label: '大学', short: '大学', order: 3 },
  exam: { label: '备考', short: '备考', order: 4 },
  extra: { label: '拓展', short: '拓展', order: 5 },
};

export const BRANCH_META: Record<BranchId, { label: string; hue: number }> = {
  number: { label: '数与运算', hue: 24 },
  algebra: { label: '代数与方程', hue: 200 },
  function: { label: '函数与分析', hue: 258 },
  geometry: { label: '几何', hue: 150 },
  stat: { label: '统计与概率', hue: 320 },
  calculus: { label: '微积分', hue: 212 },
  linear: { label: '线性代数', hue: 176 },
  prob: { label: '概率论', hue: 340 },
  counting: { label: '计数与数论', hue: 42 },
  gongkao: { label: '数量关系', hue: 8 },
};
