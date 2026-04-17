import sqlite3InitModule from '@sqlite.org/sqlite-wasm';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SQLiteDB = any;

let dbInstance: SQLiteDB | null = null;
let initPromise: Promise<SQLiteDB> | null = null;

export async function getDb(): Promise<SQLiteDB> {
  if (dbInstance) return dbInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const sqlite3 = await sqlite3InitModule({
      print: console.log,
      printErr: console.error,
    });
    const oo = sqlite3.oo1;

    if (sqlite3.capi.sqlite3_vfs_find('opfs')) {
      dbInstance = new oo.OpfsDb('/athlete-meal-planner.sqlite3');
    } else {
      // Fallback to in-memory DB (no persistence)
      dbInstance = new oo.DB(':memory:', 'ct');
    }

    // Expose for Playwright tests
    if (import.meta.env.VITE_TEST_MODE === 'true') {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window as any).__db = dbInstance;
    }

    return dbInstance;
  })();

  return initPromise;
}
