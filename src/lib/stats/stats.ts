// The numbers of the reading statistics. Plain functions: nothing here touches the screen.
import { readDay } from '../dates';
import { FORMATS, type Book, type Format, type LibraryData, type ProgressNote } from '../data/types';

/** A book with a usable "Date read". */
export interface ReadBook {
  book: Book;
  year: number;
  /** 1 to 12 */
  month: number;
}

/** One bar of a chart: how many books there are for a year, a month or a rating. */
export interface Count {
  value: number;
  count: number;
}

/** The books of one bookcase, or all of them. */
export function booksOf(data: LibraryData, bookcaseId?: string): Book[] {
  if (!bookcaseId) return data.books;
  const rows = new Set(
    data.rows.filter((row) => row.bookcaseId === bookcaseId).map((row) => row.id),
  );
  return data.books.filter((book) => rows.has(book.rowId));
}

/** The formats that the books have, in the order of the format list. */
export function formatsOf(books: Book[]): Format[] {
  const found = new Set(books.map((book) => book.format ?? 'book'));
  return FORMATS.filter((format) => found.has(format));
}

/** The books of one format, or all of them. */
export function withFormat(books: Book[], format?: Format): Book[] {
  return format ? books.filter((book) => (book.format ?? 'book') === format) : books;
}


/** The books with a date, in the order they were read: oldest first. */
export function timeline(books: Book[]): ReadBook[] {
  return books
    .flatMap((book) => {
      const day = readDay(book.dateRead);
      return day ? [{ book, ...day }] : [];
    })
    .sort(
      (a, b) =>
        a.book.dateRead!.localeCompare(b.book.dateRead!) ||
        a.book.title.localeCompare(b.book.title),
    );
}

/** Every year from the first to the last one, those without books included. */
export function perYear(read: ReadBook[]): Count[] {
  if (!read.length) return [];
  const years = read.map((item) => item.year);
  const first = Math.min(...years);
  return Array.from({ length: Math.max(...years) - first + 1 }, (_, i) => ({
    value: first + i,
    count: years.filter((year) => year === first + i).length,
  }));
}

/** The twelve months of one year. */
export function perMonth(read: ReadBook[], year: number): Count[] {
  return Array.from({ length: 12 }, (_, i) => ({
    value: i + 1,
    count: read.filter((item) => item.year === year && item.month === i + 1).length,
  }));
}

export interface Ratings {
  /** From five stars down to one. */
  stars: Count[];
  unrated: number;
  /** Left out when no book has a rating. */
  average?: number;
}

export function ratings(books: Book[]): Ratings {
  const given = books.flatMap((book) => (book.rating ? [book.rating] : []));
  return {
    stars: [5, 4, 3, 2, 1].map((value) => ({
      value,
      count: given.filter((rating) => rating === value).length,
    })),
    unrated: books.length - given.length,
    ...(given.length && { average: given.reduce((sum, rating) => sum + rating, 0) / given.length }),
  };
}

/** The best books with four or five stars; among equals, the latest read first. */
export function topRated(books: Book[], limit = 5): Book[] {
  return books
    .filter((book) => (book.rating ?? 0) >= 4)
    .sort(
      (a, b) =>
        b.rating! - a.rating! ||
        (b.dateRead ?? '').localeCompare(a.dateRead ?? '') ||
        a.title.localeCompare(b.title),
    )
    .slice(0, limit);
}

/** Something on the timeline ribbon: a finished book, or notes of how far you were. */
export interface TimelineEntry {
  /**
   * Different for every entry: "read:<book>", or "progress:<book>:<number of the note>"
   * with the newest note of the group.
   */
  key: string;
  book: Book;
  /** For a group of notes, the day of the newest one. */
  date: string;
  year: number;
  month: number;
  /** Only for progress: the first and last page or chapter of the notes in the group. */
  from?: number;
  to?: number;
}

/**
 * Finished books and progress notes with a real date, oldest first. On the same day the
 * notes come before the book is finished. Notes of one book in a row, in the same year,
 * join into one entry, so they take little room on the ribbon.
 */
export function entries(books: Book[]): TimelineEntry[] {
  const found = books.flatMap((book): (TimelineEntry & { order: number })[] => {
    const notes = (book.progress ?? []).flatMap((note, index) => {
      const day = readDay(note.date);
      return day
        ? [{ key: `progress:${book.id}:${index}`, book, date: note.date, ...day, from: note.at, to: note.at, order: 0 }]
        : [];
    });
    const day = readDay(book.dateRead);
    const read = day ? [{ key: `read:${book.id}`, book, date: book.dateRead!, ...day, order: 1 }] : [];
    return [...notes, ...read];
  });
  // `sort` keeps the order of equal items, so the notes of a book stay in their order.
  found.sort((a, b) => a.date.localeCompare(b.date) || a.order - b.order);

  const joined: TimelineEntry[] = [];
  for (const { order: _, ...entry } of found) {
    const last = joined.at(-1);
    const same = last?.to !== undefined && entry.to !== undefined &&
      last.book.id === entry.book.id && last.year === entry.year;
    if (same) Object.assign(last, { key: entry.key, date: entry.date, month: entry.month, to: entry.to });
    else joined.push(entry);
  }
  return joined;
}

/** A book you started and have not finished, with its newest note. */
export interface Reading {
  book: Book;
  latest: ProgressNote;
  /** 0 to 100. Left out when the book has no total. */
  percent?: number;
}

/** The books with progress notes and no "Date read", the latest note first. */
export function currentlyReading(books: Book[]): Reading[] {
  return books
    .flatMap((book) => {
      const latest = book.progress?.at(-1);
      if (!latest || book.dateRead) return [];
      const percent = book.total ? Math.min(100, Math.round((latest.at / book.total) * 100)) : undefined;
      return [{ book, latest, ...(percent !== undefined && { percent }) }];
    })
    .sort((a, b) => b.latest.date.localeCompare(a.latest.date) || a.book.title.localeCompare(b.book.title));
}

export interface AuthorCount {
  name: string;
  count: number;
  /** Left out when none of their books has a rating. */
  average?: number;
}

/** The authors with most books, leaving out the books you are still reading. */
export function topAuthors(books: Book[], limit = 5): AuthorCount[] {
  const reading = new Set(currentlyReading(books).map((item) => item.book));
  const groups = new Map<string, { name: string; books: Book[] }>();
  for (const book of books) {
    const name = book.author?.trim().normalize();
    if (!name || reading.has(book)) continue;
    const key = name.toLocaleLowerCase();
    const group = groups.get(key);
    if (group) group.books.push(book);
    else groups.set(key, { name, books: [book] });
  }
  return [...groups.values()]
    .map(({ name, books: theirs }) => {
      const { average } = ratings(theirs);
      return { name, count: theirs.length, ...(average !== undefined && { average }) };
    })
    .sort((a, b) => b.count - a.count || (b.average ?? 0) - (a.average ?? 0) || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** How many books there are of each format that appears. */
export function perFormat(books: Book[]): { format: Format; count: number }[] {
  return formatsOf(books).map((format) => ({ format, count: withFormat(books, format).length }));
}

/** What happened with one book on one day. */
export interface DayBook {
  book: Book;
  /** False when there is only a progress note. */
  finished: boolean;
}

/** The books finished or noted on each day (YYYY-MM-DD). Each book appears once a day. */
export function activity(books: Book[]): Map<string, DayBook[]> {
  const days = new Map<string, DayBook[]>();
  const add = (date: string | undefined, book: Book, finished: boolean) => {
    if (!date || !readDay(date)) return;
    const found = days.get(date) ?? [];
    const same = found.find((item) => item.book.id === book.id);
    if (same) same.finished ||= finished;
    else found.push({ book, finished });
    days.set(date, found);
  };
  for (const book of books) {
    for (const note of book.progress ?? []) add(note.date, book, false);
    add(book.dateRead, book, true);
  }
  return days;
}

/** The most days in a row, among real days written as YYYY-MM-DD. */
export function longestStreak(days: Iterable<string>): number {
  let longest = 0;
  let run = 0;
  let before: number | undefined;
  for (const text of [...new Set(days)].sort()) {
    const { year, month, day } = readDay(text)!;
    // Counted in UTC, where every day has 24 hours.
    const number = Date.UTC(year, month - 1, day) / 86_400_000;
    run = before === number - 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
    before = number;
  }
  return longest;
}
