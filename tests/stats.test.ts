import { describe, expect, it } from 'vitest';
import type { Book, LibraryData } from '../src/lib/data/types';
import {
  activity, booksOf, currentlyReading, entries, formatsOf, longestStreak, perFormat, perMonth,
  perYear, ratings, timeline, topAuthors, topRated, withFormat,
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

describe('the new statistics', () => {
  const note = (date: string, at: number) => ({ date, at });

  it('list the books in progress, the latest note first', () => {
    const list = currentlyReading([
      book('Old', { total: 200, progress: [note('2026-01-01', 50)] }),
      book('New', { progress: [note('2026-01-01', 5), note('2026-03-01', 9)] }),
      book('Done', { dateRead: '2026-02-01', progress: [note('2026-02-01', 100)] }),
      book('Untouched'),
      book('Over', { total: 10, progress: [note('2025-01-01', 15)] }),
    ]);
    expect(list.map((item) => [item.book.title, item.latest.at, item.percent])).toEqual([
      ['New', 9, undefined], ['Old', 50, 25], ['Over', 15, 100],
    ]);
  });

  it('count the books of each author, however the name is typed', () => {
    const list = topAuthors([
      book('A', { author: 'Le Guin', rating: 5 }),
      book('B', { author: '  le guin ', rating: 4 }),
      book('C', { author: 'Borges' }),
      book('D', { author: '   ' }),
      book('E', { author: 'Borges', progress: [note('2026-01-01', 1)] }),
    ]);
    expect(list).toEqual([
      { name: 'Le Guin', count: 2, average: 4.5 },
      { name: 'Borges', count: 1 },
    ]);
  });

  it('count the books of each format', () => {
    expect(perFormat([book('A'), book('B', { format: 'manga' }), book('C')])).toEqual([
      { format: 'book', count: 2 }, { format: 'manga', count: 1 },
    ]);
  });

  it('gather the books of each day, once per book, leaving out unreal dates', () => {
    const solo = book('Solo', {
      dateRead: '2026-02-01',
      progress: [note('2026-01-05', 10), note('2026-02-01', 150), note('2026-02-01', 200), note('someday', 5)],
    });
    const other = book('Other', { progress: [note('2026-01-05', 3)], dateRead: '2025-02-30' });
    expect(activity([solo, other])).toEqual(new Map([
      ['2026-01-05', [{ book: solo, finished: false }, { book: other, finished: false }]],
      ['2026-02-01', [{ book: solo, finished: true }]],
    ]));
  });

  it('find the most days in a row, also across months and years', () => {
    expect(longestStreak([])).toBe(0);
    expect(longestStreak(['2026-01-05'])).toBe(1);
    expect(longestStreak(['2026-01-01', '2025-12-31', '2025-12-30', '2026-03-05'])).toBe(3);
    expect(longestStreak(['2024-02-28', '2024-03-01', '2024-02-29', '2024-02-29'])).toBe(3);
  });

  it('cope with an empty library', () => {
    expect(currentlyReading([])).toEqual([]);
    expect(topAuthors([])).toEqual([]);
    expect(perFormat([])).toEqual([]);
    expect(activity([]).size).toBe(0);
  });
});
