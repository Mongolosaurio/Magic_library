import { beforeEach, describe, expect, it } from 'vitest';
import { exportLibrary, importLibrary, InvalidBackupError } from '../src/lib/data/backup';
import { arrangeVidriera, createBook, deleteBook, moveBook, updateBook } from '../src/lib/data/books';
import * as containers from '../src/lib/data/containers';
import { db, ensureDefaults } from '../src/lib/data/db';
import { readLibrary } from '../src/lib/data/library';
import { rowEntries } from '../src/lib/data/order';
import { DEFAULT_BOOKCASE_ID, DEFAULT_ROW_ID, type BookDetails } from '../src/lib/data/types';

const details = (title: string): BookDetails => ({
  title,
  author: 'Author',
  spineColor: '#aa3344',
  accentColor: '#ffcc55',
  spineHeight: 110,
  spineWidth: 30,
  spinePattern: 'bands',
});

const onRow = async (rowId: string) => (await rowEntries(rowId)).map((entry) => entry.id);
const inside = async (vidrieraId: string) =>
  (await readLibrary()).books.filter((b) => b.vidrieraId === vidrieraId).map((b) => b.id);

async function fantasy() {
  const bookcase = await containers.createBookcase('Fantasy', 'Tolkien');
  const row = (await db.rows.where({ bookcaseId: bookcase }).first())!.id;
  const first = await createBook(details('first'), { rowId: row, vidrieraId: '' });
  const vidriera = await containers.createVidriera(row, 'Rings');
  const a = await createBook(details('a'), { rowId: row, vidrieraId: vidriera });
  const b = await createBook(details('b'), { rowId: row, vidrieraId: vidriera });
  const last = await createBook(details('last'), { rowId: row, vidrieraId: '' });
  return { bookcase, row, vidriera, first, a, b, last };
}

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureDefaults();
});

describe('books', () => {
  it('adds books to the end of the default row', async () => {
    const one = await createBook(details('one'));
    const two = await createBook(details('two'));
    expect(await onRow(DEFAULT_ROW_ID)).toEqual([one, two]);
  });

  it('edits a book without moving it, and removes optional fields', async () => {
    const { row, vidriera, a } = await fantasy();
    await updateBook(a, { ...details('new title'), rating: 4 });
    await updateBook(a, details('newest title'));
    const book = (await db.books.get(a))!;
    expect(book).toMatchObject({ title: 'newest title', rowId: row, vidrieraId: vidriera });
    expect(book.rating).toBeUndefined();
  });

  it('deletes a book', async () => {
    const one = await createBook(details('one'));
    await deleteBook(one);
    expect(await db.books.count()).toBe(0);
  });

  it('moves a book between a row and a vidriera', async () => {
    const { row, vidriera, first, a, b, last } = await fantasy();
    await moveBook(first, { rowId: row, vidrieraId: vidriera });
    expect(await inside(vidriera)).toEqual([a, b, first]);
    await moveBook(a, { rowId: DEFAULT_ROW_ID, vidrieraId: '' });
    expect(await onRow(DEFAULT_ROW_ID)).toEqual([a]);
    expect(await onRow(row)).toEqual([vidriera, last]);
  });

  it('refuses a vidriera that is on another row', async () => {
    const { vidriera, first } = await fantasy();
    await expect(
      moveBook(first, { rowId: DEFAULT_ROW_ID, vidrieraId: vidriera }),
    ).rejects.toThrow();
  });
});

describe('ordering', () => {
  it('saves a new order on a row', async () => {
    const { row, vidriera, first, last } = await fantasy();
    await containers.arrangeRow(row, [
      { kind: 'book', id: last },
      { kind: 'vidriera', id: vidriera },
      { kind: 'book', id: first },
    ]);
    expect(await onRow(row)).toEqual([last, vidriera, first]);
  });

  it('saves a new order inside a vidriera, including a newcomer', async () => {
    const { vidriera, first, a, b } = await fantasy();
    await arrangeVidriera(vidriera, [b, first, a]);
    expect(await inside(vidriera)).toEqual([b, first, a]);
  });

  it('carries books along when a vidriera changes row', async () => {
    const { vidriera, a } = await fantasy();
    await containers.moveVidriera(vidriera, DEFAULT_ROW_ID);
    expect(await onRow(DEFAULT_ROW_ID)).toEqual([vidriera]);
    expect((await db.books.get(a))!.rowId).toBe(DEFAULT_ROW_ID);
  });

  it('reorders bookcases and rows', async () => {
    const { bookcase, row } = await fantasy();
    const second = await containers.createRow(bookcase, 'Sanderson');
    await containers.reorderRows([second, row]);
    await containers.reorderBookcases([bookcase, DEFAULT_BOOKCASE_ID]);
    const data = await readLibrary();
    expect(data.bookcases.map((c) => c.id)).toEqual([bookcase, DEFAULT_BOOKCASE_ID]);
    expect(data.rows.filter((r) => r.bookcaseId === bookcase).map((r) => r.id)).toEqual([
      second,
      row,
    ]);
  });
});

describe('deleting never deletes books', () => {
  it('vidriera: books stay in the same place', async () => {
    const { row, vidriera, first, a, b, last } = await fantasy();
    await containers.deleteVidriera(vidriera);
    expect(await onRow(row)).toEqual([first, a, b, last]);
  });

  it('row: contents move to the default row', async () => {
    const existing = await createBook(details('existing'));
    const { row, vidriera, first, a, last } = await fantasy();
    await containers.deleteRow(row);
    expect(await onRow(DEFAULT_ROW_ID)).toEqual([existing, first, vidriera, last]);
    expect((await db.books.get(a))!.rowId).toBe(DEFAULT_ROW_ID);
  });

  it('bookcase: contents move to the default row', async () => {
    const { bookcase } = await fantasy();
    await containers.deleteBookcase(bookcase);
    const data = await readLibrary();
    expect(data.books).toHaveLength(4);
    expect(data.books.every((book) => book.rowId === DEFAULT_ROW_ID)).toBe(true);
    expect(data.rows).toHaveLength(1);
    expect(data.bookcases).toHaveLength(1);
  });

  it('protects the default bookcase and row', async () => {
    await expect(containers.deleteRow(DEFAULT_ROW_ID)).rejects.toThrow();
    await expect(containers.deleteBookcase(DEFAULT_BOOKCASE_ID)).rejects.toThrow();
  });
});

describe('backup', () => {
  it('restores everything, covers included', async () => {
    const { first } = await fantasy();
    const cover = new Blob([new Uint8Array([1, 2, 3, 255])], { type: 'image/png' });
    await updateBook(first, { ...details('first'), cover, notes: 'ñandú', rating: 5, year: 1954 });
    const before = await readLibrary();
    const file = await exportLibrary();

    await db.books.clear();
    await importLibrary(file);

    const after = await readLibrary();
    expect(await exportLibrary().then((t) => JSON.parse(t).books)).toEqual(JSON.parse(file).books);
    expect(after.vidrieras).toEqual(before.vidrieras);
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
    ['a missing default row', (file: any) => JSON.stringify({ ...file, rows: [] })],
  ])('rejects %s and changes nothing', async (_name, damage) => {
    await fantasy();
    const before = await readLibrary();
    const file = JSON.parse(await exportLibrary());
    await expect(importLibrary(damage(file))).rejects.toThrow(InvalidBackupError);
    expect(await readLibrary()).toEqual(before);
  });
});
