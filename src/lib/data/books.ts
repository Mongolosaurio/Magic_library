import { db, newId, transaction } from './db';
import { moveItem, rehome } from './moves';
import { DEFAULT_ROW_ID, type BookDetails, type Place } from './types';

async function checkPlace({ rowId, vidrieraId }: Place): Promise<void> {
  if (!(await db.rows.get(rowId))) throw new Error('Unknown row');
  if (vidrieraId && (await db.vidrieras.get(vidrieraId))?.rowId !== rowId) {
    throw new Error('That vidriera is not on that row');
  }
}

/** `relocated` means there was no room, so the book went somewhere else. */
export function createBook(
  details: BookDetails,
  place: Place = { rowId: DEFAULT_ROW_ID, vidrieraId: '' },
): Promise<{ id: string; relocated: boolean }> {
  return transaction(async () => {
    await checkPlace(place);
    const id = newId();
    await db.books.add({ ...details, ...place, id, x: 0 });
    const relocated = !(await moveItem('book', id, place));
    if (relocated) await rehome('book', id, place.rowId);
    return { id, relocated };
  });
}

/**
 * Replaces the details of a book. It keeps its place, unless it became too thick for it:
 * then it returns true and the book is on a row with room.
 */
export function updateBook(id: string, details: BookDetails): Promise<boolean> {
  return transaction(async () => {
    const book = await db.books.get(id);
    if (!book) return false;
    const { rowId, vidrieraId, x } = book;
    await db.books.put({ ...details, id, rowId, vidrieraId, x });
    if (details.spineWidth === book.spineWidth) return false;
    const oldCenter = x + book.spineWidth / 2;
    if (await moveItem('book', id, { rowId, vidrieraId }, x, oldCenter)) return false;
    await rehome('book', id, rowId);
    return true;
  });
}

export async function deleteBook(id: string): Promise<void> {
  await db.books.delete(id);
}

/**
 * Moves a book to the first free spot of a row or vidriera. Returns true if there was
 * no room there and it went somewhere else.
 */
export function moveBook(id: string, place: Place): Promise<boolean> {
  return transaction(async () => {
    const book = await db.books.get(id);
    if (!book || (book.rowId === place.rowId && book.vidrieraId === place.vidrieraId)) {
      return false;
    }
    await checkPlace(place);
    if (await moveItem('book', id, place)) return false;
    await rehome('book', id, place.rowId);
    return true;
  });
}
