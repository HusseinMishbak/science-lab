// تقدّم الطالب في تطبيق الويب: { labId: تاريخ الإنجاز }.
const KEY = 'science-lab:v1';

export function createStore(storage) {
  let cache = null;
  const read = () => {
    if (cache) return cache;
    try {
      const v = JSON.parse(storage.getItem(KEY) || '{}');
      cache = v && typeof v === 'object' && !Array.isArray(v) ? v : {};
    } catch {
      cache = {};
    }
    return cache;
  };
  return {
    all: () => ({ ...read() }),
    isDone: (id) => Boolean(read()[id]),
    markDone(id) {
      const v = read();
      v[id] = new Date().toISOString();
      try { storage.setItem(KEY, JSON.stringify(v)); } catch { /* وضع التصفح الخاص: يبقى في الذاكرة */ }
    },
  };
}

const memory = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
let defaultStorage;
try { defaultStorage = globalThis.localStorage || memory(); } catch { defaultStorage = memory(); }
export const store = createStore(defaultStorage);
