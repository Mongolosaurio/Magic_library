// Checks for values that come from a file. Nothing is trusted until it has been checked:
// each function gives the value back with its type, or refuses the whole file.
import { isDay } from '../dates';
import { isFontId } from '../fonts/fonts';
import type { PixelArt } from '../paint/art';
import { MAX_COVER_BYTES } from '../search/common';

export class InvalidBackupError extends Error {}

export function fail(reason: string): never {
  throw new InvalidBackupError(reason);
}

export type Fields = Record<string, unknown>;

export function object(value: unknown): Fields {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail('not an object');
  return value as Fields;
}

export function list(value: unknown): Fields[] {
  if (!Array.isArray(value)) fail('not a list');
  return value.map(object);
}

/** Longest text accepted, more than the forms allow. */
const MAX_TEXT = 1_000;

export function text(value: unknown, max = MAX_TEXT): string {
  if (typeof value !== 'string') fail('not a text');
  if (value.length > max) fail('text too long');
  return value;
}

export function day(value: unknown): string {
  const result = text(value);
  return isDay(result) ? result : fail('not a real day');
}

export function id(value: unknown): string {
  return text(value) || fail('empty id');
}

export function number(value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  if (typeof value !== 'number' || !(value >= min && value <= max)) fail('number out of range');
  return value;
}

export function color(value: unknown): string {
  const result = text(value);
  if (!/^#[0-9a-f]{6}$/i.test(result)) fail('not a color');
  return result;
}

export function oneOf<T extends string>(known: readonly T[], value: unknown): T {
  return known.find((item) => item === value) ?? fail('unknown choice');
}

/** The bytes written in base64 in a data URL, if there are no more than `max`. */
export function bytesOf(base64: string, max: number): Uint8Array<ArrayBuffer> {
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

export function image(value: unknown): Blob {
  const match = /^data:(image\/(?:png|jpeg|gif|webp));base64,([a-z0-9+/]*={0,2})$/i.exec(
    text(value, Infinity),
  );
  if (!match) fail('not an image');
  return new Blob([bytesOf(match[2], MAX_COVER_BYTES)], { type: match[1] });
}

/** Largest drawing accepted, per side. */
const ART_SIDE = 128;

export function art(value: unknown): PixelArt {
  const raw = object(value);
  const side = (n: unknown) => whole(n, 1, ART_SIDE);
  const width = side(raw.width);
  const height = side(raw.height);
  if (!Array.isArray(raw.palette) || raw.palette.length > width * height) fail('bad palette');
  const palette = raw.palette.map(color);
  if (!Array.isArray(raw.pixels) || raw.pixels.length !== width * height) fail('bad drawing');
  return { width, height, palette, pixels: raw.pixels.map((n) => whole(n, 0, palette.length)) };
}

export function whole(value: unknown, min: number, max: number): number {
  const result = number(value, min, max);
  return Number.isInteger(result) ? result : fail('not a whole number');
}

export function flag(value: unknown): boolean {
  return typeof value === 'boolean' ? value : fail('not yes or no');
}

export function fontId(value: unknown): string {
  const result = text(value);
  return isFontId(result) ? result : fail('unknown font');
}

export function optional<T>(value: unknown, read: (value: unknown) => T): T | undefined {
  return value === undefined ? undefined : read(value);
}
