// What every spine is drawn with: the canvas, light, and parts shared by several forms.
import type { Binding, BookKind, Emblem, Fittings, KindPattern, KindShape, Metal, Shape, SpinePattern } from '../../data/types';
import { blank, type Grid } from '../../paint/art';
import { shade } from '../../paint/color';
import { emblemArt } from '../emblems';

/** Everything that changes how a spine is drawn (the title is written on top). */
export interface SpineLook {
  width: number;
  height: number;
  kind: BookKind;
  pattern: SpinePattern;
  shape: Shape;
  color: string;
  accent: string;
  /** Left out for leather. */
  binding?: Binding;
  kindShape?: KindShape;
  kindPattern?: KindPattern;
  emblem?: Emblem;
  metal?: Metal;
  fittings?: Fittings;
  volume?: number;
}

/** Where the title goes: its distance from each edge of the spine, in pixels. */
export interface TitleArea {
  top: number;
  bottom: number;
  left: number;
  right: number;
  /** The title sits on a light label or tag, so it needs dark ink. */
  light?: boolean;
  /** The title is on a dark screen, so it needs light letters. */
  dark?: boolean;
}

export interface SpineDrawing {
  grid: Grid;
  area: TitleArea;
}

export const OUTLINE = '#120b08';
/** The least length the title keeps; extras that would take it are left out. */
export const MIN_ROOM = 30;
export const PAGES = '#e9dcb9';
export const METAL_COLORS: Record<Metal, string> = { gold: '#d9a838', silver: '#c3c8d4', iron: '#6a6470' };

// Many pixels ask for the same lighter or darker color: each is worked out once.
const shades = new Map<string, Map<number, string>>();
export function tint(color: string, amount: number): string {
  const step = Math.round(amount * 25);
  if (!step) return color;
  let ofColor = shades.get(color);
  if (!ofColor) shades.set(color, (ofColor = new Map()));
  let result = ofColor.get(step);
  if (!result) ofColor.set(step, (result = shade(color, step / 25)));
  return result;
}

/** A number from 0 to 1 that looks random but is always the same for a pixel. */
export function noise(x: number, y: number, salt = 0): number {
  let h = Math.imul(x * 374761393 + y * 668265263 + salt * 2246822519, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Light across a rounded spine: bright near the left edge, dark at the right. */
export function roundness(x: number, width: number, strength = 1): number {
  // Every row of a spine asks for the same columns: each is worked out once.
  let columns = rounded.get(width);
  if (!columns) rounded.set(width, (columns = new Map()));
  let light = columns.get(x);
  if (light === undefined) columns.set(x, (light = curve(x, width)));
  return light * strength;
}
const rounded = new Map<number, Map<number, number>>();

function curve(x: number, width: number): number {
  const t = width > 1 ? x / (width - 1) : 0.5;
  const shine = 0.26 * Math.exp(-(((t - 0.16) / 0.13) ** 2));
  const shadow = t > 0.55 ? -0.4 * ((t - 0.55) / 0.45) ** 1.4 : 0;
  return shine + shadow + (t < 0.05 ? -0.15 : 0);
}

export class Canvas {
  grid: Grid;
  constructor(
    readonly width: number,
    readonly height: number,
  ) {
    this.grid = blank(width, height);
  }
  inside(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height;
  }
  get(x: number, y: number) {
    return this.inside(x, y) ? this.grid.cells[y * this.width + x] : '';
  }
  set(x: number, y: number, color: string) {
    if (this.inside(x, y)) this.grid.cells[y * this.width + x] = color;
  }
  /** Changes only pixels already drawn. */
  paint(x: number, y: number, color: string) {
    if (this.get(x, y)) this.set(x, y, color);
  }
  rect(x: number, y: number, w: number, h: number, color: string | ((x: number, y: number) => string)) {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) this.set(i, j, typeof color === 'string' ? color : color(i, j));
    }
  }
  clear(x: number, y: number) {
    this.set(x, y, '');
  }
  /** A text drawing ("x" pixels), `scale` pixels per character. */
  sprite(art: string[], left: number, top: number, colors: Record<string, string>, scale = 1) {
    art.forEach((line, j) =>
      [...line].forEach((char, i) => {
        if (colors[char]) this.rect(left + i * scale, top + j * scale, scale, scale, colors[char]);
      }),
    );
  }
  /** A dark line around everything drawn, outside it. */
  outline(color = OUTLINE) {
    const { width, height } = this;
    const cells = this.grid.cells;
    const drawn = cells.map(Boolean);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (drawn[i]) continue;
        const near =
          (x > 0 && drawn[i - 1]) ||
          (x < width - 1 && drawn[i + 1]) ||
          (y > 0 && drawn[i - width]) ||
          (y < height - 1 && drawn[i + width]);
        if (near) cells[i] = color;
      }
    }
  }
}

// ---------- Small drawings ----------

const DIGITS: Record<string, string[]> = {
  '0': ['xxx', 'x.x', 'x.x', 'x.x', 'xxx'],
  '1': ['.x.', 'xx.', '.x.', '.x.', 'xxx'],
  '2': ['xxx', '..x', 'xxx', 'x..', 'xxx'],
  '3': ['xxx', '..x', 'xxx', '..x', 'xxx'],
  '4': ['x.x', 'x.x', 'xxx', '..x', '..x'],
  '5': ['xxx', 'x..', 'xxx', '..x', 'xxx'],
  '6': ['xxx', 'x..', 'xxx', 'x.x', 'xxx'],
  '7': ['xxx', '..x', '.x.', '.x.', '.x.'],
  '8': ['xxx', 'x.x', 'xxx', 'x.x', 'xxx'],
  '9': ['xxx', 'x.x', 'xxx', '..x', 'xxx'],
};

/** Writes a number in 3×5 pixel digits; returns false if it does not fit. */
export function number(c: Canvas, value: number, centerX: number, top: number, color: string, scale = 1): boolean {
  const text = String(value);
  const wide = (text.length * 4 - 1) * scale;
  const left = Math.round(centerX - wide / 2);
  if (left < 1 || left + wide > c.width - 1) return false;
  [...text].forEach((digit, i) => c.sprite(DIGITS[digit], left + i * 4 * scale, top, { x: color }, scale));
  return true;
}

/** A small badge with the volume number. Returns its height, or 0 if it does not fit. */
export function volumeBadge(c: Canvas, value: number, bottom: number, accent: string, color: string): number {
  const text = String(value);
  const wide = text.length * 4 + 3;
  const left = Math.round((c.width - wide) / 2);
  if (left < 2) return 0;
  const top = bottom - 9;
  c.rect(left, top, wide, 9, accent);
  c.rect(left + 1, top + 1, wide - 2, 7, tint(color, -0.45));
  number(c, value, c.width / 2, top + 2, tint(accent, 0.35));
  return 11;
}

/** Metal caps at both ends, with rivets. Returns their height. */
export function corners(c: Canvas, metal: string, top: number, bottom: number): number {
  const h = 4;
  for (const y0 of [top, bottom - h]) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = 1; x < c.width - 1; x++) {
        const edge = y === y0 || y === y0 + h - 1;
        c.paint(x, y, tint(metal, edge ? -0.35 : roundness(x, c.width) * 1.3 + 0.05));
      }
    }
    for (const x of [3, c.width - 4]) c.paint(x, y0 + 1, tint(metal, 0.55));
  }
  return h + 1;
}

/** A strap across the spine with a buckle, its top at `y`. Returns its height. */
export function clasp(c: Canvas, metal: string, leather: string, y: number): number {
  for (let j = y; j < y + 6; j++) {
    for (let x = 1; x < c.width - 1; x++) {
      const edge = j === y || j === y + 5;
      c.paint(x, j, tint(leather, edge ? -0.6 : -0.3 + roundness(x, c.width) * 0.6));
    }
  }
  const mid = Math.floor(c.width / 2);
  for (let j = y - 1; j < y + 7; j++) {
    for (let x = mid - 4; x <= mid + 4; x++) {
      const frame = j === y - 1 || j === y + 6 || x === mid - 4 || x === mid + 4;
      if (frame) c.set(x, j, tint(metal, x === mid - 4 || j === y - 1 ? 0.3 : -0.25));
    }
  }
  c.rect(mid - 1, y + 1, 1, 4, tint(metal, 0.1));
  return 9;
}
/** Fills the body of a bound book with leather: rounded light and a fine grain. */
export function leather(c: Canvas, color: string, strength = 1) {
  // Each column has one light; the grain makes a few pixels a touch darker or lighter.
  const columns = Array.from({ length: c.width }, (_, x) => {
    const light = roundness(x - 1, c.width - 2, strength);
    return [tint(color, light - 0.08), tint(color, light), tint(color, light + 0.07)];
  });
  const cells = c.grid.cells;
  for (let y = 1; y < c.height - 1; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      const grain = noise(x, y);
      cells[y * c.width + x] = columns[x][grain < 0.07 ? 0 : grain > 0.95 ? 2 : 1];
    }
  }
}

/** The ends of the pages and the stitched headband, at the top. */
export function headband(c: Canvas, y: number, accent: string, color: string) {
  for (let x = 2; x < c.width - 2; x++) {
    c.paint(x, y, PAGES);
    c.paint(x, y + 1, x % 2 ? accent : tint(color, -0.5));
  }
}

/** Clasp, volume and emblem under the title, while it keeps enough room. Returns the new lower end. */
export function extras(c: Canvas, look: SpineLook, top: number, bottom: number, metal: string): number {
  const { color, accent } = look;
  const fittings = look.metal ? (look.fittings ?? 'corners') : undefined;
  const mid = Math.floor(c.width / 2);
  const fits = (needed: number) => bottom - needed - top >= MIN_ROOM;
  if ((fittings === 'clasp' || fittings === 'both') && fits(9)) {
    bottom -= clasp(c, metal, color, bottom - 7);
  }
  if (look.volume && fits(11)) bottom -= volumeBadge(c, look.volume, bottom, accent, color);
  if (look.emblem) {
    // Big if there is room, else small, else left out.
    const scale = c.width >= 24 && fits(20) ? 2 : fits(11) ? 1 : 0;
    if (scale) {
      const size = 9 * scale;
      c.sprite(emblemArt[look.emblem], mid - Math.floor(size / 2), bottom - size, { x: accent }, scale);
      bottom -= size + 2;
    }
  }
  return bottom;
}
