import { create } from 'zustand';
import { rebuildProvider } from '../ai/provider';
import { clearPersist, loadPersist, savePersist, type SaveMode } from './db';
import {
  DEFAULT_SETTINGS,
  EMPTY_PERSIST,
  type Attempt,
  type AttemptMode,
  type MistakeMeta,
  type PersistShape,
  type QuestionFlag,
  type ReviewState,
  type SelfLevel,
  type SessionRecord,
  type Settings,
} from '../engine/types';

const uid = () =>
  typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

let saveTimer: ReturnType<typeof setTimeout> | null = null;
function queueSave(data: PersistShape, onResult?: (mode: SaveMode) => void) {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    void savePersist(data).then((mode) => onResult?.(mode));
  }, 300);
}

function mergePersist(raw: unknown): PersistShape {
  const base: PersistShape = {
    ...EMPTY_PERSIST,
    settings: { ...DEFAULT_SETTINGS },
  };
  if (!raw || typeof raw !== 'object') return base;
  // 迁移链：从低版本逐步升到当前版本（3）
  // v1→v2 以前无记录；v2→v3：删除 snapshots 死字段
  const r = raw as Record<string, unknown>;
  return {
    version: 3,
    settings: { ...base.settings, ...(typeof r.settings === 'object' && r.settings ? r.settings as object : {}) },
    attempts: Array.isArray(r.attempts) ? (r.attempts as PersistShape['attempts']) : [],
    reviews: (typeof r.reviews === 'object' && r.reviews ? r.reviews : {}) as PersistShape['reviews'],
    selfAssess: (typeof r.selfAssess === 'object' && r.selfAssess ? r.selfAssess : {}) as PersistShape['selfAssess'],
    notes: (typeof r.notes === 'object' && r.notes ? r.notes : {}) as PersistShape['notes'],
    sessions: Array.isArray(r.sessions) ? (r.sessions as PersistShape['sessions']) : [],
    flags: (typeof r.flags === 'object' && r.flags ? r.flags : {}) as PersistShape['flags'],
    mistakes: (typeof r.mistakes === 'object' && r.mistakes ? r.mistakes : {}) as PersistShape['mistakes'],
    // snapshots 字段在 v3 移除；旧数据中若存在会被此处静默丢弃
  };
}

export interface RecordAttemptInput {
  qid: string;
  node: string;
  correct: boolean;
  chosen: string;
  mode: AttemptMode;
  elapsed?: number;
}

export interface AppStore {
  ready: boolean;
  /** true 表示最近一次存储写入失败（IDB + localStorage 双失败），需向用户提示 */
  saveError: boolean;
  data: PersistShape;
  init: () => Promise<void>;
  recordAttempt: (input: RecordAttemptInput) => Attempt;
  setSelfAssess: (node: string, level: SelfLevel) => void;
  clearSelfAssess: (node: string) => void;
  saveNote: (node: string, text: string) => void;
  finishSession: (rec: Omit<SessionRecord, 'id'>) => void;
  patchSettings: (patch: Partial<Settings>) => void;
  setTrack: (track: Settings['track']) => void;
  setReview: (node: string, state: ReviewState) => void;
  flagQuestion: (qid: string, flag: QuestionFlag) => void;
  unflagQuestion: (qid: string) => void;
  setMistake: (qid: string, patch: Partial<MistakeMeta> | null) => void;
  dismissSaveError: () => void;
  resetAll: () => Promise<void>;
  importData: (json: string) => { ok: boolean; message: string };
}

export const useApp = create<AppStore>((set, get) => {
  // 统一的存储调用：失败时把 saveError 置为 true，恢复后自动清除
  const save = () =>
    queueSave(get().data, (mode) => {
      if (mode === 'failed') set({ saveError: true });
      else if (get().saveError) set({ saveError: false });
    });

  return {
    ready: false,
    saveError: false,
    data: { ...EMPTY_PERSIST, settings: { ...DEFAULT_SETTINGS } },

    init: async () => {
      const raw = await loadPersist();
      const merged = mergePersist(raw);
      set({ data: merged, ready: true });
      rebuildProvider(merged.settings);
    },

  recordAttempt: (input) => {
    const attempt: Attempt = {
      id: uid(),
      qid: input.qid,
      node: input.node,
      correct: input.correct,
      chosen: input.chosen,
      ts: Date.now(),
      mode: input.mode,
      elapsed: input.elapsed,
    };
    set((s) => ({ data: { ...s.data, attempts: [...s.data.attempts, attempt] } }));
    save();
    return attempt;
  },

  clearSelfAssess: (node) => {
    set((s) => {
      const next = { ...s.data.selfAssess };
      delete next[node];
      return { data: { ...s.data, selfAssess: next } };
    });
    save();
  },
  setSelfAssess: (node, level) => {
    set((s) => {
      const list = s.data.selfAssess[node] ?? [];
      return {
        data: {
          ...s.data,
          selfAssess: { ...s.data.selfAssess, [node]: [...list, { level, at: Date.now() }] },
        },
      };
    });
    save();
  },

  saveNote: (node, text) => {
    set((s) => ({
      data: { ...s.data, notes: { ...s.data.notes, [node]: { text, updatedAt: Date.now() } } },
    }));
    save();
  },

  finishSession: (rec) => {
    set((s) => ({
      data: { ...s.data, sessions: [...s.data.sessions, { ...rec, id: uid() }].slice(-300) },
    }));
    save();
  },

  patchSettings: (patch) => {
    set((s) => ({ data: { ...s.data, settings: { ...s.data.settings, ...patch } } }));
    rebuildProvider(get().data.settings);
    save();
  },

  setTrack: (track) => {
    set((s) => ({ data: { ...s.data, settings: { ...s.data.settings, track } } }));
    save();
  },

  setReview: (node, state) => {
    set((s) => ({
      data: { ...s.data, reviews: { ...s.data.reviews, [node]: { ...state, node } } },
    }));
    save();
  },

  flagQuestion: (qid, flag) => {
    set((s) => {
      const list = s.data.flags[qid] ?? [];
      if (list.includes(flag)) return s;
      return { data: { ...s.data, flags: { ...s.data.flags, [qid]: [...list, flag] } } };
    });
    save();
  },

  unflagQuestion: (qid) => {
    set((s) => {
      const next = { ...s.data.flags };
      delete next[qid];
      return { data: { ...s.data, flags: next } };
    });
    save();
  },

  setMistake: (qid, patch) => {
    set((s) => {
      const next = { ...s.data.mistakes };
      if (patch === null) {
        delete next[qid];
      } else {
        const prev = next[qid];
        const merged: MistakeMeta = { ...prev, ...patch, at: Date.now() };
        // 去掉显式置空的字段，避免存一堆 undefined
        if (merged.reason === undefined) delete merged.reason;
        if (merged.note === undefined) delete merged.note;
        next[qid] = merged;
      }
      return { data: { ...s.data, mistakes: next } };
    });
    save();
  },

  dismissSaveError: () => {
    set({ saveError: false });
  },

  resetAll: async () => {
    await clearPersist();
    set({ data: { ...EMPTY_PERSIST, settings: { ...DEFAULT_SETTINGS } } });
    save();
  },

  importData: (json) => {
    try {
      const parsed = JSON.parse(json);
      const merged = mergePersist(parsed);
      if (!merged.attempts.length && !merged.sessions.length && !Object.keys(merged.notes).length) {
        return { ok: false, message: '文件里没有可导入的学习数据' };
      }
      set({ data: merged });
      save();
      return { ok: true, message: `已导入 ${merged.attempts.length} 条作答记录` };
    } catch {
      return { ok: false, message: '解析失败：不是有效的 JSON 备份' };
    }
  }
};
});
