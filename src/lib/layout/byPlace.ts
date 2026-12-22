// The things of a library sorted by where they stand. Without it, every row would have to
// look through every book each time something moves, which is slow in a big library.
import type { Book, LibraryData, Vidriera } from '../data/types';

interface ByPlace {
  /** Loose books, by the id of their row. */
  loose: Map<string, Book[]>;
  /** Books in display cases, by the id of the case. */
  inside: Map<string, Book[]>;
  /** Display cases, by the id of their row. */
  vidrieras: Map<string, Vidriera[]>;
}

const NONE: never[] = [];
const sorted = new WeakMap<LibraryData, ByPlace>();

function add<T>(map: Map<string, T[]>, id: string, item: T): void {
  const list = map.get(id);
  if (list) list.push(item);
  else map.set(id, [item]);
}

/** Worked out once for each library: a change on screen always comes as a new library. */
function byPlace(data: LibraryData): ByPlace {
  let places = sorted.get(data);
  if (!places) {
    places = { loose: new Map(), inside: new Map(), vidrieras: new Map() };
    for (const book of data.books) {
      if (book.vidrieraId) add(places.inside, book.vidrieraId, book);
      else add(places.loose, book.rowId, book);
    }
    for (const vidriera of data.vidrieras) add(places.vidrieras, vidriera.rowId, vidriera);
    sorted.set(data, places);
  }
  return places;
}

export const looseBooks = (data: LibraryData, rowId: string): Book[] => byPlace(data).loose.get(rowId) ?? NONE;
export const booksInside = (data: LibraryData, vidrieraId: string): Book[] => byPlace(data).inside.get(vidrieraId) ?? NONE;
export const vidrierasOn = (data: LibraryData, rowId: string): Vidriera[] => byPlace(data).vidrieras.get(rowId) ?? NONE;

/**
 * What a place shows during a drag: things where they would end up (`now`), except the
 * dragged one, which stays where it was (`before`). It also keeps its turn in the list:
 * if its element were moved in the page, it would lose the keyboard focus.
 */
export function withHeld<T extends { id: string }>(now: T[], before: T[], held: string | undefined): T[] {
  if (held === undefined) return now;
  const others = now.filter((item) => item.id !== held);
  const at = before.findIndex((item) => item.id === held);
  return at < 0 ? others : [...others.slice(0, at), before[at], ...others.slice(at)];
}
