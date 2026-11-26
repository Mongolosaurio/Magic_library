// Version 1 of the app kept only the order of things. This gives each one a spot.
import type { Book, Bookcase, LibraryData, Row, Vidriera } from '../data/types';
import { GAP } from './placement';
import { CASE_FRAME, CASE_WIDTH, insideWidth, ROW_WIDTH } from './sizes';

export type OldBook = Omit<Book, 'x'> & { position: number };
export type OldVidriera = Omit<Vidriera, 'x' | 'width'> & { position: number };

export interface OldLibraryData {
  bookcases: Bookcase[];
  rows: Row[];
  vidrieras: OldVidriera[];
  books: OldBook[];
}

const byPosition = (a: { position: number }, b: { position: number }) => a.position - b.position;

type Entry =
  | { vidriera: OldVidriera; inside: Book[]; width: number }
  | { book: OldBook; width: number };

/** Keeps the order. What does not fit on a row continues on new rows below it. */
export function upgradeLibrary(old: OldLibraryData, newId: () => string): LibraryData {
  const result: LibraryData = { bookcases: old.bookcases, rows: [], vidrieras: [], books: [] };

  for (const bookcase of old.bookcases) {
    let rowPosition = 0;
    for (const row of old.rows.filter((r) => r.bookcaseId === bookcase.id).sort(byPosition)) {
      const standing = [
        ...old.vidrieras.filter((item) => item.rowId === row.id),
        ...old.books.filter((book) => book.rowId === row.id && !book.vidrieraId),
      ].sort(byPosition);

      const entries = standing.flatMap((item): Entry[] => {
        if ('title' in item) return [{ book: item, width: item.spineWidth }];
        const inside: Book[] = [];
        const outside: Entry[] = [];
        let end = 0;
        const contents = old.books.filter((book) => book.vidrieraId === item.id).sort(byPosition);
        for (const original of contents) {
          const { position, ...book } = original;
          if (outside.length === 0 && end + book.spineWidth <= insideWidth(CASE_WIDTH.max)) {
            inside.push({ ...book, rowId: row.id, x: end });
            end += book.spineWidth + GAP;
          } else {
            // The rest stand loose, right after the vidriera.
            outside.push({ book: { ...original, vidrieraId: '' }, width: book.spineWidth });
          }
        }
        const width = Math.min(
          CASE_WIDTH.max,
          Math.max(CASE_WIDTH.initial, end - GAP + CASE_FRAME * 2),
        );
        return [{ vidriera: item, inside, width }, ...outside];
      });

      let current: Row = { ...row, position: rowPosition++ };
      result.rows.push(current);
      let end = 0;
      for (const entry of entries) {
        if (end + entry.width > ROW_WIDTH) {
          current = { id: newId(), bookcaseId: bookcase.id, name: '', position: rowPosition++ };
          result.rows.push(current);
          end = 0;
        }
        if ('book' in entry) {
          const { position, ...book } = entry.book;
          result.books.push({ ...book, rowId: current.id, x: end });
        } else {
          const { position, ...vidriera } = entry.vidriera;
          result.vidrieras.push({ ...vidriera, rowId: current.id, x: end, width: entry.width });
          result.books.push(...entry.inside.map((book) => ({ ...book, rowId: current.id })));
        }
        end += entry.width + GAP;
      }
    }
  }
  return result;
}
