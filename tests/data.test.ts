import Dexie from 'dexie';
import { beforeEach, describe, expect, it } from 'vitest';
import { exportLibrary, importLibrary, InvalidBackupError, parseBackup } from '../src/lib/data/backup';
import { MAX_COVER_BYTES } from '../src/lib/search/common';
import { setLibraryName, setLook, setMenuLook, setWallArt } from '../src/lib/data/appearance';
import { addFont, deleteFont } from '../src/lib/data/fonts';
import {
  addProgress, createBook, deleteBook, finishOn, moveBook, removeProgress, updateBook,
} from '../src/lib/data/books';
import * as containers from '../src/lib/data/containers';
import { db, ensureDefaults } from '../src/lib/data/db';
import { readLibrary } from '../src/lib/data/library';
import { moveItem, setVidrieraWidth } from '../src/lib/data/moves';
import {
  DEFAULT_BOOKCASE_ID,
  DEFAULT_ROW_ID,
  EFFECTS,
  type BookDetails,
  type LibraryData,
} from '../src/lib/data/types';
import { applyChanges, insideSpans, planMove, rowSpans, rowWithRoom } from '../src/lib/layout/move';
import { GAP, type Span } from '../src/lib/layout/placement';
import { CASE_FRAME, insideWidth, ROW_WIDTH } from '../src/lib/layout/sizes';

const details = (title: string, spineWidth = 30): BookDetails => ({
  title,
  author: 'Author',
  spineColor: '#aa3344',
  accentColor: '#ffcc55',
  spineHeight: 110,
  spineWidth,
  spinePattern: 'bands',
});

const add = async (title: string, rowId = DEFAULT_ROW_ID, vidrieraId = '', width = 30) =>
  (await createBook(details(title, width), { rowId, vidrieraId })).id;
const onRow = (rowId: string) => ({ rowId, vidrieraId: '' });
const getBook = async (id: string) => (await db.books.get(id))!;
const getCase = async (id: string) => (await db.vidrieras.get(id))!;

/** Nothing overlaps or sticks out, anywhere. */
function expectTidy(data: LibraryData) {
  const check = (spans: Span[], capacity: number) => {
    let end = -GAP;
    for (const span of spans.sort((a, b) => a.x - b.x)) {
      expect(span.x).toBeGreaterThanOrEqual(end + GAP);
      end = span.x + span.width;
      expect(end).toBeLessThanOrEqual(capacity);
    }
  };
  for (const row of data.rows) check(rowSpans(data, row.id), ROW_WIDTH);
  for (const item of data.vidrieras) check(insideSpans(data, item.id), insideWidth(item.width));
  for (const book of data.books) {
    if (book.vidrieraId) {
      expect(data.vidrieras.find((v) => v.id === book.vidrieraId)?.rowId).toBe(book.rowId);
    }
    expect(data.rows.some((row) => row.id === book.rowId)).toBe(true);
  }
}

async function fantasy() {
  const bookcase = await containers.createBookcase('Fantasy', 'Tolkien');
  const row = (await db.rows.where({ bookcaseId: bookcase }).first())!.id;
  const first = await add('first', row);
  const vidriera = (await containers.createVidriera(row, 'Rings')).id;
  const a = await add('a', row, vidriera);
  const b = await add('b', row, vidriera);
  const last = await add('last', row);
  return { bookcase, row, vidriera, first, a, b, last };
}

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureDefaults();
});

describe('books', () => {
  it('adds books one after another', async () => {
    const one = await add('one');
    const two = await add('two');
    expect((await getBook(one)).x).toBe(0);
    expect((await getBook(two)).x).toBe(30 + GAP);
  });

  it('keeps a book where you drop it, with gaps', async () => {
    const one = await add('one');
    await moveItem('book', one, onRow(DEFAULT_ROW_ID), 333);
    expect((await getBook(one)).x).toBe(333);
  });

  it('edits a book without moving it, and removes optional fields', async () => {
    const { row, vidriera, a } = await fantasy();
    await updateBook(a, { ...details('new title'), rating: 4 });
    await updateBook(a, details('newest title'));
    const book = await getBook(a);
    expect(book).toMatchObject({ title: 'newest title', rowId: row, vidrieraId: vidriera, x: 0 });
    expect(book.rating).toBeUndefined();
  });

  it('pushes neighbours when a book gets thicker', async () => {
    const one = await add('one');
    const two = await add('two');
    expect(await updateBook(one, details('one', 48))).toBe(false);
    expect((await getBook(one)).x).toBe(0);
    expect((await getBook(two)).x).toBe(48 + GAP);
  });

  it('deletes a book', async () => {
    const one = await add('one');
    await deleteBook(one);
    expect(await db.books.count()).toBe(0);
  });

  it('goes to a new row when its row is full', async () => {
    for (let i = 0; i < 20; i++) await add(`b${i}`);
    const extra = await createBook(details('extra'));
    expect(extra.relocated).toBe(true);
    expect((await getBook(extra.id)).rowId).not.toBe(DEFAULT_ROW_ID);
    expectTidy(await readLibrary());
  });

  it('finds the first row with room for a new book', async () => {
    for (let i = 0; i < 20; i++) await add(`b${i}`);
    const second = await containers.createRow(DEFAULT_BOOKCASE_ID, 'second');
    const data = await readLibrary();
    expect(rowWithRoom(data, data.rows)).toBe(second);
    expect(rowWithRoom(data, data.rows.slice(0, 1))).toBeUndefined();
  });

  it('moves a thicker book away if its full row cannot hold it', async () => {
    const ids = [];
    for (let i = 0; i < 20; i++) ids.push(await add(`b${i}`));
    expect(await updateBook(ids[3], details('thick', 48))).toBe(true);
    expectTidy(await readLibrary());
  });
});

describe('dropping', () => {
  it('saves exactly what the preview showed', async () => {
    // A crowded row of books of different widths, with small gaps.
    const ids: string[] = [];
    for (let i = 0; i < 14; i++) ids.push(await add(`b${i}`, DEFAULT_ROW_ID, '', 24 + ((i * 7) % 25)));
    const start = await db.books.toArray();
    const moving = ids[3];
    for (let wanted = -40; wanted <= ROW_WIDTH + 40; wanted += 3) {
      await db.books.bulkPut(start);
      const data = await readLibrary();
      const changes = planMove(data, 'book', moving, onRow(DEFAULT_ROW_ID), wanted);
      const saved = await moveItem('book', moving, onRow(DEFAULT_ROW_ID), wanted);
      expect(saved).toBe(changes !== null);
      if (!changes) continue;
      const byId = (a: (string | number)[], b: (string | number)[]) => String(a[0]).localeCompare(String(b[0]));
      const shown = applyChanges(data, changes).books.map((book) => [book.id, book.x]).sort(byId);
      const result = (await readLibrary()).books.map((book) => [book.id, book.x]).sort(byId);
      expect(result, `dropped at ${wanted}`).toEqual(shown);
    }
  });
});

describe('backup checks', () => {
  it('refuse impossible values and huge covers, and tell the day the backup was made', async () => {
    const one = await createBook({ ...details('one'), dateRead: '2026-01-02', rating: 4, year: 1999 });
    const file = await exportLibrary();
    expect((await parseBackup(file)).exportedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const replaced = [
      ['"dateRead":"2026-01-02"', '"dateRead":"2026-02-30"'],
      ['"rating":4', '"rating":2.5'],
      ['"year":1999', '"year":0.5'],
      ['"title":"one"', `"title":"${'x'.repeat(1001)}"`],
    ];
    for (const [from, to] of replaced) {
      expect(file).toContain(from);
      await expect(importLibrary(file.replace(from, to)), to.slice(0, 30)).rejects.toThrow(InvalidBackupError);
    }
    const big = `data:image/png;base64,${'A'.repeat(Math.ceil((MAX_COVER_BYTES + 10) / 3) * 4)}`;
    const withCover = file.replace('"title":"one"', `"title":"one","cover":"${big}"`);
    await expect(importLibrary(withCover)).rejects.toThrow(InvalidBackupError);
    const small = withCover.replace(big, 'data:image/png;base64,AAAA');
    await importLibrary(small);
    expect((await getBook(one.id)).cover?.size).toBe(3);
  });
});

describe('book looks', () => {
  it('keep the new spine choices in backups, and refuse unknown ones', async () => {
    const extras = {
      kind: 'grimoire', spinePattern: 'scales', spineText: 'LOTR I', titleDirection: 'up', titleCapitals: true,
      titleSpaced: true, titleFinish: 'gold', metal: 'iron', fittings: 'both', volume: 3, ribbon: 'on',
      ribbonColor: '#123456',
    } as const;
    const one = await createBook({ ...details('one'), ...extras });
    const file = await exportLibrary();
    await deleteBook(one.id);
    await importLibrary(file);
    expect(await getBook(one.id)).toMatchObject(extras);
    for (const [from, to] of [['"up"', '"sideways"'], ['"volume":3', '"volume":0'], ['"iron"', '"tin"'], ['"scales"', '"plaid"']]) {
      expect(file).toContain(from);
      await expect(importLibrary(file.replace(from, to))).rejects.toThrow(InvalidBackupError);
    }
  });
});

describe('magic effects', () => {
  it('are all kept in backups', async () => {
    for (const effect of EFFECTS) {
      const { id } = await createBook({ ...details(effect), effect, effectColor: '#15131a' });
      await importLibrary(await exportLibrary());
      expect(await getBook(id)).toMatchObject({ effect, effectColor: '#15131a' });
    }
  });
});

it('the material of a cover is kept in backups, and unknown ones are refused', async () => {
  const { id } = await createBook({ ...details('oak'), binding: 'wood' });
  const file = await exportLibrary();
  await importLibrary(file);
  expect(await getBook(id)).toMatchObject({ binding: 'wood' });
  await expect(importLibrary(file.replace('"wood"', '"cheese"'))).rejects.toThrow(InvalidBackupError);
});

describe('shapes and patterns of each form', () => {
  it('are saved, edited and kept in backups', async () => {
    const own = { kind: 'paper', kindShape: 'sealed', kindPattern: 'waves' } as const;
    const { id } = await createBook({ ...details('scroll'), ...own });
    await importLibrary(await exportLibrary());
    expect(await getBook(id)).toMatchObject(own);
    await updateBook(id, { ...details('scroll'), kind: 'paper', kindShape: 'tapered' });
    const book = await getBook(id);
    expect(book.kindShape).toBe('tapered');
    expect(book).not.toHaveProperty('kindPattern');
  });

  it('are refused in backups when they belong to another form', async () => {
    await createBook({ ...details('scroll'), kind: 'paper', kindShape: 'sealed', kindPattern: 'waves' });
    const file = await exportLibrary();
    for (const [from, to] of [['"sealed"', '"crowned"'], ['"waves"', '"eye"'], ['"kind":"paper",', ''], ['"waves"', '"plaid"']]) {
      expect(file).toContain(from);
      await expect(importLibrary(file.replace(from, to)), to).rejects.toThrow(InvalidBackupError);
    }
  });

  it('are optional: books from before import exactly the same', async () => {
    const { id } = await createBook({ ...details('old'), kind: 'grimoire', spinePattern: 'vines' });
    const before = await getBook(id);
    await importLibrary(await exportLibrary());
    expect(await getBook(id)).toEqual(before);
  });
});

describe('reading progress', () => {
  it('keeps the notes in date order, and edits do not lose them', async () => {
    const one = await add('one');
    await addProgress(one, { date: '2026-03-10', at: 120 });
    await addProgress(one, { date: '2026-03-01', at: 40 });
    await addProgress(one, { date: '2026-03-10', at: 150 });
    await updateBook(one, { ...details('one'), format: 'manhwa', unit: 'chapter', total: 200 });
    const book = await getBook(one);
    expect(book.progress).toEqual([
      { date: '2026-03-01', at: 40 },
      { date: '2026-03-10', at: 120 },
      { date: '2026-03-10', at: 150 },
    ]);
    expect(book).toMatchObject({ format: 'manhwa', unit: 'chapter', total: 200 });
  });

  it('removes notes and marks the book as finished', async () => {
    const one = await add('one');
    await addProgress(one, { date: '2026-03-01', at: 40 });
    await addProgress(one, { date: '2026-03-05', at: 90 });
    const first = { date: '2026-03-01', at: 40 };
    await removeProgress(one, 0, first);
    // A second click on the same button finds another note there, and does nothing.
    await removeProgress(one, 0, first);
    expect((await getBook(one)).progress).toEqual([{ date: '2026-03-05', at: 90 }]);
    await removeProgress(one, 0, { date: '2026-03-05', at: 90 });
    expect(await getBook(one)).not.toHaveProperty('progress');
    await finishOn(one, '2026-03-05');
    expect((await getBook(one)).dateRead).toBe('2026-03-05');
  });

  it('travels in backups, which reject bad values', async () => {
    const one = await createBook({ ...details('one'), format: 'webNovel', unit: 'chapter', total: 900 });
    await addProgress(one.id, { date: '2026-01-02', at: 33 });
    const file = await exportLibrary();
    await deleteBook(one.id);
    await importLibrary(file);
    expect(await getBook(one.id)).toMatchObject({
      format: 'webNovel', unit: 'chapter', total: 900, progress: [{ date: '2026-01-02', at: 33 }],
    });
    for (const [from, to] of [['"webNovel"', '"comic"'], ['"chapter"', '"verse"'], ['"at":33', '"at":-1'], ['"2026-01-02"', '"soon"'], ['"total":900', '"total":0.5']]) {
      expect(file).toContain(from);
      await expect(importLibrary(file.replace(from, to))).rejects.toThrow(InvalidBackupError);
    }
  });
});

describe('vidrieras', () => {
  it('takes books in and out', async () => {
    const { row, vidriera, first, a } = await fantasy();
    await moveBook(first, { rowId: row, vidrieraId: vidriera });
    expect((await getBook(first)).vidrieraId).toBe(vidriera);
    await moveBook(a, onRow(DEFAULT_ROW_ID));
    expect(await getBook(a)).toMatchObject({ rowId: DEFAULT_ROW_ID, vidrieraId: '', x: 0 });
    expectTidy(await readLibrary());
  });

  it('grows when it receives more books than it holds', async () => {
    const { row, vidriera, last } = await fantasy();
    const before = (await getCase(vidriera)).width;
    for (let i = 0; i < 4; i++) await add(`more${i}`, row, vidriera);
    expect((await getCase(vidriera)).width).toBeGreaterThan(before);
    expect((await getBook(last)).rowId).toBe(row);
    expectTidy(await readLibrary());
  });

  it('changes width, never smaller than its books', async () => {
    const { vidriera, b } = await fantasy();
    await moveItem('book', b, { rowId: (await getBook(b)).rowId, vidrieraId: vidriera }, 90);
    expect(await setVidrieraWidth(vidriera, 90)).toBe(true);
    expect((await getBook(b)).x + 30).toBeLessThanOrEqual(insideWidth(90));
    expect(await setVidrieraWidth(vidriera, 80)).toBe(true);
    expect(await setVidrieraWidth(vidriera, 700)).toBe(false);
    expectTidy(await readLibrary());
  });

  it('carries its books to another row', async () => {
    const { vidriera, a } = await fantasy();
    await containers.moveVidriera(vidriera, DEFAULT_ROW_ID);
    expect((await getCase(vidriera)).rowId).toBe(DEFAULT_ROW_ID);
    expect((await getBook(a)).rowId).toBe(DEFAULT_ROW_ID);
  });

  it('refuses a vidriera that is on another row', async () => {
    const { vidriera, first } = await fantasy();
    await expect(moveBook(first, { rowId: DEFAULT_ROW_ID, vidrieraId: vidriera })).rejects.toThrow();
  });
});

describe('deleting never deletes books', () => {
  it('vidriera: books stay where they were', async () => {
    const { vidriera, a } = await fantasy();
    const expected = (await getCase(vidriera)).x + CASE_FRAME;
    await containers.deleteVidriera(vidriera);
    expect(await getBook(a)).toMatchObject({ vidrieraId: '', x: expected });
    expectTidy(await readLibrary());
  });

  it('bookcase: contents move to the default row', async () => {
    const { bookcase } = await fantasy();
    expect(await containers.deleteBookcase(bookcase)).toBe(false);
    const data = await readLibrary();
    expect(data.books).toHaveLength(4);
    expect(data.books.every((book) => book.rowId === DEFAULT_ROW_ID)).toBe(true);
    expect(data.rows).toHaveLength(1);
    expect(data.bookcases).toHaveLength(1);
    expectTidy(data);
  });

  it('adds rows when the default row cannot hold everything', async () => {
    for (let i = 0; i < 18; i++) await add(`old${i}`);
    const { row } = await fantasy();
    expect(await containers.deleteRow(row)).toBe(true);
    const data = await readLibrary();
    expect(data.books).toHaveLength(22);
    // The default row and one new row below it.
    expect(data.rows).toHaveLength(2);
    expect(data.rows.some((r) => r.id === row)).toBe(false);
    expectTidy(data);
  });

  it('protects the default bookcase and row', async () => {
    await expect(containers.deleteRow(DEFAULT_ROW_ID)).rejects.toThrow();
    await expect(containers.deleteBookcase(DEFAULT_BOOKCASE_ID)).rejects.toThrow();
  });

  it('reorders bookcases and rows', async () => {
    const { bookcase, row } = await fantasy();
    const second = await containers.createRow(bookcase, 'Sanderson');
    await containers.reorderRows([second, row]);
    await containers.reorderBookcases([bookcase, DEFAULT_BOOKCASE_ID]);
    const data = await readLibrary();
    expect(data.bookcases.map((c) => c.id)).toEqual([bookcase, DEFAULT_BOOKCASE_ID]);
    expect(data.rows.filter((r) => r.bookcaseId === bookcase).map((r) => r.id)).toEqual([second, row]);
  });
});

/** A library as version 1 saved it: 30 loose books and a vidriera with 25. */
function oldLibrary() {
  const book = (id: string, position: number, vidrieraId = '') => ({
    ...details(id),
    id,
    rowId: DEFAULT_ROW_ID,
    vidrieraId,
    position,
  });
  return {
    bookcases: [{ id: DEFAULT_BOOKCASE_ID, name: '', position: 0 }],
    rows: [{ id: DEFAULT_ROW_ID, bookcaseId: DEFAULT_BOOKCASE_ID, name: '', position: 0 }],
    vidrieras: [{ id: 'case', rowId: DEFAULT_ROW_ID, name: 'Big', position: 1 }],
    books: [
      ...Array.from({ length: 30 }, (_, i) => book(`loose${i}`, i === 0 ? 0 : i + 1)),
      ...Array.from({ length: 25 }, (_, i) => book(`inside${i}`, i, 'case')),
    ],
  };
}

function expectUpgraded(data: LibraryData) {
  expect(data.books).toHaveLength(55);
  expect(data.rows.length).toBeGreaterThan(1);
  expectTidy(data);
  expect(data.books.find((b) => b.id === 'loose0')).toMatchObject({ x: 0, rowId: DEFAULT_ROW_ID });
  // Reading order (row by row, left to right) is kept.
  const order = data.rows.flatMap((row) =>
    rowSpans(data, row.id).sort((a, b) => a.x - b.x).map((span) => span.id),
  );
  expect(order.slice(0, 3)).toEqual(['loose0', 'case', 'inside19']);
  expect(order.at(-1)).toBe('loose29');
  expect(data.books.every((book) => !('position' in book))).toBe(true);
}

describe('coming from version 1', () => {
  it('upgrades the saved database without losing books', async () => {
    await db.delete();
    const old = new Dexie(db.name);
    old.version(1).stores({
      bookcases: 'id',
      rows: 'id, bookcaseId',
      vidrieras: 'id, rowId',
      books: 'id, rowId, vidrieraId',
    });
    for (const [name, items] of Object.entries(oldLibrary())) await old.table(name).bulkAdd(items);
    old.close();

    await db.open();
    expectUpgraded(await readLibrary());
  });

  it('imports a version 1 backup', async () => {
    await importLibrary(
      JSON.stringify({ app: 'libreria-recuerdos', version: 1, ...oldLibrary() }),
    );
    expectUpgraded(await readLibrary());
  });
});

describe('names', () => {
  it('can be styled and set back to normal', async () => {
    await containers.renameContainer('row', DEFAULT_ROW_ID, 'A', { nameFont: 'vt323', nameColor: '#000000' });
    await containers.renameContainer('row', DEFAULT_ROW_ID, 'B', { nameFont: '', nameColor: '' });
    const row = (await readLibrary()).rows[0];
    expect(row.name).toBe('B');
    expect(row).not.toHaveProperty('nameFont');
    expect(row).not.toHaveProperty('nameColor');
  });
});

describe('looks', () => {
  it('can be removed again', async () => {
    const art = { width: 1, height: 1, palette: ['#112233'], pixels: [1] };
    await setLook(DEFAULT_BOOKCASE_ID, { woodArt: art, material: 'oak' });
    await setLook(DEFAULT_BOOKCASE_ID, { woodArt: undefined });
    await setWallArt(art);
    await setWallArt(undefined);
    const data = await readLibrary();
    expect(data.bookcases[0]).not.toHaveProperty('woodArt');
    expect(data.bookcases[0].material).toBe('oak');
    expect(data).not.toHaveProperty('wall');
  });

  it('keep the style of each bookcase, in backups too', async () => {
    const other = await containers.createBookcase('Other');
    await setLook(other, { style: 'divine' });
    const file = await exportLibrary();
    await setLook(other, { style: undefined });
    expect((await readLibrary()).bookcases[1]).not.toHaveProperty('style');
    await importLibrary(file);
    const styles = (await readLibrary()).bookcases.map((bookcase) => bookcase.style);
    expect(styles).toEqual([undefined, 'divine']);
    const wrong = file.replace('"divine"', '"disco"');
    await expect(importLibrary(wrong)).rejects.toThrow(InvalidBackupError);
  });
});

describe('library name and menu look', () => {
  it('are saved, and removed again when emptied', async () => {
    await setLibraryName('  My tower  ');
    await setMenuLook({ background: '#112233', font: 'cinzel' });
    await setMenuLook({ accent: '#445566', font: '' });
    expect(await readLibrary()).toMatchObject({ name: 'My tower' });
    expect((await readLibrary()).menu).toEqual({ background: '#112233', accent: '#445566' });
    await setLibraryName('   ');
    await setMenuLook({ background: '', accent: '' });
    const data = await readLibrary();
    expect(data).not.toHaveProperty('name');
    expect(data).not.toHaveProperty('menu');
  });

  it('travel in backups, and older backups without them still import', async () => {
    const old = await exportLibrary();
    await setLibraryName('My tower');
    await setMenuLook({ border: '#778899' });
    const file = await exportLibrary();
    await importLibrary(old);
    expect(await readLibrary()).not.toHaveProperty('name');
    await importLibrary(file);
    expect(await readLibrary()).toMatchObject({ name: 'My tower', menu: { border: '#778899' } });
  });

  it('are checked when they come from a file', async () => {
    const file = JSON.parse(await exportLibrary());
    for (const wrong of [
      { name: 5 }, { name: 'x'.repeat(81) },
      { menu: { background: 'url(https://example.com)' } }, { menu: { font: 'x; color: red' } },
    ]) {
      await expect(importLibrary(JSON.stringify({ ...file, ...wrong }))).rejects.toThrow(InvalidBackupError);
    }
  });
});

describe('display case styles', () => {
  it('stores only the choices that are not the normal ones', async () => {
    const { id } = await containers.createVidriera(DEFAULT_ROW_ID, 'Case');
    await containers.setCaseStyle(id, { frame: 'jade', top: 'arch', glass: 'blue' });
    await containers.setCaseStyle(id, { frame: undefined, top: 'cornice' });
    const [vidriera] = (await readLibrary()).vidrieras;
    expect(vidriera).not.toHaveProperty('frame');
    expect(vidriera).not.toHaveProperty('top');
    expect(vidriera.glass).toBe('blue');
  });

  it('travel in backups, which reject unknown ones', async () => {
    const { id } = await containers.createVidriera(DEFAULT_ROW_ID, 'Case');
    await containers.setCaseStyle(id, { frame: 'gold', top: 'pointed', glass: 'amber' });
    const file = await exportLibrary();
    await db.vidrieras.clear();
    await importLibrary(file);
    expect((await readLibrary()).vidrieras[0]).toMatchObject({
      frame: 'gold', top: 'pointed', glass: 'amber',
    });
    for (const key of ['frame', 'top', 'glass']) {
      const broken = JSON.parse(file);
      broken.vidrieras[0][key] = 'plastic';
      await expect(importLibrary(JSON.stringify(broken))).rejects.toThrow();
    }
  });
});

describe('backup', () => {
  it('restores everything, covers included', async () => {
    const { first } = await fantasy();
    const cover = new Blob([new Uint8Array([1, 2, 3, 255])], { type: 'image/png' });
    const spineArt = { width: 2, height: 1, palette: ['#112233'], pixels: [1, 0] };
    await updateBook(first, {
      ...details('first'), titleFont: 'cinzel', titleSize: 15, titleColor: '#abcdef', kind: 'worn', shape: 'ornate', emblem: 'dragon', effect: 'glow', effectColor: '#00ff88', cover, spineArt, coverArt: spineArt, hideSpineTitle: true, notes: 'ñandú', rating: 5, year: 1954,
    });
    await setLook(DEFAULT_BOOKCASE_ID, { woodArt: spineArt, material: 'stone', plate: 'gold', frame: 'iron' });
    await setWallArt(spineArt);
    const fontBytes = new Uint8Array([0, 1, 0, 0, 5, 6, 7]);
    const fontId = await addFont('Mine', new Blob([fontBytes]));
    await containers.renameContainer('bookcase', DEFAULT_BOOKCASE_ID, 'Named', {
      nameFont: `custom:${fontId}`,
      nameColor: '#123456',
    });
    const before = await readLibrary();
    const file = await exportLibrary();

    await db.books.clear();
    await setWallArt(undefined);
    await deleteFont(fontId);
    await importLibrary(file);

    const after = await readLibrary();
    expect(await exportLibrary().then((t) => JSON.parse(t).books)).toEqual(JSON.parse(file).books);
    expect(after.vidrieras).toEqual(before.vidrieras);
    expect(after.bookcases).toEqual(before.bookcases);
    expect(after.wall).toEqual(spineArt);
    expect(after.fonts?.map(({ id, name }) => [id, name])).toEqual([[fontId, 'Mine']]);
    expect(new Uint8Array(await after.fonts![0].data.arrayBuffer())).toEqual(fontBytes);
    const restored = after.books.find((book) => book.id === first)!;
    expect(new Uint8Array(await restored.cover!.arrayBuffer())).toEqual(
      new Uint8Array([1, 2, 3, 255]),
    );
  });

  it.each([
    ['not JSON', () => 'hello'],
    ['another file', () => '{"app":"other"}'],
    ['a newer version', (file: any) => JSON.stringify({ ...file, version: 99 })],
    ['a book without row', (file: any) => {
      file.books[0].rowId = 'nowhere';
      return JSON.stringify(file);
    }],
    ['a bad color', (file: any) => {
      file.books[0].spineColor = 'url(https://example.com)';
      return JSON.stringify(file);
    }],
    ['overlapping books', (file: any) => {
      for (const book of file.books) book.x = 0;
      return JSON.stringify(file);
    }],
    ['a drawing with a color that does not exist', (file: any) => {
      file.books[0].spineArt = { width: 1, height: 1, palette: [], pixels: [1] };
      return JSON.stringify(file);
    }],
    ['a drawing of the wrong size', (file: any) => {
      file.books[0].spineArt = { width: 2, height: 2, palette: [], pixels: [0] };
      return JSON.stringify(file);
    }],
    ['an unknown kind of book', (file: any) => {
      file.books[0].kind = 'teapot';
      return JSON.stringify(file);
    }],
    ['a font that is not a font', (file: any) => {
      file.fonts = [{ id: 'ab', name: 'x', data: 'data:font/ttf;base64,aGVsbG8=' }];
      return JSON.stringify(file);
    }],
    ['a font id with strange characters', (file: any) => {
      file.books[0].titleFont = "custom:a'; color: red";
      return JSON.stringify(file);
    }],
    ['a missing default row', (file: any) => JSON.stringify({ ...file, rows: [] })],
  ])('rejects %s and changes nothing', async (_name, damage) => {
    await fantasy();
    const before = await readLibrary();
    const file = JSON.parse(await exportLibrary());
    await expect(importLibrary(damage(file))).rejects.toThrow(InvalidBackupError);
    expect(await readLibrary()).toEqual(before);
  });
});
