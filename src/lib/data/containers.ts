// Bookcases, rows and vidrieras.
import { db, newId, transaction } from './db';
import { byPosition, nextPosition, rowEntries } from './order';
import { DEFAULT_BOOKCASE_ID, DEFAULT_ROW_ID, type RowEntry } from './types';

export type ContainerKind = 'bookcase' | 'row' | 'vidriera';

/** A new bookcase starts with one empty row, so books can be dropped into it. */
export function createBookcase(name: string, firstRowName = ''): Promise<string> {
  return transaction(async () => {
    const id = newId();
    const position = nextPosition(await db.bookcases.toArray());
    await db.bookcases.add({ id, name, position });
    await createRow(id, firstRowName);
    return id;
  });
}

export function createRow(bookcaseId: string, name: string): Promise<string> {
  return transaction(async () => {
    if (!(await db.bookcases.get(bookcaseId))) throw new Error('Unknown bookcase');
    const id = newId();
    const position = nextPosition(await db.rows.where({ bookcaseId }).toArray());
    await db.rows.add({ id, bookcaseId, name, position });
    return id;
  });
}

export function createVidriera(rowId: string, name: string): Promise<string> {
  return transaction(async () => {
    if (!(await db.rows.get(rowId))) throw new Error('Unknown row');
    const id = newId();
    const position = nextPosition(await rowEntries(rowId));
    await db.vidrieras.add({ id, rowId, name, position });
    return id;
  });
}

export async function renameContainer(kind: ContainerKind, id: string, name: string): Promise<void> {
  const table = { bookcase: db.bookcases, row: db.rows, vidriera: db.vidrieras }[kind];
  await table.update(id, { name });
}

export function reorderBookcases(ids: string[]): Promise<void> {
  return transaction(async () => {
    for (const [position, id] of ids.entries()) await db.bookcases.update(id, { position });
  });
}

export function reorderRows(ids: string[]): Promise<void> {
  return transaction(async () => {
    for (const [position, id] of ids.entries()) await db.rows.update(id, { position });
  });
}

/**
 * Saves what stands on a row, from left to right. Entries coming from other rows or
 * vidrieras are moved here.
 */
export function arrangeRow(rowId: string, entries: RowEntry[]): Promise<void> {
  return transaction(async () => {
    if (!(await db.rows.get(rowId))) return;
    for (const [position, { kind, id }] of entries.entries()) {
      if (kind === 'book') {
        await db.books.update(id, { rowId, vidrieraId: '', position });
      } else {
        await db.vidrieras.update(id, { rowId, position });
        // Books inside a vidriera travel with it.
        await db.books.where({ vidrieraId: id }).modify({ rowId });
      }
    }
  });
}

/** Moves a vidriera (and its books) to the end of another row. */
export function moveVidriera(id: string, rowId: string): Promise<void> {
  return transaction(async () => {
    const vidriera = await db.vidrieras.get(id);
    if (!vidriera || vidriera.rowId === rowId) return;
    await arrangeRow(rowId, [...(await rowEntries(rowId)), { kind: 'vidriera', id }]);
  });
}

/** The books stay on the row, loose, in the place where the vidriera was. */
export function deleteVidriera(id: string): Promise<void> {
  return transaction(async () => {
    const vidriera = await db.vidrieras.get(id);
    if (!vidriera) return;
    const inside = (await db.books.where({ vidrieraId: id }).toArray()).sort(byPosition);
    const entries = (await rowEntries(vidriera.rowId)).flatMap((entry): RowEntry[] =>
      entry.id === id ? inside.map((book) => ({ kind: 'book', id: book.id })) : [entry],
    );
    await db.vidrieras.delete(id);
    await arrangeRow(vidriera.rowId, entries);
  });
}

/** Everything on the row moves to the end of the default row. */
export function deleteRow(id: string): Promise<void> {
  if (id === DEFAULT_ROW_ID) return Promise.reject(new Error('The default row cannot be deleted'));
  return transaction(async () => {
    const entries = [...(await rowEntries(DEFAULT_ROW_ID)), ...(await rowEntries(id))];
    await arrangeRow(DEFAULT_ROW_ID, entries);
    await db.rows.delete(id);
  });
}

export function deleteBookcase(id: string): Promise<void> {
  if (id === DEFAULT_BOOKCASE_ID) {
    return Promise.reject(new Error('The default bookcase cannot be deleted'));
  }
  return transaction(async () => {
    const rows = (await db.rows.where({ bookcaseId: id }).toArray()).sort(byPosition);
    for (const row of rows) await deleteRow(row.id);
    await db.bookcases.delete(id);
  });
}
