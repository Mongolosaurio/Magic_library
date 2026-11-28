// What happens to the library when a book or vidriera is put somewhere. The same
// calculation draws the preview while dragging and saves the result.
import {
  SPINE_WIDTH,
  type Book,
  type ItemKind,
  type LibraryData,
  type Place,
  type Vidriera,
} from '../data/types';
import { firstFree, GAP, planDrop, type Positions, type Span } from './placement';
import { CASE_FRAME, CASE_WIDTH, insideWidth, ROW_WIDTH } from './sizes';

export interface Changes {
  books: Map<string, Partial<Pick<Book, 'rowId' | 'vidrieraId' | 'x'>>>;
  vidrieras: Map<string, Partial<Pick<Vidriera, 'rowId' | 'x' | 'width'>>>;
}

const noChanges = (): Changes => ({ books: new Map(), vidrieras: new Map() });

function change<T>(map: Map<string, T>, id: string, values: T): void {
  map.set(id, { ...map.get(id), ...values });
}

/** Vidrieras and loose books standing on a row. */
export function rowSpans(data: LibraryData, rowId: string, except = ''): Span[] {
  return [
    ...data.vidrieras.filter((item) => item.rowId === rowId),
    ...data.books
      .filter((book) => book.rowId === rowId && !book.vidrieraId)
      .map((book) => ({ id: book.id, x: book.x, width: book.spineWidth })),
  ]
    .filter((item) => item.id !== except)
    .map(({ id, x, width }) => ({ id, x, width }));
}

export function insideSpans(data: LibraryData, vidrieraId: string, except = ''): Span[] {
  return data.books
    .filter((book) => book.vidrieraId === vidrieraId && book.id !== except)
    .map((book) => ({ id: book.id, x: book.x, width: book.spineWidth }));
}

/** The first of those rows where a book of any thickness fits. */
export function rowWithRoom(data: LibraryData, rows: { id: string }[]): string | undefined {
  return rows.find((row) => firstFree(rowSpans(data, row.id), SPINE_WIDTH.max, ROW_WIDTH) !== null)
    ?.id;
}

/** Applies new positions to the things standing on a row. */
function onRow(data: LibraryData, changes: Changes, rowId: string, positions: Positions): void {
  for (const [id, x] of positions) {
    if (data.vidrieras.some((item) => item.id === id)) {
      change(changes.vidrieras, id, { x, rowId });
    } else {
      change(changes.books, id, { x, rowId, vidrieraId: '' });
    }
  }
}

function spot(
  others: Span[],
  moving: { id: string; width: number },
  wantedX: number | undefined,
  capacity: number,
  center?: number,
): Positions | null {
  if (wantedX !== undefined) return planDrop(others, moving, wantedX, capacity, center);
  const x = firstFree(others, moving.width, capacity);
  return x === null ? null : new Map([[moving.id, x]]);
}

/**
 * Gives a vidriera a new width, pushing its neighbours if needed. Its books must fit.
 * Returns null if the row has no room.
 */
export function planCaseWidth(data: LibraryData, id: string, width: number): Changes | null {
  const vidriera = data.vidrieras.find((item) => item.id === id);
  if (!vidriera || width < CASE_WIDTH.min || width > CASE_WIDTH.max) return null;
  const books = insideSpans(data, id).sort((a, b) => b.x - a.x);
  const needed = books.reduce((sum, book) => sum + book.width + GAP, -GAP);
  if (books.length && needed > insideWidth(width)) return null;

  const positions = planDrop(
    rowSpans(data, vidriera.rowId, id),
    { id, width },
    vidriera.x,
    ROW_WIDTH,
    vidriera.x + vidriera.width / 2,
  );
  if (!positions) return null;
  const changes = noChanges();
  onRow(data, changes, vidriera.rowId, positions);
  change(changes.vidrieras, id, { width });

  // When it shrinks, books that would stick out move to the left.
  let limit = insideWidth(width);
  for (const book of books) {
    const x = Math.min(book.x, limit - book.width);
    if (x !== book.x) change(changes.books, book.id, { x });
    limit = x - GAP;
  }
  return changes;
}

/**
 * Puts a book or vidriera somewhere.
 *
 * - `wantedX`: where on the row (or inside the vidriera). Leave out for the first free spot.
 * - `center`: see `planDrop`.
 *
 * A vidriera that is too narrow grows if its row has room. Returns null if it cannot be done.
 */
export function planMove(
  data: LibraryData,
  kind: ItemKind,
  id: string,
  target: Place,
  wantedX?: number,
  center?: number,
): Changes | null {
  if (!data.rows.some((row) => row.id === target.rowId)) return null;
  const changes = noChanges();

  if (kind === 'vidriera') {
    const vidriera = data.vidrieras.find((item) => item.id === id);
    if (!vidriera || target.vidrieraId) return null;
    const others = rowSpans(data, target.rowId, id);
    const positions = spot(others, vidriera, wantedX, ROW_WIDTH, center);
    if (!positions) return null;
    onRow(data, changes, target.rowId, positions);
    // Its books travel with it.
    for (const book of data.books.filter((item) => item.vidrieraId === id)) {
      change(changes.books, book.id, { rowId: target.rowId });
    }
    return changes;
  }

  const book = data.books.find((item) => item.id === id);
  if (!book) return null;
  const moving = { id, width: book.spineWidth };

  if (!target.vidrieraId) {
    const others = rowSpans(data, target.rowId, id);
    const positions = spot(others, moving, wantedX, ROW_WIDTH, center);
    if (!positions) return null;
    onRow(data, changes, target.rowId, positions);
    return changes;
  }

  const vidriera = data.vidrieras.find((item) => item.id === target.vidrieraId);
  if (!vidriera || vidriera.rowId !== target.rowId) return null;
  const others = insideSpans(data, vidriera.id, id);
  let width = vidriera.width;
  let positions = spot(others, moving, wantedX, insideWidth(width), center);

  if (!positions) {
    const needed = others.reduce((sum, item) => sum + item.width + GAP, book.spineWidth);
    width = Math.max(vidriera.width, needed + CASE_FRAME * 2);
    // The book being moved may still be standing on the same row: it leaves its spot.
    const without = { ...data, books: data.books.filter((item) => item.id !== id) };
    const grown = planCaseWidth(without, vidriera.id, width);
    if (!grown) return null;
    changes.vidrieras = grown.vidrieras;
    changes.books = grown.books;
    positions = spot(others, moving, wantedX, insideWidth(width), center);
    if (!positions) return null;
  }
  for (const [bookId, x] of positions) {
    change(changes.books, bookId, { x, rowId: target.rowId, vidrieraId: vidriera.id });
  }
  return changes;
}

/** The library as it would look after the changes. */
export function applyChanges(data: LibraryData, changes: Changes): LibraryData {
  // Things that do not move stay the same objects, so the screen does not redraw them.
  const moved = <T extends { id: string }>(item: T, change: object | undefined): T =>
    change ? { ...item, ...change } : item;
  return {
    ...data,
    books: data.books.map((book) => moved(book, changes.books.get(book.id))),
    vidrieras: data.vidrieras.map((item) => moved(item, changes.vidrieras.get(item.id))),
  };
}

/**
 * What is under a point of a row, `x` units from its left end: the vidriera there
 * (for books) or the row itself. `offsetX` is how far inside the dragged thing it was held.
 */
export function targetAt(
  data: LibraryData,
  kind: ItemKind,
  rowId: string,
  x: number,
  offsetX: number,
): { place: Place; x: number } {
  const vidriera =
    kind === 'book'
      ? data.vidrieras.find((item) => item.rowId === rowId && x >= item.x && x <= item.x + item.width)
      : undefined;
  return vidriera
    ? { place: { rowId, vidrieraId: vidriera.id }, x: x - vidriera.x - CASE_FRAME - offsetX }
    : { place: { rowId, vidrieraId: '' }, x: x - offsetX };
}

/** The row's name, or its number counting from the top of its own bookcase. */
export function rowLabel(data: LibraryData, rowId: string): string {
  const row = data.rows.find((item) => item.id === rowId);
  if (row?.name) return row.name;
  const sameCase = data.rows
    .filter((item) => item.bookcaseId === row?.bookcaseId)
    .sort((a, b) => a.position - b.position);
  return String(sameCase.findIndex((item) => item.id === rowId) + 1);
}
