// Everything the app needs to know about each detail of a book, in one place: its normal
// value, how to check it in a backup, and when it is saved. The form, the backups and the
// drawings all ask here. A new detail in `BookDetails` needs an entry in `BOOK_FIELDS`:
// the type check (`npm run check`) fails without it.
import { TITLE_SIZE } from '../fonts/fonts';
import {
  art, color, day, flag, fontId, image, list, number, oneOf, text, whole, type Fields,
} from './check';
import {
  BINDINGS, BOOK_KINDS, EFFECTS, EMBLEMS, FITTINGS, FORMATS, METALS, patternsOf, RIBBONS, SHAPES, shapesOf,
  SPINE_HEIGHT, SPINE_PATTERNS, SPINE_WIDTH, TITLE_DIRECTIONS, TITLE_FINISHES, UNITS, VOLUME,
  type BookDetails, type ProgressNote,
} from './types';

/** Details as the form has them: empty ones may be '' or null. */
export type LooseDetails = { [K in keyof BookDetails]?: BookDetails[K] | '' | null };

interface Field<T> {
  /** Checks a value from a file. `book` has the fields above this one, already checked. */
  read: (value: unknown, book: Partial<BookDetails>) => T;
  /** Always there, even when empty. */
  required?: true;
  /** What it means when left out. A normal value is not saved, unless `keepNormal`. */
  normal?: T;
  keepNormal?: true;
  /** Left out when saving if this says no. Without it, the field fits every book. */
  applies?: (book: LooseDetails) => boolean;
  /** Arranges a value before saving it; undefined leaves it out. */
  tidy?: (value: T, book: LooseDetails) => T | undefined;
}

const MAX_NOTES = 20_000;
/** Highest page or chapter accepted. */
const MAX_PROGRESS = 1_000_000;

const choice = <T extends string>(known: readonly T[]) => (value: unknown) => oneOf(known, value);
const between = ({ min, max }: { min: number; max: number }) => (value: unknown) => number(value, min, max);
const trim = (value: string) => value.trim();
/** The first choice of a form is its normal one. */
const unlessFirst = <T>(choices: readonly T[], value: T) => (choices.indexOf(value) > 0 ? value : undefined);

const isBound = ({ kind }: LooseDetails) => !kind || kind === 'book' || kind === 'worn';
/** Metal parts fit bound books; printed covers and scrolls have none. */
const takesMetal = (book: LooseDetails) => isBound(book) || book.kind === 'grimoire';

const progressNotes = (value: unknown): ProgressNote[] =>
  list(value).map((raw) => ({ date: day(raw.date), at: whole(raw.at, 0, MAX_PROGRESS) }));

/** One entry for each detail. They are read in this order: `kind` goes before what depends on it. */
export const BOOK_FIELDS = {
  title: { required: true, read: (value) => text(value), tidy: trim },
  author: { required: true, read: (value) => text(value), tidy: trim },
  spineColor: { required: true, read: color },
  accentColor: { required: true, read: color },
  spineHeight: { required: true, read: between(SPINE_HEIGHT) },
  spineWidth: { required: true, read: between(SPINE_WIDTH) },
  spinePattern: { required: true, read: choice(SPINE_PATTERNS) },

  year: { read: (value) => whole(value, -9999, 9999), tidy: Math.trunc },
  dateRead: { read: day },
  rating: { read: (value) => whole(value, 1, 5), tidy: (value) => value || undefined },
  notes: { read: (value) => text(value, MAX_NOTES), tidy: trim },
  format: { normal: 'book', read: choice(FORMATS) },
  unit: { normal: 'page', read: choice(UNITS) },
  total: {
    read: (value) => whole(value, 1, MAX_PROGRESS),
    tidy: (value) => (value >= 1 ? Math.trunc(value) : undefined),
  },
  progress: { read: progressNotes },
  cover: { read: image },
  coverArt: { read: art },

  kind: { normal: 'book', read: choice(BOOK_KINDS) },
  shape: { normal: 'straight', read: choice(SHAPES), applies: isBound },
  binding: { normal: 'leather', read: choice(BINDINGS), applies: isBound },
  kindShape: {
    read: (value, { kind }) => oneOf(shapesOf(kind), value),
    tidy: (value, { kind }) => unlessFirst(shapesOf(kind || undefined), value),
  },
  kindPattern: {
    read: (value, { kind }) => oneOf(patternsOf(kind), value),
    tidy: (value, { kind }) => unlessFirst(patternsOf(kind || undefined), value),
  },
  emblem: { read: choice(EMBLEMS) },
  metal: { read: choice(METALS), applies: takesMetal },
  fittings: {
    normal: 'corners', keepNormal: true, read: choice(FITTINGS),
    applies: (book) => !!book.metal && takesMetal(book),
  },
  volume: {
    read: (value) => whole(value, VOLUME.min, VOLUME.max),
    tidy: (value) => (value >= VOLUME.min ? Math.min(VOLUME.max, Math.trunc(value)) : undefined),
  },
  ribbon: { normal: 'auto', read: choice(RIBBONS) },
  ribbonColor: { normal: '#c0392b', read: color, applies: ({ ribbon }) => ribbon !== 'off' },
  effect: { read: choice(EFFECTS) },
  effectColor: { read: color, applies: ({ effect }) => !!effect },

  spineArt: { read: art },
  hideSpineTitle: { read: flag, applies: ({ spineArt }) => !!spineArt },
  spineText: { read: (value) => text(value), tidy: trim },
  titleFont: { read: fontId },
  titleSize: { normal: TITLE_SIZE.normal, read: between(TITLE_SIZE) },
  titleColor: { read: color },
  titleDirection: { normal: 'auto', read: choice(TITLE_DIRECTIONS) },
  titleCapitals: { read: flag },
  titleSpaced: { read: flag },
  titleFinish: { normal: 'ink', read: choice(TITLE_FINISHES) },
} satisfies { [K in keyof Required<BookDetails>]: Field<NonNullable<BookDetails[K]>> };

const entries = Object.entries(BOOK_FIELDS) as [keyof BookDetails, Field<unknown>][];

/** Whether a detail makes sense for this book: scrolls, for example, take no metal. */
export function fieldApplies(name: keyof BookDetails, book: LooseDetails): boolean {
  return (BOOK_FIELDS[name] as Field<unknown>).applies?.(book) ?? true;
}

const isEmpty = (value: unknown) => value === undefined || value === null || value === '' || value === false;

/** What is saved of a filled-in form: without empty or normal values, or ones that do not fit the book. */
export function tidyBook(form: LooseDetails): BookDetails {
  return tidyFields(form, entries) as unknown as BookDetails;
}

/** Like `tidyBook`, for only some details: those a book on the "want to read" list has. */
export function tidySome<K extends keyof BookDetails>(form: LooseDetails, names: readonly K[]): Pick<BookDetails, K> {
  return tidyFields(form, only(names)) as Pick<BookDetails, K>;
}

const only = (names: readonly (keyof BookDetails)[]) => entries.filter(([name]) => names.includes(name));

function tidyFields(form: LooseDetails, fields: typeof entries): Record<string, unknown> {
  const book: Record<string, unknown> = {};
  for (const [name, { required, normal, keepNormal, tidy }] of fields) {
    let value: unknown = form[name];
    if (!required && (isEmpty(value) || !fieldApplies(name, form))) continue;
    if (tidy) value = tidy(value, form);
    if (required || (!isEmpty(value) && (keepNormal || value !== normal))) book[name] = value;
  }
  return book;
}

/** The details of a book from a file. Anything wrong refuses the whole file. */
export function readDetails(raw: Fields): BookDetails {
  return readFields(raw, entries) as BookDetails;
}

/** Like `readDetails`, for only some details. */
export function readSome<K extends keyof BookDetails>(raw: Fields, names: readonly K[]): Pick<BookDetails, K> {
  return readFields(raw, only(names)) as Pick<BookDetails, K>;
}

function readFields(raw: Fields, fields: typeof entries): Partial<BookDetails> {
  const book: Partial<Record<keyof BookDetails, unknown>> = {};
  for (const [name, { required, read }] of fields) {
    if (required || raw[name] !== undefined) book[name] = read(raw[name], book as Partial<BookDetails>);
  }
  return book as Partial<BookDetails>;
}

/** Where a book is, which is not one of its details. `position` is from version 1. */
const PLACE_FIELDS = ['id', 'rowId', 'vidrieraId', 'x', 'position'];

/** Whether a book from a file has details this version of the app does not know. */
export function hasUnknownFields(raw: Fields): boolean {
  return Object.keys(raw).some((name) => !Object.hasOwn(BOOK_FIELDS, name) && !PLACE_FIELDS.includes(name));
}
