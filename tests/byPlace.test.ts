import { describe, expect, it } from 'vitest';
import type { Book, LibraryData, Vidriera } from '../src/lib/data/types';
import { booksInside, looseBooks, vidrierasOn, withHeld } from '../src/lib/layout/byPlace';

const book = (id: string, rowId: string, vidrieraId = '') => ({ id, rowId, vidrieraId, x: 0 }) as Book;
const data: LibraryData = {
  bookcases: [],
  rows: [],
  vidrieras: [{ id: 'v', rowId: 'one' } as Vidriera],
  books: [book('a', 'one'), book('b', 'two'), book('c', 'one', 'v'), book('d', 'one')],
};
const ids = (items: { id: string }[]) => items.map((item) => item.id);

describe('things by place', () => {
  it('finds what stands on a row and inside a display case, in order', () => {
    expect(ids(looseBooks(data, 'one'))).toEqual(['a', 'd']);
    expect(ids(looseBooks(data, 'two'))).toEqual(['b']);
    expect(ids(booksInside(data, 'v'))).toEqual(['c']);
    expect(ids(vidrierasOn(data, 'one'))).toEqual(['v']);
    expect(looseBooks(data, 'empty')).toEqual([]);
  });

  it('is worked out again for a changed library', () => {
    const moved = { ...data, books: data.books.map((item) => (item.id === 'a' ? { ...item, rowId: 'two' } : item)) };
    expect(ids(looseBooks(moved, 'one'))).toEqual(['d']);
    expect(ids(looseBooks(moved, 'two'))).toEqual(['a', 'b']);
  });
});

describe('the dragged thing', () => {
  const before = [book('a', 'one'), book('b', 'one'), book('c', 'one')];

  it('keeps its turn in the list, so it does not lose the keyboard focus', () => {
    const now = before.map((item) => ({ ...item, x: 50 }));
    const shown = withHeld(now, before, 'b');
    expect(ids(shown)).toEqual(['a', 'b', 'c']);
    expect(shown[1]).toBe(before[1]);
    expect(shown[0]).toBe(now[0]);
  });

  it('stays where it was, and does not show where it would land', () => {
    expect(ids(withHeld([before[0], before[2]], before, 'b'))).toEqual(['a', 'b', 'c']);
    expect(ids(withHeld(before, [before[0], before[2]], 'b'))).toEqual(['a', 'c']);
    expect(withHeld(before, before, undefined)).toBe(before);
  });
});
