import { openDB, type IDBPDatabase } from 'idb';
import type { PersistShape } from '../engine/types';

const DB_NAME = 'ds-math-db';
const DB_VERSION = 1;
const STORE = 'state';
const KEY = 'root';
const LS_KEY = 'ds-math-state-v1';

let dbPromise: Promise<IDBPDatabase> | null = null;
let idbBroken = false;

function db(): Promise<IDBPDatabase> {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(d) {
        if (!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
      },
    });
  }
  return dbPromise;
}

export async function loadPersist(): Promise<PersistShape | null> {
  if (!idbBroken) {
    try {
      const d = await db();
      const value = (await d.get(STORE, KEY)) as PersistShape | undefined;
      if (value) return value;
    } catch {
      idbBroken = true;
    }
  }
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) return JSON.parse(raw) as PersistShape;
  } catch {
    /* ignore */
  }
  return null;
}

export async function savePersist(state: PersistShape): Promise<void> {
  if (!idbBroken) {
    try {
      const d = await db();
      await d.put(STORE, state, KEY);
      return;
    } catch {
      idbBroken = true;
    }
  }
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(state));
  } catch {
    /* 存储写满或被禁用时静默失败，界面仍可继续用 */
  }
}

export async function clearPersist(): Promise<void> {
  try {
    if (!idbBroken) {
      const d = await db();
      await d.delete(STORE, KEY);
    }
  } catch {
    /* ignore */
  }
  try {
    localStorage.removeItem(LS_KEY);
  } catch {
    /* ignore */
  }
}
