import { parseSave, type Save } from './format';

const DB = 'city-world', STORE = 'saves', KEY = 'current';

function open(): Promise<IDBDatabase> {
  return new Promise((ok, no) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  });
}
async function run<T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, no) => {
      const t = db.transaction(STORE, mode), r = f(t.objectStore(STORE));
      t.oncomplete = () => ok(r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally { db.close(); }
}
export const writeSave = (s: Save): Promise<unknown> => run('readwrite', (o) => o.put(s, KEY));

/** Reads the autosave. A damaged one is kept under another key rather than overwritten. */
export async function readSave(): Promise<ReturnType<typeof parseSave> | null> {
  const raw: unknown = await run('readonly', (o) => o.get(KEY));
  if (raw === undefined) return null;
  try { return parseSave(raw); } catch (e) {
    try { await run('readwrite', (o) => o.put(raw, `damaged-${Date.now()}`)); } catch { /* quota or storage error must not mask the original SaveError */ }
    throw e;
  }
}
