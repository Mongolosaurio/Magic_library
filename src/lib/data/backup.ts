// Export and import the whole library as one JSON text.
import { isFontFile, MAX_FONT_BYTES, type CustomFont } from '../fonts/fonts';
import { upgradeLibrary, type OldBook, type OldLibraryData } from '../layout/migrate';
import { insideSpans, rowSpans } from '../layout/move';
import { CASE_WIDTH, insideWidth, ROW_WIDTH } from '../layout/sizes';
import { GAP, type Span } from '../layout/placement';
import { isDay } from '../dates';
import { themeIds } from '../theme/definitions';
import { hasUnknownFields, readDetails, readSome } from './bookFields';
import {
  art, bytesOf, color, fail, fontId, id, InvalidBackupError, list, number, object, oneOf, optional, text, type Fields,
} from './check';
import { newId } from './db';
import { readLibrary, replaceLibrary } from './library';
import {
  CASE_FRAMES,
  CASE_GLASSES,
  CASE_TOPS,
  DEFAULT_BOOKCASE_ID,
  DEFAULT_ROW_ID,
  FRAMES,
  MATERIALS,
  PLATES,
  type Book,
  type Bookcase,
  type LibraryData,
  type MenuLook,
  type Row,
  type WantedBook,
  WANTED_FIELDS,
} from './types';

const APP = 'libreria-recuerdos';
/** Version 1 files (without positions) can still be imported. */
const VERSION = 2;

export { InvalidBackupError };

async function toDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  for (let start = 0; start < bytes.length; start += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(start, start + 0x8000));
  }
  return `data:${blob.type};base64,${btoa(binary)}`;
}

export async function exportLibrary(): Promise<string> {
  const data = await readLibrary();
  const fonts =
    data.fonts &&
    (await Promise.all(
      data.fonts.map(async (font) => ({ ...font, data: await toDataUrl(font.data) })),
    ));
  const withCover = <T extends { cover?: Blob }>({ cover, ...item }: T) =>
    cover ? toDataUrl(cover).then((url) => ({ ...item, cover: url })) : item;
  const books = await Promise.all(data.books.map(withCover));
  const wanted = data.wanted && (await Promise.all(data.wanted.map(withCover)));
  return JSON.stringify({
    app: APP,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    ...data,
    books,
    ...(fonts && { fonts }),
    ...(wanted && { wanted }),
  });
}

// ---------- Reading a file: nothing is trusted until it has been checked. ----------

function menuLook(value: unknown): MenuLook {
  const raw = object(value);
  return present({
    background: optional(raw.background, color),
    accent: optional(raw.accent, color),
    border: optional(raw.border, color),
    font: optional(raw.font, fontId),
  });
}

function fontData(value: unknown): Blob {
  const match = /^data:[a-z0-9.+\/-]*;base64,([a-z0-9+/]*={0,2})$/i.exec(text(value, Infinity));
  if (!match) fail('not a font');
  return new Blob([bytesOf(match[1], MAX_FONT_BYTES)], { type: 'font/ttf' });
}

async function fontList(value: unknown): Promise<CustomFont[]> {
  const fonts = list(value).map((raw) => ({
    // The id becomes part of a CSS name, so only letters and digits.
    id: /^[0-9a-f]{1,64}$/.test(text(raw.id)) ? text(raw.id) : fail('bad font id'),
    name: text(raw.name),
    data: fontData(raw.data),
  }));
  byId(fonts);
  for (const font of fonts) if (!(await isFontFile(font.data))) fail('not a font');
  return fonts;
}

function nameStyle(raw: Fields) {
  return present({
    nameFont: optional(raw.nameFont, fontId),
    nameColor: optional(raw.nameColor, color),
  });
}

/** A book on the "want to read" list. */
function wantedBook(raw: Fields): WantedBook {
  const added = text(raw.added, 40);
  if (Number.isNaN(Date.parse(added))) fail('bad time');
  return { ...readSome(raw, WANTED_FIELDS), id: id(raw.id), added };
}

/** Everything about a book except its spot. */
function book(raw: Fields): Omit<Book, 'x'> {
  return { ...readDetails(raw), id: id(raw.id), rowId: id(raw.rowId), vidrieraId: text(raw.vidrieraId) };
}

/** Leaves out the fields that have no value. */
function present<T extends object>(fields: T): Partial<T> {
  const entries = Object.entries(fields).filter(([, value]) => value !== undefined);
  return Object.fromEntries(entries) as Partial<T>;
}

function byId<T extends { id: string }>(items: T[]): Map<string, T> {
  const map = new Map(items.map((item) => [item.id, item]));
  if (map.size !== items.length) fail('repeated id');
  return map;
}

/** Things on one shelf must be inside it and not on top of each other. */
function checkShelf(spans: Span[], capacity: number): void {
  let end = -GAP;
  for (const span of spans.sort((a, b) => a.x - b.x)) {
    if (span.x < end + GAP || span.x + span.width > capacity) fail('things overlap');
    end = span.x + span.width;
  }
}

/** A checked backup, and the day it was made if the file says so. */
export type Backup = LibraryData & {
  exportedAt?: string;
  /** How many books have details this version does not know, which are left out. */
  incomplete?: number;
};

export async function parseBackup(json: string): Promise<Backup> {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    fail('not JSON');
  }
  const file = object(parsed);
  const data: Backup = await parseFile(file);
  const made = typeof file.exportedAt === 'string' ? file.exportedAt.slice(0, 10) : undefined;
  if (isDay(made)) data.exportedAt = made;
  const incomplete = list(file.books).filter(hasUnknownFields).length;
  if (incomplete) data.incomplete = incomplete;
  return data;
}

async function parseFile(file: Fields): Promise<LibraryData> {
  if (file.app !== APP) fail('not a backup of this app');
  if (file.version !== 1 && file.version !== VERSION) fail('unsupported version');

  const bookcases: Bookcase[] = list(file.bookcases).map((raw) => {
    return {
      id: id(raw.id),
      name: text(raw.name),
      position: number(raw.position),
      ...nameStyle(raw),
      ...present({
        style: optional(raw.style, (value) => oneOf(themeIds, value)),
        material: optional(raw.material, (value) => oneOf(MATERIALS, value)),
        plate: optional(raw.plate, (value) => oneOf(PLATES, value)),
        frame: optional(raw.frame, (value) => oneOf(FRAMES, value)),
        woodArt: optional(raw.woodArt, art),
      }),
    };
  });
  const rows: Row[] = list(file.rows).map((raw) => ({
    id: id(raw.id),
    bookcaseId: id(raw.bookcaseId),
    name: text(raw.name),
    position: number(raw.position),
    ...nameStyle(raw),
  }));
  const vidriera = (raw: Fields) => ({
    id: id(raw.id),
    rowId: id(raw.rowId),
    name: text(raw.name),
    ...nameStyle(raw),
    ...present({
      frame: optional(raw.frame, (value) => oneOf(CASE_FRAMES, value)),
      top: optional(raw.top, (value) => oneOf(CASE_TOPS, value)),
      glass: optional(raw.glass, (value) => oneOf(CASE_GLASSES, value)),
    }),
  });
  const fonts = file.fonts === undefined ? [] : await fontList(file.fonts);
  const rawVidrieras = list(file.vidrieras);
  const rawBooks = list(file.books);

  if (file.version === 1) {
    const old: OldLibraryData = {
      bookcases,
      rows,
      vidrieras: rawVidrieras.map((raw) => ({ ...vidriera(raw), position: number(raw.position) })),
      books: rawBooks.map((raw): OldBook => ({ ...book(raw), position: number(raw.position) })),
    };
    // Checked before converting, which would silently drop misplaced things.
    checkPlaces(old);
    return upgradeLibrary(old, newId);
  }

  const wall = optional(file.wall, art);
  const name = optional(file.name, (value) => text(value, 80));
  const menu = optional(file.menu, menuLook);
  const wanted = file.wanted === undefined ? [] : list(file.wanted).map(wantedBook);
  byId(wanted);
  const data: LibraryData = {
    ...(wall && { wall }),
    ...(name && { name }),
    ...(menu && { menu }),
    ...(fonts.length && { fonts }),
    ...(wanted.length && { wanted }),
    bookcases,
    rows,
    vidrieras: rawVidrieras.map((raw) => ({
      ...vidriera(raw),
      x: number(raw.x, 0, ROW_WIDTH),
      width: number(raw.width, CASE_WIDTH.min, CASE_WIDTH.max),
    })),
    books: rawBooks.map((raw) => ({ ...book(raw), x: number(raw.x, 0, ROW_WIDTH) })),
  };
  checkPlaces(data);
  for (const row of data.rows) checkShelf(rowSpans(data, row.id), ROW_WIDTH);
  for (const item of data.vidrieras) {
    checkShelf(insideSpans(data, item.id), insideWidth(item.width));
  }
  return data;
}

/** Ids are unique and everything is somewhere that exists. */
function checkPlaces(data: LibraryData | OldLibraryData): void {
  const bookcases = byId(data.bookcases);
  const rows = byId(data.rows);
  const vidrieras = byId<{ id: string; rowId: string }>(data.vidrieras);
  byId<{ id: string }>(data.books);
  if (rows.get(DEFAULT_ROW_ID)?.bookcaseId !== DEFAULT_BOOKCASE_ID) fail('default row missing');
  if (data.rows.some((row) => !bookcases.has(row.bookcaseId))) fail('row without bookcase');
  if (data.vidrieras.some((item) => !rows.has(item.rowId))) fail('vidriera without row');
  for (const item of data.books) {
    if (!rows.has(item.rowId)) fail('book without row');
    if (item.vidrieraId && vidrieras.get(item.vidrieraId)?.rowId !== item.rowId) {
      fail('book in a wrong vidriera');
    }
  }
}

/** Replaces the library. If the file is invalid, nothing changes. */
export async function importLibrary(json: string): Promise<void> {
  await importBackup(await parseBackup(json));
}

/** Replaces the library with a backup already checked by `parseBackup`. */
export async function importBackup({ exportedAt: _, incomplete: _incomplete, ...data }: Backup): Promise<void> {
  await replaceLibrary(data);
}
