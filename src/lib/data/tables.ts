import { db } from './db';
import { byPosition } from './order';
import type { LibraryData } from './types';

/** Everything in the database. Call it inside a transaction to get a consistent picture. */
export async function readTables(): Promise<LibraryData> {
  const [bookcases, rows, vidrieras, books, settings, fonts, wanted] = await Promise.all([
    db.bookcases.toArray(),
    db.rows.toArray(),
    db.vidrieras.toArray(),
    db.books.toArray(),
    db.settings.toArray(),
    db.fonts.toArray(),
    db.wanted.toArray(),
  ]);
  return {
    ...Object.fromEntries(
      settings.map((setting) => {
        if (setting.id === 'wall') return ['wall', setting.art];
        if (setting.id === 'name') return ['name', setting.name];
        return ['menu', setting.look];
      }),
    ),
    ...(fonts.length && { fonts }),
    // Newest first.
    ...(wanted.length && { wanted: wanted.sort((a, b) => b.added.localeCompare(a.added)) }),
    bookcases: bookcases.sort(byPosition),
    rows: rows.sort(byPosition),
    vidrieras: vidrieras.sort((a, b) => a.x - b.x),
    books: books.sort((a, b) => a.x - b.x),
  };
}
