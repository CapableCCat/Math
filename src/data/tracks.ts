import type { Stage } from './types';

export type TrackId = 'foundation' | 'math1' | 'math2' | 'math3' | 'gongkao' | 'free';

export interface Track {
  id: TrackId;
  /** 完整名称 */
  name: string;
  /** 短名，用于窄屏 */
  short: string;
  subtitle: string;
  /** 终点节点：这些节点的掌握度就是「目标水位」 */
  goals: string[];
  /** 主要覆盖学段，用于推荐加权 */
  focus: Stage[];
  /** 给用户看的一句话说明 */
  note: string;
}

export const TRACKS: Track[] = [
  {
    id: 'foundation',
    name: '夯实基础',
    short: '基础',
    subtitle: '义务教育 → 高中主干',
    goals: ['j-quad-fn', 'j-similar', 'j-word', 'j-stat'],
    focus: ['primary', 'junior', 'senior'],
    note: '先把初中的代数、函数、几何、应用题四条主干打通，高中部分跟着补。',
  },
  {
    id: 'math1',
    name: '考研数学一',
    short: '数一',
    subtitle: '高数 + 线代 + 概率',
    goals: ['c-series', 'c-vector-int', 'l-quadform', 'pb-stat', 'c-double-int'],
    focus: ['senior', 'college'],
    note: '范围最全：无穷级数、曲线曲面积分、二次型、数理统计都要。',
  },
  {
    id: 'math2',
    name: '考研数学二',
    short: '数二',
    subtitle: '高数（不含级数）+ 线代',
    goals: ['c-ode', 'c-multi', 'c-double-int', 'l-eigen', 'l-system'],
    focus: ['senior', 'college'],
    note: '不考概率、不考级数和曲线曲面积分，但高数部分更深更重。',
  },
  {
    id: 'math3',
    name: '考研数学三',
    short: '数三',
    subtitle: '高数 + 线代 + 概率统计',
    goals: ['c-series', 'c-multi', 'c-double-int', 'l-quadform', 'pb-stat'],
    focus: ['senior', 'college'],
    note: '经济类：级数、二重积分、概率统计都在范围内，难度比数一低一档。',
  },
  {
    id: 'gongkao',
    name: '公考数量关系',
    short: '公考',
    subtitle: '行测 · 数量关系',
    goals: ['g-perm', 'g-extremum', 'g-travel', 'g-engineering', 'g-geometry', 'g-equation'],
    focus: ['primary', 'junior', 'senior', 'exam'],
    note: '拼的是题型和方法，不拼计算量：比例、方程、排列组合、最值。',
  },
  {
    id: 'free',
    name: '自由学习',
    short: '自由',
    subtitle: '不设终点，按兴趣和短板走',
    goals: [],
    focus: ['primary', 'junior', 'senior', 'college', 'exam', 'extra'],
    note: '没有固定终点，推荐完全按「当前最薄弱的前沿节点」来排。',
  },
];

export const TRACK_MAP = new Map(TRACKS.map((t) => [t.id, t]));

export const DEFAULT_TRACK_ID: TrackId = 'foundation';

export function getTrack(id: string | undefined | null): Track {
  return TRACK_MAP.get((id ?? DEFAULT_TRACK_ID) as TrackId) ?? TRACK_MAP.get(DEFAULT_TRACK_ID)!;
}

/** 目标轨道覆盖的节点（起点到终点的全部前置闭包） */
export function trackCoverage(track: Track): Set<string> {
  return new Set(track.goals);
}
