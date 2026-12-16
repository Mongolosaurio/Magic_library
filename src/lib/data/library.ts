import { liveQuery } from 'dexie';
import { readable } from 'svelte/store';
import { db, ensureDefaults, transaction } from './db';
import { readTables } from './tables';
import type { LibraryData } from './types';

export function readLibrary(): Promise<LibraryData> {
  return db.transaction('r', db.tables, readTables);
}

export function replaceLibrary(data: LibraryData): Promise<void> {
  return transaction(async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
    await db.bookcases.bulkAdd(data.bookcases);
    await db.rows.bulkAdd(data.rows);
    await db.vidrieras.bulkAdd(data.vidrieras);
    await db.books.bulkAdd(data.books);
    if (data.wall) await db.settings.add({ id: 'wall', art: data.wall });
    if (data.name) await db.settings.add({ id: 'name', name: data.name });
    if (data.menu) await db.settings.add({ id: 'menu', look: data.menu });
    await db.fonts.bulkAdd(data.fonts ?? []);
    await db.wanted.bulkAdd(data.wanted ?? []);
  });
}

export interface LibraryState {
  data?: LibraryData;
  /** Set when the browser does not let us read the database. */
  failed?: boolean;
}

/** The whole library; updates by itself whenever the database changes. */
export const library = readable<LibraryState>({}, (set) => {
  let stop = () => {};
  let cancelled = false;
  ensureDefaults()
    .then(() => {
      if (cancelled) return;
      const subscription = liveQuery(readLibrary).subscribe({
        next: (data) => set({ data }),
        error: (error) => {
          console.error(error);
          set({ failed: true });
        },
      });
      stop = () => subscription.unsubscribe();
    })
    .catch((error) => {
      console.error(error);
      set({ failed: true });
    });
  return () => {
    cancelled = true;
    stop();
  };
});
