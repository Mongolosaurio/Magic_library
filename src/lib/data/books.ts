import { db, newId, transaction } from './db';
import { nextPosition, rowEntries } from './order';
import { DEFAULT_ROW_ID, type BookDetails } from './types';

export interface Place {
  rowId: string;
  /** Empty string for "loose on the row". */
  vidrieraId: string;
}

async function endOf({ rowId, vidrieraId }: Place): Promise<number> {
  return nextPosition(
    vidrieraId ? await db.books.where({ vidrieraId }).toArray() : await rowEntries(rowId),
  );
}

async function checkPlace({ rowId, vidrieraId }: Place): Promise<void> {
  if (!(await db.rows.get(rowId))) throw new Error('Unknown row');
  if (vidrieraId && (await db.vidrieras.get(vidrieraId))?.rowId !== rowId) {
    throw new Error('That vidriera is not on that row');
  }
}

export function createBook(
  details: BookDetails,
  place: Place = { rowId: DEFAULT_ROW_ID, vidrieraId: '' },
): Promise<string> {
  return transaction(async () => {
    await checkPlace(place);
    const id = newId();
    await db.books.add({ ...details, ...place, id, position: await endOf(place) });
    return id;
  });
}

/** Replaces the details of a book and keeps its place. */
export function updateBook(id: string, details: BookDetails): Promise<void> {
  return transaction(async () => {
    const book = await db.books.get(id);
    if (!book) return;
    const { rowId, vidrieraId, position } = book;
    await db.books.put({ ...details, id, rowId, vidrieraId, position });
  });
}

export async function deleteBook(id: string): Promise<void> {
  await db.books.delete(id);
}

/** Moves a book to the end of a row or vidriera. */
export function moveBook(id: string, place: Place): Promise<void> {
  return transaction(async () => {
    const book = await db.books.get(id);
    if (!book || (book.rowId === place.rowId && book.vidrieraId === place.vidrieraId)) return;
    await checkPlace(place);
    await db.books.update(id, { ...place, position: await endOf(place) });
  });
}

/** Saves the books of a vidriera, from left to right. */
export function arrangeVidriera(vidrieraId: string, bookIds: string[]): Promise<void> {
  return transaction(async () => {
    const vidriera = await db.vidrieras.get(vidrieraId);
    if (!vidriera) return;
    for (const [position, id] of bookIds.entries()) {
      await db.books.update(id, { rowId: vidriera.rowId, vidrieraId, position });
    }
  });
}
