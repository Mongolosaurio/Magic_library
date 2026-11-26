import { db } from './db';
import { byPosition } from './order';
import type { LibraryData } from './types';

/** Everything in the database. Call it inside a transaction to get a consistent picture. */
export async function readTables(): Promise<LibraryData> {
  const [bookcases, rows, vidrieras, books, wall] = await Promise.all([
    db.bookcases.toArray(),
    db.rows.toArray(),
    db.vidrieras.toArray(),
    db.books.toArray(),
    db.settings.get('wall'),
  ]);
  return {
    ...(wall && { wall: wall.art }),
    bookcases: bookcases.sort(byPosition),
    rows: rows.sort(byPosition),
    vidrieras: vidrieras.sort((a, b) => a.x - b.x),
    books: books.sort((a, b) => a.x - b.x),
  };
}
