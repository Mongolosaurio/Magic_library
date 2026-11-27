// Bookcases, rows and vidrieras.
import { CASE_FRAME, CASE_WIDTH } from '../layout/sizes';
import { db, newId, transaction } from './db';
import { moveItem, rehome } from './moves';
import { byPosition, nextPosition } from './order';
import { DEFAULT_BOOKCASE_ID, DEFAULT_ROW_ID, type CaseStyle, type NameStyle } from './types';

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

export function createVidriera(
  rowId: string,
  name: string,
): Promise<{ id: string; relocated: boolean }> {
  return transaction(async () => {
    if (!(await db.rows.get(rowId))) throw new Error('Unknown row');
    const id = newId();
    await db.vidrieras.add({ id, rowId, name, x: 0, width: CASE_WIDTH.initial });
    const relocated = !(await moveItem('vidriera', id, { rowId, vidrieraId: '' }));
    if (relocated) await rehome('vidriera', id, rowId);
    return { id, relocated };
  });
}

type Named = { id: string; name: string } & NameStyle;

/** Changes the name and how it is written. Leave a style out for the normal one. */
export function renameContainer(
  kind: ContainerKind,
  id: string,
  name: string,
  { nameFont, nameColor }: NameStyle = {},
): Promise<void> {
  const table = db.table<Named, string>(
    { bookcase: 'bookcases', row: 'rows', vidriera: 'vidrieras' }[kind],
  );
  return transaction(async () => {
    const item = await table.get(id);
    if (!item) return;
    const { nameFont: _font, nameColor: _color, ...rest } = item;
    await table.put({
      ...rest,
      name,
      ...(nameFont && { nameFont }),
      ...(nameColor && { nameColor }),
    });
  });
}

/** Changes how one display case looks. Normal choices are not stored. */
export function setCaseStyle(id: string, style: CaseStyle): Promise<void> {
  return transaction(async () => {
    const item = await db.vidrieras.get(id);
    if (!item) return;
    const next = { ...item, ...style };
    if (!next.frame) delete next.frame;
    if (!next.top || next.top === 'cornice') delete next.top;
    if (!next.glass || next.glass === 'clear') delete next.glass;
    await db.vidrieras.put(next);
  });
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
 * Moves a vidriera (and its books) to another row. Returns true if there was no room
 * there and it went somewhere else.
 */
export function moveVidriera(id: string, rowId: string): Promise<boolean> {
  return transaction(async () => {
    const vidriera = await db.vidrieras.get(id);
    if (!vidriera || vidriera.rowId === rowId) return false;
    if (await moveItem('vidriera', id, { rowId, vidrieraId: '' })) return false;
    await rehome('vidriera', id, rowId);
    return true;
  });
}

/** The books stay on the row, loose, where they were. */
export function deleteVidriera(id: string): Promise<void> {
  return transaction(async () => {
    const vidriera = await db.vidrieras.get(id);
    if (!vidriera) return;
    await db.books.where({ vidrieraId: id }).modify((book) => {
      book.vidrieraId = '';
      book.x += vidriera.x + CASE_FRAME;
    });
    await db.vidrieras.delete(id);
  });
}

/**
 * Everything on the row moves to the default row, or to rows below it if it is full.
 * Returns true if something could not go on the default row itself.
 */
export function deleteRow(id: string): Promise<boolean> {
  if (id === DEFAULT_ROW_ID) return Promise.reject(new Error('The default row cannot be deleted'));
  return transaction(async () => {
    const standing = [
      ...(await db.vidrieras.where({ rowId: id }).toArray()).map((item) => ({
        ...item,
        kind: 'vidriera' as const,
      })),
      ...(await db.books.where({ rowId: id }).toArray())
        .filter((book) => !book.vidrieraId)
        .map((book) => ({ ...book, kind: 'book' as const })),
    ].sort((a, b) => a.x - b.x);
    // Deleted first, so it is not offered as a place with room.
    await db.rows.delete(id);
    let elsewhere = false;
    for (const item of standing) {
      if ((await rehome(item.kind, item.id, DEFAULT_ROW_ID)) !== DEFAULT_ROW_ID) elsewhere = true;
    }
    return elsewhere;
  });
}

export function deleteBookcase(id: string): Promise<boolean> {
  if (id === DEFAULT_BOOKCASE_ID) {
    return Promise.reject(new Error('The default bookcase cannot be deleted'));
  }
  return transaction(async () => {
    const rows = (await db.rows.where({ bookcaseId: id }).toArray()).sort(byPosition);
    let elsewhere = false;
    for (const row of rows) elsewhere = (await deleteRow(row.id)) || elsewhere;
    await db.bookcases.delete(id);
    return elsewhere;
  });
}
