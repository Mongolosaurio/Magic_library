import { beforeEach, describe, expect, it } from 'vitest';
import { exportLibrary, importLibrary, InvalidBackupError } from '../src/lib/data/backup';
import { db, ensureDefaults } from '../src/lib/data/db';
import { readLibrary } from '../src/lib/data/library';
import { addWanted, deleteWanted, startReading, tidyWanted, updateWanted } from '../src/lib/data/wanted';
import { DEFAULT_ROW_ID, type BookDetails } from '../src/lib/data/types';

const spine = {
  spineColor: '#aa3344',
  accentColor: '#ffcc55',
  spineHeight: 110,
  spineWidth: 30,
  spinePattern: 'bands',
} satisfies Partial<BookDetails>;

beforeEach(async () => {
  await db.delete();
  await db.open();
  await ensureDefaults();
});

describe('want to read list', () => {
  it('adds, edits and deletes entries, newest first', async () => {
    const first = await addWanted({ title: 'Dune', author: 'Herbert' });
    await new Promise((resolve) => setTimeout(resolve, 5));
    await addWanted({ title: 'Emma', author: 'Austen', year: 1815 });
    expect((await readLibrary()).wanted?.map((entry) => entry.title)).toEqual(['Emma', 'Dune']);

    const added = (await db.wanted.get(first))!.added;
    await updateWanted(first, { title: 'Dune Messiah', author: 'Herbert', notes: 'from Ana' });
    expect(await db.wanted.get(first)).toEqual({
      id: first, added, title: 'Dune Messiah', author: 'Herbert', notes: 'from Ana',
    });

    await deleteWanted(first);
    expect((await readLibrary()).wanted?.map((entry) => entry.title)).toEqual(['Emma']);
  });

  it('leaves out empty and normal values', () => {
    expect(tidyWanted({ title: ' Emma ', author: '', year: null, notes: '', format: 'book', unit: 'page', total: 0 }))
      .toEqual({ title: 'Emma', author: '' });
    expect(tidyWanted({ title: 'Solo', author: 'A', format: 'manga', unit: 'chapter', total: 12.7 }))
      .toEqual({ title: 'Solo', author: 'A', format: 'manga', unit: 'chapter', total: 12 });
  });

  it('is left out of the library when empty', async () => {
    expect((await readLibrary()).wanted).toBeUndefined();
  });

  it('moves a book to the shelf when you start reading it', async () => {
    const id = await addWanted({ title: 'Dune', author: 'Herbert' });
    const { id: bookId } = await startReading(id, { title: 'Dune', author: 'Herbert', ...spine }, {
      rowId: DEFAULT_ROW_ID, vidrieraId: '',
    });
    const data = await readLibrary();
    expect(data.wanted).toBeUndefined();
    expect(data.books.map((book) => [book.id, book.title, book.rowId])).toEqual([[bookId, 'Dune', DEFAULT_ROW_ID]]);
  });

  it('stays on the list if the book cannot be placed', async () => {
    const id = await addWanted({ title: 'Dune', author: 'Herbert' });
    await expect(startReading(id, { title: 'Dune', author: 'Herbert', ...spine }, {
      rowId: 'missing', vidrieraId: '',
    })).rejects.toThrow();
    expect((await readLibrary()).wanted).toHaveLength(1);
    expect((await readLibrary()).books).toHaveLength(0);
  });

  it('travels in backups, covers included', async () => {
    const cover = new Blob([new Uint8Array([1, 2, 3, 255])], { type: 'image/png' });
    const id = await addWanted({ title: 'Emma', author: 'Austen', cover, notes: 'ñandú', format: 'manga', unit: 'chapter', total: 40 });
    const before = (await db.wanted.get(id))!;
    const file = await exportLibrary();
    await db.wanted.clear();
    await importLibrary(file);
    const after = (await db.wanted.get(id))!;
    expect({ ...after, cover: undefined }).toEqual({ ...before, cover: undefined });
    expect(new Uint8Array(await after.cover!.arrayBuffer())).toEqual(new Uint8Array([1, 2, 3, 255]));
  });

  it('is optional in backups, and wrong entries are refused', async () => {
    const file = JSON.parse(await exportLibrary());
    expect(file.wanted).toBeUndefined();
    await importLibrary(JSON.stringify(file));
    expect((await readLibrary()).wanted).toBeUndefined();

    const entry = { id: 'a1', title: 'Emma', author: 'Austen', added: '2026-12-16T10:00:00.000Z' };
    const bad = [
      { ...entry, added: 'yesterday' },
      { ...entry, title: 5 },
      { ...entry, format: 'scroll' },
      { ...entry, id: undefined },
    ];
    for (const wrong of bad) {
      await expect(importLibrary(JSON.stringify({ ...file, wanted: [wrong] }))).rejects.toThrow(InvalidBackupError);
    }
    await expect(importLibrary(JSON.stringify({ ...file, wanted: [entry, entry] }))).rejects.toThrow(InvalidBackupError);
    await importLibrary(JSON.stringify({ ...file, wanted: [entry] }));
    expect((await readLibrary()).wanted).toEqual([entry]);
  });
});
