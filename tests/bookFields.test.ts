import { describe, expect, it } from 'vitest';
import { parseBackup } from '../src/lib/data/backup';
import { BOOK_FIELDS, fieldApplies, hasUnknownFields, tidyBook, type LooseDetails } from '../src/lib/data/bookFields';
import { exportLibrary } from '../src/lib/data/backup';
import { createBook } from '../src/lib/data/books';
import { ensureDefaults } from '../src/lib/data/db';

const plain = {
  title: 'One', author: '', spineColor: '#aa3344', accentColor: '#ffcc55', spineHeight: 110, spineWidth: 30,
  spinePattern: 'bands',
} as const;
/** A form where nothing was chosen. */
const untouched: LooseDetails = {
  ...plain, year: null, dateRead: '', rating: 0, notes: '  ', format: 'book', unit: 'page', total: null,
  kind: 'book', shape: 'straight', emblem: '', metal: '', fittings: 'corners', volume: null, ribbon: 'auto',
  ribbonColor: BOOK_FIELDS.ribbonColor.normal, effect: '', effectColor: '#ffcc55', hideSpineTitle: false,
  spineText: '', titleFont: '', titleSize: BOOK_FIELDS.titleSize.normal, titleColor: '', titleDirection: 'auto',
  titleCapitals: false, titleSpaced: false, titleFinish: 'ink',
};

describe('saving the form', () => {
  it('leaves out everything empty or normal', () => {
    expect(tidyBook(untouched)).toEqual(plain);
  });

  it('trims texts and makes numbers whole and within limits', () => {
    const book = tidyBook({ ...untouched, title: ' Two ', notes: ' good ', year: 1999.7, total: 0.5, volume: 12345 });
    expect(book).toEqual({ ...plain, title: 'Two', notes: 'good', year: 1999, volume: 9999 });
    expect(tidyBook({ ...untouched, year: 0 }).year).toBe(0);
  });

  it('keeps metal only on books that take it, always with its place', () => {
    const metal = { ...untouched, metal: 'gold' } as const;
    expect(tidyBook(metal)).toMatchObject({ metal: 'gold', fittings: 'corners' });
    expect(tidyBook({ ...metal, kind: 'grimoire' })).toMatchObject({ metal: 'gold', fittings: 'corners' });
    expect(tidyBook({ ...metal, kind: 'paperback' })).toEqual({ ...plain, kind: 'paperback' });
    expect(fieldApplies('metal', { kind: 'paper' })).toBe(false);
  });

  it('keeps the material only on bound books, and leather is not written down', () => {
    expect(tidyBook({ ...untouched, binding: 'wood' })).toEqual({ ...plain, binding: 'wood' });
    expect(tidyBook({ ...untouched, binding: 'wood', kind: 'worn' })).toEqual({ ...plain, binding: 'wood', kind: 'worn' });
    expect(tidyBook({ ...untouched, binding: 'wood', kind: 'crystal' })).toEqual({ ...plain, kind: 'crystal' });
    expect(tidyBook({ ...untouched, binding: 'leather' })).toEqual(plain);
  });

  it('forgets choices that no longer fit', () => {
    expect(tidyBook({ ...untouched, kind: 'paper', shape: 'ornate', kindShape: 'crowned' })).toEqual({ ...plain, kind: 'paper' });
    expect(tidyBook({ ...untouched, kind: 'paper', kindShape: 'sealed' }).kindShape).toBe('sealed');
    expect(tidyBook({ ...untouched, ribbon: 'off', ribbonColor: '#123456' })).toEqual({ ...plain, ribbon: 'off' });
    expect(tidyBook({ ...untouched, hideSpineTitle: true })).toEqual(plain);
    expect(tidyBook({ ...untouched, effect: 'ink' })).toEqual({ ...plain, effect: 'ink', effectColor: '#ffcc55' });
  });
});

describe('backups from a newer version', () => {
  it('say how many books have details this version does not know', async () => {
    await ensureDefaults();
    await createBook({ ...plain });
    await createBook({ ...plain, title: 'Two' });
    const file = await exportLibrary();
    expect(await parseBackup(file)).not.toHaveProperty('incomplete');
    const newer = await parseBackup(file.replace('"title":"Two"', '"title":"Two","smell":"old paper"'));
    expect(newer.incomplete).toBe(1);
    expect(newer.books.some((book) => 'smell' in book)).toBe(false);
  });

  it('do not mistake the place of a book, or its old position, for something new', () => {
    expect(hasUnknownFields({ ...plain, id: 'a', rowId: 'b', vidrieraId: '', x: 3, position: 1 })).toBe(false);
    expect(hasUnknownFields({ ...plain, toString: 1 })).toBe(true);
  });
});
