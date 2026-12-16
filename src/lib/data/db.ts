import Dexie, { type EntityTable, type Table } from 'dexie';
import type { CustomFont } from '../fonts/fonts';
import { upgradeLibrary } from '../layout/migrate';
import type { PixelArt } from '../paint/art';
import {
  DEFAULT_BOOKCASE_ID,
  DEFAULT_ROW_ID,
  type Book,
  type Bookcase,
  type MenuLook,
  type Row,
  type Vidriera,
  type WantedBook,
} from './types';

/** Things about the whole library: the painted wall, its name and the look of the menus. */
export type Setting =
  | { id: 'wall'; art: PixelArt }
  | { id: 'name'; name: string }
  | { id: 'menu'; look: MenuLook };

/** The database lives in the browser, on this device only (IndexedDB). */
export const db = new Dexie('libreria-recuerdos') as Dexie & {
  bookcases: EntityTable<Bookcase, 'id'>;
  rows: EntityTable<Row, 'id'>;
  vidrieras: EntityTable<Vidriera, 'id'>;
  books: EntityTable<Book, 'id'>;
  settings: Table<Setting, Setting['id']>;
  fonts: EntityTable<CustomFont, 'id'>;
  wanted: EntityTable<WantedBook, 'id'>;
};

// Only the fields we search by are listed here; every other field is stored too.
db.version(1).stores({
  bookcases: 'id',
  rows: 'id, bookcaseId',
  vidrieras: 'id, rowId',
  books: 'id, rowId, vidrieraId',
});

// Version 2: things have a spot on the row (x) instead of just an order.
db.version(2).upgrade(async (tx) => {
  const names = ['bookcases', 'rows', 'vidrieras', 'books'] as const;
  const [bookcases, rows, vidrieras, books] = await Promise.all(
    names.map((name) => tx.table(name).toArray()),
  );
  const data = upgradeLibrary({ bookcases, rows, vidrieras, books }, newId);
  for (const name of names) {
    await tx.table(name).clear();
    await tx.table(name).bulkAdd(data[name]);
  }
});

db.version(3).stores({ settings: 'id' });
db.version(4).stores({ fonts: 'id' });
// Version 5: the list of books you want to read.
db.version(5).stores({ wanted: 'id' });

/** Runs several changes as one: either all are saved or none. */
export function transaction<T>(work: () => Promise<T>): Promise<T> {
  return db.transaction('rw', db.tables, work);
}

/** A random id. (`crypto.randomUUID` is missing on plain http addresses, so we avoid it.) */
export function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function ensureDefaults(): Promise<void> {
  return transaction(async () => {
    if (!(await db.bookcases.get(DEFAULT_BOOKCASE_ID))) {
      await db.bookcases.add({ id: DEFAULT_BOOKCASE_ID, name: '', position: 0 });
    }
    if (!(await db.rows.get(DEFAULT_ROW_ID))) {
      await db.rows.add({
        id: DEFAULT_ROW_ID,
        bookcaseId: DEFAULT_BOOKCASE_ID,
        name: '',
        position: 0,
      });
    }
  });
}
