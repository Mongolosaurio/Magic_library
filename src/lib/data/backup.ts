// Export and import the whole library as one JSON text.
import { isFontFile, isFontId, MAX_FONT_BYTES, TITLE_SIZE, type CustomFont } from '../fonts/fonts';
import type { PixelArt } from '../paint/art';
import { upgradeLibrary, type OldBook, type OldLibraryData } from '../layout/migrate';
import { insideSpans, rowSpans } from '../layout/move';
import { CASE_WIDTH, insideWidth, ROW_WIDTH } from '../layout/sizes';
import { GAP, type Span } from '../layout/placement';
import { isDay } from '../dates';
import { MAX_COVER_BYTES } from '../search/common';
import { themeIds } from '../theme/definitions';
import { newId } from './db';
import { readLibrary, replaceLibrary } from './library';
import {
  DEFAULT_BOOKCASE_ID,
  FITTINGS,
  FORMATS,
  METALS,
  patternsOf,
  shapesOf,
  RIBBONS,
  TITLE_DIRECTIONS,
  TITLE_FINISHES,
  VOLUME,
  UNITS,
  type ProgressNote,
  BOOK_KINDS,
  CASE_FRAMES,
  CASE_GLASSES,
  CASE_TOPS,
  DEFAULT_ROW_ID,
  EFFECTS,
  EMBLEMS,
  FRAMES,
  MATERIALS,
  PLATES,
  SHAPES,
  SPINE_HEIGHT,
  SPINE_PATTERNS,
  SPINE_WIDTH,
  type Book,
  type Bookcase,
  type LibraryData,
  type Row,
} from './types';

const APP = 'libreria-recuerdos';
/** Version 1 files (without positions) can still be imported. */
const VERSION = 2;

export class InvalidBackupError extends Error {}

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
  const books = await Promise.all(
    data.books.map(async ({ cover, ...book }) =>
      cover ? { ...book, cover: await toDataUrl(cover) } : book,
    ),
  );
  return JSON.stringify({
    app: APP,
    version: VERSION,
    exportedAt: new Date().toISOString(),
    ...data,
    books,
    ...(fonts && { fonts }),
  });
}

// ---------- Reading a file: nothing is trusted until it has been checked. ----------

function fail(reason: string): never {
  throw new InvalidBackupError(reason);
}

type Fields = Record<string, unknown>;

function object(value: unknown): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail('not an object');
  return value as Fields;
}

function list(value: unknown): Fields[] {
  if (!Array.isArray(value)) fail('not a list');
  return value.map(object);
}

/** Longest text accepted, more than the forms allow; notes are longer. */
const MAX_TEXT = 1_000;
const MAX_NOTES = 20_000;

function text(value: unknown, max = MAX_TEXT): string {
  if (typeof value !== 'string') fail('not a text');
  if (value.length > max) fail('text too long');
  return value;
}

function day(value: unknown): string {
  const result = text(value);
  return isDay(result) ? result : fail('not a real day');
}

function id(value: unknown): string {
  return text(value) || fail('empty id');
}

function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  if (typeof value !== 'number' || !(value >= min && value <= max)) fail('number out of range');
  return value;
}

function color(value: unknown): string {
  const result = text(value);
  if (!/^#[0-9a-f]{6}$/i.test(result)) fail('not a color');
  return result;
}

function oneOf<T extends string>(known: readonly T[], value: unknown): T {
  return known.find((item) => item === value) ?? fail('unknown choice');
}

/** The bytes written in base64 in a data URL, if there are no more than `max`. */
function bytesOf(base64: string, max: number): Uint8Array<ArrayBuffer> {
  // Every 4 letters of base64 hold 3 bytes: checked before decoding anything.
  if (Math.floor((base64.length * 3) / 4) > max + 2) fail('too big');
  let bytes: Uint8Array<ArrayBuffer>;
  try {
    bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  } catch {
    fail('damaged data');
  }
  return bytes.length > max ? fail('too big') : bytes;
}

function image(value: unknown): Blob {
  const match = /^data:(image\/(?:png|jpeg|gif|webp));base64,([a-z0-9+/]*={0,2})$/i.exec(
    text(value, Infinity),
  );
  if (!match) fail('not an image');
  return new Blob([bytesOf(match[2], MAX_COVER_BYTES)], { type: match[1] });
}

/** Largest drawing accepted, per side. */
const ART_SIDE = 128;

function art(value: unknown): PixelArt {
  const raw = object(value);
  const side = (n: unknown) => whole(n, 1, ART_SIDE);
  const width = side(raw.width);
  const height = side(raw.height);
  if (!Array.isArray(raw.palette) || raw.palette.length > width * height) fail('bad palette');
  const palette = raw.palette.map(color);
  if (!Array.isArray(raw.pixels) || raw.pixels.length !== width * height) fail('bad drawing');
  return { width, height, palette, pixels: raw.pixels.map((n) => whole(n, 0, palette.length)) };
}

function whole(value: unknown, min: number, max: number): number {
  const result = number(value, min, max);
  return Number.isInteger(result) ? result : fail('not a whole number');
}

function flag(value: unknown): boolean {
  return typeof value === 'boolean' ? value : fail('not yes or no');
}

function fontId(value: unknown): string {
  const result = text(value);
  return isFontId(result) ? result : fail('unknown font');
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

/** Highest page or chapter accepted. */
const MAX_PROGRESS = 1_000_000;

function progressNotes(value: unknown): ProgressNote[] {
  return list(value).map((raw) => ({
    date: day(raw.date),
    at: whole(raw.at, 0, MAX_PROGRESS),
  }));
}

function optional<T>(value: unknown, read: (value: unknown) => T): T | undefined {
  return value === undefined ? undefined : read(value);
}

/** Everything about a book except its spot. */
function book(raw: Fields): Omit<Book, 'x'> {
  const result: Omit<Book, 'x'> = {
    id: id(raw.id),
    title: text(raw.title),
    author: text(raw.author),
    spineColor: color(raw.spineColor),
    accentColor: color(raw.accentColor),
    spineHeight: number(raw.spineHeight, SPINE_HEIGHT.min, SPINE_HEIGHT.max),
    spineWidth: number(raw.spineWidth, SPINE_WIDTH.min, SPINE_WIDTH.max),
    spinePattern: oneOf(SPINE_PATTERNS, raw.spinePattern),
    rowId: id(raw.rowId),
    vidrieraId: text(raw.vidrieraId),
  };
  const kind = optional(raw.kind, (value) => oneOf(BOOK_KINDS, value));
  const extras = {
    year: optional(raw.year, (value) => whole(value, -9999, 9999)),
    dateRead: optional(raw.dateRead, day),
    rating: optional(raw.rating, (value) => whole(value, 1, 5)),
    notes: optional(raw.notes, (value) => text(value, MAX_NOTES)),
    cover: optional(raw.cover, image),
    spineArt: optional(raw.spineArt, art),
    coverArt: optional(raw.coverArt, art),
    hideSpineTitle: optional(raw.hideSpineTitle, flag),
    effect: optional(raw.effect, (value) => oneOf(EFFECTS, value)),
    effectColor: optional(raw.effectColor, color),
    format: optional(raw.format, (value) => oneOf(FORMATS, value)),
    unit: optional(raw.unit, (value) => oneOf(UNITS, value)),
    total: optional(raw.total, (value) => whole(value, 1, MAX_PROGRESS)),
    progress: optional(raw.progress, progressNotes),
    kind,
    kindShape: optional(raw.kindShape, (value) => oneOf(shapesOf(kind), value)),
    kindPattern: optional(raw.kindPattern, (value) => oneOf(patternsOf(kind), value)),
    shape: optional(raw.shape, (value) => oneOf(SHAPES, value)),
    emblem: optional(raw.emblem, (value) => oneOf(EMBLEMS, value)),
    spineText: optional(raw.spineText, text),
    titleDirection: optional(raw.titleDirection, (value) => oneOf(TITLE_DIRECTIONS, value)),
    titleCapitals: optional(raw.titleCapitals, flag),
    titleSpaced: optional(raw.titleSpaced, flag),
    titleFinish: optional(raw.titleFinish, (value) => oneOf(TITLE_FINISHES, value)),
    metal: optional(raw.metal, (value) => oneOf(METALS, value)),
    fittings: optional(raw.fittings, (value) => oneOf(FITTINGS, value)),
    volume: optional(raw.volume, (value) => whole(value, VOLUME.min, VOLUME.max)),
    ribbon: optional(raw.ribbon, (value) => oneOf(RIBBONS, value)),
    ribbonColor: optional(raw.ribbonColor, color),
    titleFont: optional(raw.titleFont, fontId),
    titleSize: optional(raw.titleSize, (value) => number(value, TITLE_SIZE.min, TITLE_SIZE.max)),
    titleColor: optional(raw.titleColor, color),
  };
  return Object.assign(result, present(extras));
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
export type Backup = LibraryData & { exportedAt?: string };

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
  const data: LibraryData = {
    ...(wall && { wall }),
    ...(fonts.length && { fonts }),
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
export async function importBackup({ exportedAt: _, ...data }: Backup): Promise<void> {
  await replaceLibrary(data);
}
