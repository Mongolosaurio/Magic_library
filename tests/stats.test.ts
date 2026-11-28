import { describe, expect, it } from 'vitest';
import type { Book, LibraryData } from '../src/lib/data/types';
import {
  booksOf, entries, formatsOf, perMonth, perYear, ratings, timeline, topRated, withFormat,
} from '../src/lib/stats/stats';

const book = (title: string, more: Partial<Book> = {}) => ({ id: title, title, ...more }) as Book;

const books = [
  book('March', { dateRead: '2024-03-10', rating: 5, rowId: 'a' }),
  book('Also March', { dateRead: '2024-03-02', rating: 4, rowId: 'a' }),
  book('Later', { dateRead: '2026-01-31', rating: 5, rowId: 'b' }),
  book('No date', { rating: 2, rowId: 'b' }),
  book('Impossible', { dateRead: '2025-02-30', rowId: 'b' }),
  book('Words', { dateRead: 'last summer', rowId: 'b' }),
];

describe('reading statistics', () => {
  it('take the books of one bookcase, or all of them', () => {
    const data = {
      books,
      rows: [{ id: 'a', bookcaseId: 'one' }, { id: 'b', bookcaseId: 'two' }],
    } as LibraryData;
    expect(booksOf(data)).toHaveLength(6);
    expect(booksOf(data, '')).toHaveLength(6);
    expect(booksOf(data, 'one').map((item) => item.title)).toEqual(['March', 'Also March']);
    expect(booksOf(data, 'none')).toEqual([]);
  });

  it('order the books by the day read, leaving out those without a real one', () => {
    expect(timeline(books).map((item) => item.book.title)).toEqual(['Also March', 'March', 'Later']);
  });

  it('count every year in between, and the months of one', () => {
    expect(perYear(timeline(books))).toEqual([
      { value: 2024, count: 2 },
      { value: 2025, count: 0 },
      { value: 2026, count: 1 },
    ]);
    const months = perMonth(timeline(books), 2024);
    expect(months).toHaveLength(12);
    expect(months.filter((month) => month.count)).toEqual([{ value: 3, count: 2 }]);
  });

  it('count the stars, from five to one', () => {
    const result = ratings(books);
    expect(result.stars.map((star) => star.count)).toEqual([2, 1, 0, 1, 0]);
    expect(result.unrated).toBe(2);
    expect(result.average).toBe(4);
  });

  it('pick the best rated, latest first', () => {
    expect(topRated(books).map((item) => item.title)).toEqual(['Later', 'March', 'Also March']);
    expect(topRated(books, 1)).toHaveLength(1);
  });

  it('cope with an empty library', () => {
    expect(timeline([])).toEqual([]);
    expect(perYear([])).toEqual([]);
    expect(ratings([])).not.toHaveProperty('average');
    expect(topRated([])).toEqual([]);
  });
});

describe('formats and progress', () => {
  const comics = [
    book('Novel'),
    book('Solo', { format: 'manhwa', dateRead: '2026-02-01', progress: [
      { date: '2026-01-05', at: 10 }, { date: '2026-02-01', at: 200 }, { date: 'someday', at: 5 },
    ] }),
    book('Tower', { format: 'webNovel', progress: [{ date: '2026-01-05', at: 3 }] }),
  ];

  it('find the formats, in the order of the list, and filter by one', () => {
    expect(formatsOf(comics)).toEqual(['book', 'manhwa', 'webNovel']);
    expect(withFormat(comics, 'book').map((item) => item.title)).toEqual(['Novel']);
    expect(withFormat(comics)).toHaveLength(3);
  });

  it('put progress notes and finished books on the ribbon, notes first on the same day', () => {
    expect(entries(comics).map((entry) => entry.key)).toEqual([
      'progress:Solo:0', 'progress:Tower:0', 'progress:Solo:1', 'read:Solo',
    ]);
    expect(entries(comics)[2]).toMatchObject({ from: 200, to: 200, year: 2026, month: 2 });
    expect(entries([])).toEqual([]);
  });

  it('join notes of one book in a row, but not across other entries or years', () => {
    const notes = (...days: string[]) => days.map((date, i) => ({ date, at: (i + 1) * 10 }));
    const long = book('Long', { progress: notes('2025-12-20', '2026-01-02', '2026-01-05', '2026-02-01', '2026-03-01') });
    const other = book('Other', { dateRead: '2026-01-20' });
    const ribbon = entries([long, other]);
    expect(ribbon.map((entry) => [entry.key, entry.from, entry.to])).toEqual([
      ['progress:Long:0', 10, 10],
      ['progress:Long:2', 20, 30],
      ['read:Other', undefined, undefined],
      ['progress:Long:4', 40, 50],
    ]);
    expect(ribbon[3]).toMatchObject({ date: '2026-03-01', month: 3 });
  });
});
