// Book spines drawn as pixel art, one pixel per shelf unit (like the display cases).
// The drawing also says where the title goes, so it sits between the decorations.
import type { BookKind, Emblem, Fittings, Metal, Shape, SpinePattern } from '../../data/types';
import { blank, type Grid } from '../../paint/art';
import { mix, shade } from '../../paint/color';
import { emblemArt } from '../emblems';
import { gemArt, runeArt } from '../pixel';

/** Everything that changes how a spine is drawn (the title is written on top). */
export interface SpineLook {
  width: number;
  height: number;
  kind: BookKind;
  pattern: SpinePattern;
  shape: Shape;
  color: string;
  accent: string;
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
}

export interface SpineDrawing {
  grid: Grid;
  area: TitleArea;
}

const OUTLINE = '#120b08';
/** The least length the title keeps; extras that would take it are left out. */
const MIN_ROOM = 30;
const PAGES = '#e9dcb9';
const METAL_COLORS: Record<Metal, string> = { gold: '#d9a838', silver: '#c3c8d4', iron: '#6a6470' };

// Many pixels ask for the same lighter or darker color: each is worked out once.
const shades = new Map<string, Map<number, string>>();
function tint(color: string, amount: number): string {
  const step = Math.round(amount * 25);
  if (!step) return color;
  let ofColor = shades.get(color);
  if (!ofColor) shades.set(color, (ofColor = new Map()));
  let result = ofColor.get(step);
  if (!result) ofColor.set(step, (result = shade(color, step / 25)));
  return result;
}

/** A number from 0 to 1 that looks random but is always the same for a pixel. */
function noise(x: number, y: number, salt = 0): number {
  let h = Math.imul(x * 374761393 + y * 668265263 + salt * 2246822519, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Light across a rounded spine: bright near the left edge, dark at the right. */
function roundness(x: number, width: number, strength = 1): number {
  const t = width > 1 ? x / (width - 1) : 0.5;
  const shine = 0.26 * Math.exp(-(((t - 0.16) / 0.13) ** 2));
  const shadow = t > 0.55 ? -0.4 * ((t - 0.55) / 0.45) ** 1.4 : 0;
  return (shine + shadow + (t < 0.05 ? -0.15 : 0)) * strength;
}

class Canvas {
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
function number(c: Canvas, value: number, centerX: number, top: number, color: string, scale = 1): boolean {
  const text = String(value);
  const wide = (text.length * 4 - 1) * scale;
  const left = Math.round(centerX - wide / 2);
  if (left < 1 || left + wide > c.width - 1) return false;
  [...text].forEach((digit, i) => c.sprite(DIGITS[digit], left + i * 4 * scale, top, { x: color }, scale));
  return true;
}

/** A small badge with the volume number. Returns its height, or 0 if it does not fit. */
function volumeBadge(c: Canvas, value: number, bottom: number, accent: string, color: string): number {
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
function corners(c: Canvas, metal: string, top: number, bottom: number): number {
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
function clasp(c: Canvas, metal: string, leather: string, y: number): number {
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

// ---------- Leather books ----------

/** Fills the body of a bound book with leather: rounded light and a fine grain. */
function leather(c: Canvas, color: string, strength = 1) {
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

/** Cuts the top of the spine to its shape. Returns the first row of the body below it. */
function shapeTop(c: Canvas, shape: Shape, accent: string): number {
  const w = c.width;
  if (shape === 'rounded') {
    const cut = [3, 2, 1, 1];
    cut.forEach((n, y) => {
      for (let i = 0; i < n; i++) {
        c.clear(1 + i, y + 1);
        c.clear(w - 2 - i, y + 1);
      }
    });
    return 2;
  }
  if (shape === 'ornate') {
    // A stepped crest with a gilded rim.
    for (let y = 1; y < 10; y++) {
      const inset = y < 4 ? 8 : y < 7 ? 4 : 0;
      for (let i = 0; i < inset; i++) {
        c.clear(1 + i, y);
        c.clear(w - 2 - i, y);
      }
    }
    for (let y = 1; y < c.height - 2; y++) {
      for (const x of [3, w - 4]) if (y > 11) c.paint(x, y, accent);
    }
    for (let x = 3; x < w - 3; x++) c.paint(x, 11, accent);
    for (let x = 3; x < w - 3; x++) c.paint(x, c.height - 4, accent);
    return 12;
  }
  return 1;
}

/** The ends of the pages and the stitched headband, at the top. */
function headband(c: Canvas, y: number, accent: string, color: string) {
  for (let x = 2; x < c.width - 2; x++) {
    c.paint(x, y, PAGES);
    c.paint(x, y + 1, x % 2 ? accent : tint(color, -0.5));
  }
}

/** Raised bands: a light top, the band, a dark shadow under it. */
function band(c: Canvas, y: number, color: string) {
  for (let x = 1; x < c.width - 1; x++) {
    const round = roundness(x - 1, c.width - 2);
    c.paint(x, y, tint(color, 0.3 + round));
    c.paint(x, y + 1, tint(color, 0.05 + round));
    c.paint(x, y + 2, tint(color, -0.55));
  }
}

function giltLines(c: Canvas, y: number, accent: string, down: boolean) {
  for (let x = 2; x < c.width - 2; x++) {
    const round = roundness(x - 2, c.width - 4) * 0.8;
    c.paint(x, y, tint(accent, round));
    c.paint(x, y + 1, tint(accent, round - 0.2));
    c.paint(x, down ? y + 3 : y - 2, tint(accent, round - 0.1));
  }
}

/** A darker sunken panel with a thin gilded frame, for the title. */
function panel(c: Canvas, top: number, bottom: number, color: string, accent: string) {
  for (let y = top; y <= bottom; y++) {
    for (let x = 3; x < c.width - 3; x++) {
      const frame = y === top || y === bottom || x === 3 || x === c.width - 4;
      c.paint(x, y, frame ? accent : tint(color, -0.18 + roundness(x - 1, c.width - 2) * 0.6));
    }
  }
}

/** Decorations of a pattern on a bound book. Returns the room they take at each end. */
function pattern(c: Canvas, look: SpineLook, top: number, bottom: number): { top: number; bottom: number; panel: boolean } {
  const { pattern, color, accent } = look;
  const w = c.width;
  const mid = Math.floor(w / 2);
  switch (pattern) {
    case 'plain':
      giltLines(c, top + 2, accent, true);
      giltLines(c, bottom - 3, accent, false);
      return { top: 8, bottom: 8, panel: true };
    case 'bands':
      for (const y of [top + 2, top + 8, bottom - 4, bottom - 10]) band(c, y, color);
      return { top: 13, bottom: 13, panel: false };
    case 'runes': {
      const left = mid - 2;
      c.sprite(runeArt, left, top + 3, { x: accent });
      giltLines(c, top + 16, accent, false);
      giltLines(c, bottom - 3, accent, false);
      return { top: 19, bottom: 7, panel: false };
    }
    case 'gems': {
      const colors = { x: accent, w: '#ffffff' };
      c.sprite(gemArt, mid - 3, top + 2, colors);
      c.sprite(gemArt, mid - 3, bottom - 9, colors);
      return { top: 10, bottom: 10, panel: false };
    }
    case 'stars':
      for (let y = top + 2; y < bottom - 2; y += 1) {
        for (let x = 2; x < w - 2; x++) {
          const n = noise(x, y, 7);
          if (n < 0.012) {
            c.paint(x, y, '#ffffff');
            for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) c.paint(x + dx, y + dy, accent);
          } else if (n < 0.03) c.paint(x, y, tint(accent, 0.2));
        }
      }
      return { top: 3, bottom: 3, panel: true };
    case 'scales':
      for (let y = top + 1; y < bottom; y++) {
        for (let x = 1; x < w - 1; x++) {
          const row = Math.floor((y - top) / 4);
          const sx = (x + (row % 2) * 3) % 6;
          const sy = (y - top) % 4;
          // The lower rim of each scale, a curve of darker leather with a light edge.
          const rim = (sy === 3 && sx > 0 && sx < 5) || (sy === 2 && (sx === 0 || sx === 5));
          if (rim) c.paint(x, y, tint(c.get(x, y) || color, -0.35));
          else if (sy === 0 && sx === 2) c.paint(x, y, tint(c.get(x, y) || color, 0.2));
        }
      }
      return { top: 3, bottom: 3, panel: true };
    case 'vines':
      for (let y = top + 1; y < bottom; y++) {
        for (const side of [0, 1]) {
          const wave = Math.round(Math.sin((y + side * 6) / 4) * 1.4);
          const x = side ? w - 4 + wave : 3 + wave;
          c.paint(x, y, tint(accent, -0.15));
          if ((y + side * 3) % 7 === 0) {
            const out = side ? -1 : 1;
            c.paint(x + out, y, accent);
            c.paint(x + out, y - 1, tint(accent, 0.25));
          }
        }
      }
      return { top: 3, bottom: 3, panel: false };
    case 'chains': {
      const metal = METAL_COLORS[look.metal ?? 'silver'];
      for (let y = top + 1; y < bottom - 1; y++) {
        const link = (y - top) % 6;
        for (const x0 of [2, w - 5]) {
          if (link === 0 || link === 4) c.paint(x0 + 1, y, tint(metal, 0.1));
          else if (link < 4) {
            c.paint(x0, y, tint(metal, 0.3));
            c.paint(x0 + 2, y, tint(metal, -0.3));
          } else c.paint(x0 + 1, y, tint(metal, -0.1));
        }
      }
      return { top: 3, bottom: 3, panel: false };
    }
    case 'checkers': {
      const square = 4;
      for (const [from, to] of [[top + 1, top + 17], [bottom - 16, bottom]]) {
        for (let y = from; y < to; y++) {
          for (let x = 1; x < w - 1; x++) {
            const on = (Math.floor((x - 1) / square) + Math.floor((y - from) / square)) % 2 === 0;
            if (on) c.paint(x, y, tint(accent, roundness(x - 1, w - 2) * 0.8 - 0.05));
          }
        }
      }
      return { top: 19, bottom: 18, panel: false };
    }
  }
}

const faded = new Map<string, string>();

/** Old leather: faded, scratched and stained, with frayed ends. */
function wear(c: Canvas) {
  for (let y = 0; y < c.height; y++) {
    for (let x = 0; x < c.width; x++) {
      const color = c.get(x, y);
      if (!color || color === OUTLINE) continue;
      const n = noise(x, y, 3);
      let worn = faded.get(color);
      if (!worn) faded.set(color, (worn = mix(color, '#8a7a62', 0.28)));
      if (n < 0.04) worn = tint(worn, 0.22);
      else if (n > 0.97) worn = tint(worn, -0.25);
      // Long scratches across, going down to the right.
      if ((x * 2 + y * 3) % 47 === 0 && noise(0, y, 9) < 0.5) worn = tint(worn, 0.3);
      c.set(x, y, worn);
    }
  }
  // A big stain near the bottom and frayed corners.
  const cx = Math.floor(c.width * 0.35);
  const cy = Math.floor(c.height * 0.8);
  for (let y = cy - 5; y <= cy + 5; y++) {
    for (let x = cx - 6; x <= cx + 6; x++) {
      if ((x - cx) ** 2 / 36 + (y - cy) ** 2 / 25 < 1 && noise(x, y, 5) < 0.7) c.paint(x, y, tint(c.get(x, y), -0.18));
    }
  }
  for (let x = 1; x < c.width - 1; x++) {
    if (noise(x, 0, 11) < 0.35) c.clear(x, 1);
    if (noise(x, 1, 11) < 0.12) c.clear(x, 2);
  }
  for (let y = Math.floor(c.height * 0.55); y < Math.floor(c.height * 0.62); y++) c.clear(c.width - 2, y);
}

function boundBook(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { color, accent } = look;
  const grimoire = look.kind === 'grimoire';
  leather(c, grimoire ? tint(color, -0.12) : color);
  let top = shapeTop(c, look.kind === 'book' || look.kind === 'worn' ? look.shape : 'straight', accent);
  let bottom = c.height - 2;
  if (look.shape !== 'ornate' || (look.kind !== 'book' && look.kind !== 'worn')) {
    headband(c, top, accent, color);
    top += 2;
  }
  const metal = METAL_COLORS[look.metal ?? 'gold'];
  const fittings = look.metal ? (look.fittings ?? 'corners') : undefined;
  if (grimoire) {
    top += corners(c, metal, top, bottom + 1) + 1;
    bottom -= 6;
    // A frame of metal down both edges.
    for (let y = top; y <= bottom; y++) {
      c.paint(1, y, tint(metal, 0.25));
      c.paint(c.width - 2, y, tint(metal, -0.35));
    }
  } else if (fittings === 'corners' || fittings === 'both') {
    top += corners(c, metal, top, bottom + 1);
    bottom -= 5;
  }

  let reserved = { top: 4, bottom: 4, panel: false };
  if (grimoire) {
    // A round gem near the top, and a lock near the bottom.
    const mid = Math.floor(c.width / 2);
    const r = Math.max(3, Math.min(5, Math.floor((c.width - 8) / 4)));
    for (let y = -r; y <= r; y++) {
      for (let x = -r; x <= r; x++) {
        const d = x * x + y * y;
        if (d <= r * r) c.set(mid + x, top + r + 1 + y, d >= (r - 1) * (r - 1) ? tint(metal, -0.2) : tint(accent, -0.3 + (x + y < -r / 2 ? 0.5 : 0)));
      }
    }
    c.set(mid - 1, top + r, '#ffffff');
    const lock = bottom - 12;
    c.rect(mid - 4, lock, 9, 11, tint(metal, -0.25));
    c.rect(mid - 3, lock + 1, 7, 9, (x) => tint(metal, roundness(x - mid + 3, 7) + 0.05));
    c.rect(mid, lock + 3, 1, 2, OUTLINE);
    c.rect(mid - 1, lock + 5, 3, 3, OUTLINE);
    reserved = { top: r * 2 + 4, bottom: 15, panel: false };
  } else {
    reserved = pattern(c, look, top, bottom);
  }
  if (look.kind === 'book' || look.kind === 'worn') {
    // Raised ridges for that shape go in the decorated ends.
    if (look.shape === 'raised') for (const y of [top + reserved.top, bottom - reserved.bottom - 3]) band(c, y, color);
    if (look.shape === 'raised') reserved = { ...reserved, top: reserved.top + 4, bottom: reserved.bottom + 4 };
  }
  top += reserved.top;
  bottom -= reserved.bottom;

  const mid = Math.floor(c.width / 2);
  // Extras go below the title only while it keeps enough room.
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
  if (reserved.panel) panel(c, top, bottom, color, accent);
  if (look.kind === 'worn') wear(c);
  c.outline();
  const inset = reserved.panel ? 5 : 4;
  return { grid: c.grid, area: { top: top + 2, bottom: c.height - bottom + 1, left: inset, right: inset } };
}

// ---------- Printed covers ----------

function printed(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { color, accent } = look;
  const jacket = look.kind === 'jacket';
  // Paper and card are flatter than leather, with a glossy streak.
  for (let y = 1; y < c.height - 1; y++) {
    for (let x = 1; x < c.width - 1; x++) {
      const gloss = x === 3 ? 0.22 : 0;
      c.set(x, y, tint(color, roundness(x - 1, c.width - 2, jacket ? 0.7 : 0.45) + gloss));
    }
  }
  const mid = Math.floor(c.width / 2);
  let top = 1;
  let bottom = c.height - 2;
  if (jacket) {
    // A coloured band at the top with a thin rule, and a publisher strip at the foot.
    const band = Math.round(c.height * 0.22);
    c.rect(1, 1, c.width - 2, band, (x) => tint(accent, roundness(x - 1, c.width - 2, 0.7)));
    c.rect(1, band + 2, c.width - 2, 1, accent);
    c.rect(1, c.height - 12, c.width - 2, 1, accent);
    c.rect(mid - 3, c.height - 9, 7, 5, tint(accent, 0.1));
    c.rect(mid - 1, c.height - 8, 3, 3, color);
    top = band + 4;
    bottom = c.height - 14;
  } else {
    // A small logo square at the top, on a coloured band, and the number at the foot.
    c.rect(1, 1, c.width - 2, 14, (x) => tint(accent, roundness(x - 1, c.width - 2, 0.45)));
    c.rect(mid - 3, 4, 7, 7, '#ffffff');
    c.rect(mid - 2, 5, 5, 5, color);
    c.rect(mid - 1, 6, 3, 3, accent);
    top = 17;
    const foot = 20;
    c.rect(1, c.height - 1 - foot, c.width - 2, foot, (x) => tint(accent, roundness(x - 1, c.width - 2, 0.45)));
    if (look.volume) {
      const scale = String(look.volume).length * 8 - 2 <= c.width - 4 ? 2 : 1;
      number(c, look.volume, c.width / 2, c.height - 1 - foot + Math.round((foot - 5 * scale) / 2), '#ffffff', scale);
    }
    bottom = c.height - 3 - foot;
  }
  if (look.emblem) {
    const scale = c.width >= 24 ? 2 : 1;
    c.sprite(emblemArt[look.emblem], mid - Math.floor((9 * scale) / 2), bottom - 9 * scale, { x: accent }, scale);
    bottom -= 9 * scale + 2;
  }
  if (jacket && look.volume) bottom -= volumeBadge(c, look.volume, bottom, accent, color);
  c.outline();
  return { grid: c.grid, area: { top: top + 1, bottom: c.height - bottom, left: 4, right: 4 } };
}

// ---------- Scrolls ----------

function scroll(look: SpineLook): SpineDrawing {
  const c = new Canvas(look.width, look.height);
  const { color, accent } = look;
  const bamboo = look.kind === 'bamboo';
  const roller = 6;
  const body = { top: roller, bottom: c.height - roller - 1 };
  if (bamboo) {
    // Slats side by side with nodes, tied with two cords.
    const slat = 4;
    const tones = ['#d9bd75', '#c9aa5e', '#b8984c', '#cbb067'];
    for (let y = 1; y < c.height - 1; y++) {
      for (let x = 1; x < c.width - 1; x++) {
        const n = Math.floor((x - 1) / slat);
        const at = (x - 1) % slat;
        let tone = tint(tones[n % tones.length], roundness(x - 1, c.width - 2, 0.5));
        if (at === slat - 1) tone = tint(tone, -0.35);
        if (at === 0) tone = tint(tone, 0.18);
        const node = (y + n * 5) % 22;
        if (node === 0) tone = tint(tone, -0.3);
        if (node === 1) tone = tint(tone, 0.25);
        c.set(x, y, tone);
      }
    }
    for (const y of [Math.round(c.height * 0.16), Math.round(c.height * 0.84)]) {
      for (let x = 1; x < c.width - 1; x++) {
        c.paint(x, y, tint(color, 0.2));
        c.paint(x, y + 1, (x + y) % 3 ? color : tint(color, -0.3));
        c.paint(x, y + 2, tint(color, -0.4));
      }
    }
  } else {
    // Rolled paper between two wooden rollers with knobs.
    for (let y = body.top; y <= body.bottom; y++) {
      for (let x = 3; x < c.width - 3; x++) {
        c.set(x, y, tint('#ecdcae', roundness(x - 3, c.width - 6, 0.9) + (noise(x, y, 2) < 0.05 ? -0.06 : 0)));
      }
    }
    for (const y0 of [1, c.height - roller - 1]) {
      for (let y = y0; y < y0 + roller; y++) {
        for (let x = 1; x < c.width - 1; x++) {
          const knob = x < 4 || x > c.width - 5;
          const base = knob ? accent : '#8a5a2e';
          c.set(x, y, tint(base, (y - y0) / roller < 0.4 ? 0.2 : -0.25));
        }
      }
    }
    // A ribbon tied round the paper.
    const tie = Math.round(c.height * 0.78);
    for (let x = 3; x < c.width - 3; x++) {
      c.paint(x, tie, tint(color, 0.2));
      c.paint(x, tie + 1, color);
      c.paint(x, tie + 2, tint(color, -0.35));
    }
  }
  // A paper tag for the title, hanging in the middle.
  const tagTop = bamboo ? Math.round(c.height * 0.16) + 5 : body.top + 5;
  const tagBottom = bamboo ? Math.round(c.height * 0.84) - 3 : Math.round(c.height * 0.78) - 3;
  const left = Math.max(2, Math.floor(c.width * 0.18));
  for (let y = tagTop; y <= tagBottom; y++) {
    for (let x = left; x < c.width - left; x++) {
      const edge = y === tagTop || y === tagBottom || x === left || x === c.width - left - 1;
      c.set(x, y, edge ? accent : tint('#f7ecd0', x === left + 1 ? 0.3 : 0));
    }
  }
  // Its shadow on the paper below.
  for (let x = left + 1; x < c.width - left; x++) c.paint(x, tagBottom + 1, tint(c.get(x, tagBottom + 1), -0.35));
  c.outline();
  return {
    grid: c.grid,
    area: { top: tagTop + 2, bottom: c.height - tagBottom + 1, left: left + 2, right: left + 2, light: true },
  };
}

/** The drawing of a spine, without its title. */
export function drawSpine(look: SpineLook): SpineDrawing {
  switch (look.kind) {
    case 'paper':
    case 'bamboo':
      return scroll(look);
    case 'paperback':
    case 'jacket':
      return printed(look);
    default:
      return boundBook(look);
  }
}
