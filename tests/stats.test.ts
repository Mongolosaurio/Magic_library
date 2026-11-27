import { describe, expect, it } from 'vitest';
import type { Book, LibraryData } from '../src/lib/data/types';
import { booksOf, perMonth, perYear, ratings, timeline, topRated } from '../src/lib/stats/stats';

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
