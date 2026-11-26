// Export and import the whole library as one JSON text.
import { readLibrary, replaceLibrary } from './library';
import {
  DEFAULT_BOOKCASE_ID,
  DEFAULT_ROW_ID,
  SPINE_HEIGHT,
  SPINE_PATTERNS,
  SPINE_WIDTH,
  type Book,
  type LibraryData,
  type SpinePattern,
} from './types';

const APP = 'libreria-recuerdos';
const VERSION = 1;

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

function text(value: unknown): string {
  if (typeof value !== 'string') fail('not a text');
  return value;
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

function pattern(value: unknown): SpinePattern {
  return SPINE_PATTERNS.find((known) => known === value) ?? fail('unknown pattern');
}

function image(value: unknown): Blob {
  const match = /^data:(image\/(?:png|jpeg|gif|webp));base64,([a-z0-9+/]*={0,2})$/i.exec(
    text(value),
  );
  if (!match) fail('not an image');
  try {
    const bytes = Uint8Array.from(atob(match[2]), (char) => char.charCodeAt(0));
    return new Blob([bytes], { type: match[1] });
  } catch {
    fail('damaged image');
  }
}

function optional<T>(value: unknown, read: (value: unknown) => T): T | undefined {
  return value === undefined ? undefined : read(value);
}

function book(raw: Fields): Book {
  const result: Book = {
    id: id(raw.id),
    title: text(raw.title),
    author: text(raw.author),
    spineColor: color(raw.spineColor),
    accentColor: color(raw.accentColor),
    spineHeight: number(raw.spineHeight, SPINE_HEIGHT.min, SPINE_HEIGHT.max),
    spineWidth: number(raw.spineWidth, SPINE_WIDTH.min, SPINE_WIDTH.max),
    spinePattern: pattern(raw.spinePattern),
    rowId: id(raw.rowId),
    vidrieraId: text(raw.vidrieraId),
    position: number(raw.position),
  };
  const extras = {
    year: optional(raw.year, (value) => number(value, -9999, 9999)),
    dateRead: optional(raw.dateRead, text),
    rating: optional(raw.rating, (value) => number(value, 1, 5)),
    notes: optional(raw.notes, text),
    cover: optional(raw.cover, image),
  };
  const present = Object.entries(extras).filter(([, value]) => value !== undefined);
  return Object.assign(result, Object.fromEntries(present));
}

function byId<T extends { id: string }>(items: T[]): Map<string, T> {
  const map = new Map(items.map((item) => [item.id, item]));
  if (map.size !== items.length) fail('repeated id');
  return map;
}

export function parseBackup(json: string): LibraryData {
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    fail('not JSON');
  }
  const file = object(parsed);
  if (file.app !== APP) fail('not a backup of this app');
  if (file.version !== VERSION) fail('unsupported version');

  const data: LibraryData = {
    bookcases: list(file.bookcases).map((raw) => ({
      id: id(raw.id),
      name: text(raw.name),
      position: number(raw.position),
    })),
    rows: list(file.rows).map((raw) => ({
      id: id(raw.id),
      bookcaseId: id(raw.bookcaseId),
      name: text(raw.name),
      position: number(raw.position),
    })),
    vidrieras: list(file.vidrieras).map((raw) => ({
      id: id(raw.id),
      rowId: id(raw.rowId),
      name: text(raw.name),
      position: number(raw.position),
    })),
    books: list(file.books).map(book),
  };

  // Everything must be somewhere that exists.
  const bookcases = byId(data.bookcases);
  const rows = byId(data.rows);
  const vidrieras = byId(data.vidrieras);
  byId(data.books);
  if (rows.get(DEFAULT_ROW_ID)?.bookcaseId !== DEFAULT_BOOKCASE_ID) fail('default row missing');
  if (data.rows.some((row) => !bookcases.has(row.bookcaseId))) fail('row without bookcase');
  if (data.vidrieras.some((item) => !rows.has(item.rowId))) fail('vidriera without row');
  for (const item of data.books) {
    if (!rows.has(item.rowId)) fail('book without row');
    if (item.vidrieraId && vidrieras.get(item.vidrieraId)?.rowId !== item.rowId) {
      fail('book in a wrong vidriera');
    }
  }
  return data;
}

/** Replaces the library. If the file is invalid, nothing changes. */
export async function importLibrary(json: string): Promise<void> {
  await replaceLibrary(parseBackup(json));
}
