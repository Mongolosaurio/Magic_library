import { liveQuery } from 'dexie';
import { readable } from 'svelte/store';
import { db, ensureDefaults, transaction } from './db';
import { byPosition } from './order';
import type { LibraryData } from './types';

export async function readLibrary(): Promise<LibraryData> {
  const [bookcases, rows, vidrieras, books] = await db.transaction(
    'r',
    [db.bookcases, db.rows, db.vidrieras, db.books],
    () =>
      Promise.all([
        db.bookcases.toArray(),
        db.rows.toArray(),
        db.vidrieras.toArray(),
        db.books.toArray(),
      ]),
  );
  return {
    bookcases: bookcases.sort(byPosition),
    rows: rows.sort(byPosition),
    vidrieras: vidrieras.sort(byPosition),
    books: books.sort(byPosition),
  };
}

export function replaceLibrary(data: LibraryData): Promise<void> {
  return transaction(async () => {
    await Promise.all([
      db.bookcases.clear(),
      db.rows.clear(),
      db.vidrieras.clear(),
      db.books.clear(),
    ]);
    await db.bookcases.bulkAdd(data.bookcases);
    await db.rows.bulkAdd(data.rows);
    await db.vidrieras.bulkAdd(data.vidrieras);
    await db.books.bulkAdd(data.books);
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
