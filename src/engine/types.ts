import type { TrackId } from '../data/tracks';

/** 一次作答记录 */
export interface Attempt {
  id: string;
  /** 题目 id */
  qid: string;
  /** 归属节点（题目的主节点） */
  node: string;
  correct: boolean;
  /** 用户选择的选项 / 填空内容 */
  chosen: string;
  /** 毫秒时间戳 */
  ts: number;
  mode: AttemptMode;
  /** 作答耗时（秒，可选） */
  elapsed?: number;
}

export type AttemptMode = 'diagnose' | 'practice' | 'review' | 'mistake';

/** 复习计划：只为「答过题的节点」建立 */
export interface ReviewState {
  node: string;
  /** 下次到期时间戳 */
  due: number;
  /** 间隔天数 */
  interval: number;
  reps: number;
  lastAt: number;
}

export type SelfLevel = 1 | 2 | 3;

/** 主观自评：1 没底 / 2 会一点 / 3 有把握 */
export interface SelfAssess {
  level: SelfLevel;
  at: number;
}

export interface SessionRecord {
  id: string;
  startedAt: number;
  endedAt: number;
  mode: AttemptMode;
  answered: number;
  correct: number;
  nodeIds: string[];
  label: string;
}

export interface NoteRecord {
  text: string;
  updatedAt: number;
}

/** 题目反馈：对题目质量的人工标记 */
export type QuestionFlag = 'wrong-answer' | 'unclear' | 'typo';

/** 错因：错题本上自己标的原因，决定下一步怎么处理 */
export type MistakeReason = 'concept' | 'calc' | 'careless' | 'method';

export const MISTAKE_REASON_LABEL: Record<MistakeReason, string> = {
  concept: '概念不清',
  calc: '算错',
  careless: '看错题',
  method: '没思路',
};

export interface MistakeMeta {
  reason?: MistakeReason;
  note?: string;
  /** 手动标「已订正」的时间；自动判定用最近一次作答 */
  correctedAt?: number;
  at: number;
}

export interface Settings {
  track: TrackId;
  onboarded: boolean;
  /** 掌握度达到多少算「稳固」 */
  solidAt: number;
  /** 每日目标题量 */
  dailyTarget: number;
  /** 默认先看提示 */
  hintFirst: boolean;
  /** 诊断/练习时即时给出对错 */
  instantFeedback: boolean;
  /** AI 讲解提供商 */
  aiProvider: 'off' | 'deepseek' | 'kimi' | 'gpt' | 'custom';
  /** AI 讲解配置 */
  aiConfig: {
    deepseek?: { key: string };
    kimi?: { key: string };
    gpt?: { key: string };
    custom?: { url: string; key: string; model: string };
  };
}

export interface PersistShape {
  version: number;
  settings: Settings;
  attempts: Attempt[];
  reviews: Record<string, ReviewState>;
  selfAssess: Record<string, SelfAssess[]>;
  notes: Record<string, NoteRecord>;
  sessions: SessionRecord[];
  flags: Record<string, QuestionFlag[]>;
  /** 错题本：错因 / 一句话备注 / 手动订正 */
  mistakes: Record<string, MistakeMeta>;
}

export const DEFAULT_SETTINGS: Settings = {
  track: 'foundation',
  onboarded: false,
  solidAt: 0.8,
  dailyTarget: 8,
  hintFirst: false,
  instantFeedback: true,
  aiProvider: 'off',
  aiConfig: {},
};

export const EMPTY_PERSIST: PersistShape = {
  version: 3,
  settings: DEFAULT_SETTINGS,
  attempts: [],
  reviews: {},
  selfAssess: {},
  notes: {},
  sessions: [],
  flags: {},
  mistakes: {},
};
