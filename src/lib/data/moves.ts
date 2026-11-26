// Saving where books and vidrieras stand.
import { planCaseWidth, planMove, type Changes } from '../layout/move';
import { db, newId, transaction } from './db';
import { nextPosition } from './order';
import { readTables } from './tables';
import type { ItemKind, Place } from './types';

export async function save(changes: Changes): Promise<void> {
  for (const [id, values] of changes.vidrieras) await db.vidrieras.update(id, values);
  for (const [id, values] of changes.books) await db.books.update(id, values);
}

/** Puts something exactly where asked (see `planMove`). False if there is no room. */
export function moveItem(
  kind: ItemKind,
  id: string,
  target: Place,
  x?: number,
  center?: number,
): Promise<boolean> {
  return transaction(async () => {
    const changes = planMove(await readTables(), kind, id, target, x, center);
    if (changes) await save(changes);
    return changes !== null;
  });
}

/**
 * Finds room for something that does not fit where it should: on that row, else on
 * another row of the same bookcase (the next ones first), else on a new row.
 * Returns the row it ended on.
 */
export function rehome(kind: ItemKind, id: string, preferredRowId: string): Promise<string> {
  return transaction(async () => {
    const data = await readTables();
    const preferred = data.rows.find((row) => row.id === preferredRowId);
    if (!preferred) throw new Error('Unknown row');
    const rows = data.rows.filter((row) => row.bookcaseId === preferred.bookcaseId);
    const start = rows.findIndex((row) => row.id === preferredRowId);
    for (const row of [...rows.slice(start), ...rows.slice(0, start)]) {
      if (await moveItem(kind, id, { rowId: row.id, vidrieraId: '' })) return row.id;
    }
    const rowId = newId();
    await db.rows.add({
      id: rowId,
      bookcaseId: preferred.bookcaseId,
      name: '',
      position: nextPosition(rows),
    });
    if (!(await moveItem(kind, id, { rowId, vidrieraId: '' }))) throw new Error('Cannot place it');
    return rowId;
  });
}

/** False if the books inside or the neighbours on the row leave no room for that width. */
export function setVidrieraWidth(id: string, width: number): Promise<boolean> {
  return transaction(async () => {
    const changes = planCaseWidth(await readTables(), id, width);
    if (changes) await save(changes);
    return changes !== null;
  });
}
