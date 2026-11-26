import { db } from './db';
import type { RowEntry } from './types';

export function byPosition<T extends { position: number }>(a: T, b: T): number {
  return a.position - b.position;
}

export function nextPosition(items: { position: number }[]): number {
  return items.reduce((next, item) => Math.max(next, item.position + 1), 0);
}

/** Vidrieras and loose books of a row, from left to right. */
export async function rowEntries(rowId: string): Promise<(RowEntry & { position: number })[]> {
  const vidrieras = await db.vidrieras.where({ rowId }).toArray();
  const books = await db.books.where({ rowId }).toArray();
  return [
    ...vidrieras.map(({ id, position }) => ({ kind: 'vidriera' as const, id, position })),
    ...books
      .filter((book) => book.vidrieraId === '')
      .map(({ id, position }) => ({ kind: 'book' as const, id, position })),
  ].sort(byPosition);
}
