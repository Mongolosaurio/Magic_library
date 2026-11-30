// Book spines drawn as pixel art, one pixel per shelf unit (like the display cases).
// The drawing also says where the title goes, so it sits between the decorations.
import type { Shape } from '../../data/types';
import { mix } from '../../paint/color';
import { gemArt, runeArt } from '../pixel';
import {
  Canvas, corners, extras, headband, leather, METAL_COLORS, noise, OUTLINE, roundness, tint,
  type SpineDrawing, type SpineLook,
} from './canvas';
import { grimoire } from './grimoire';
import { printed } from './printed';
import { scroll } from './scroll';

export type { SpineDrawing, SpineLook, TitleArea } from './canvas';

// ---------- Leather books ----------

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
  leather(c, color);
  let top = shapeTop(c, look.shape, accent);
  let bottom = c.height - 2;
  if (look.shape !== 'ornate') {
    headband(c, top, accent, color);
    top += 2;
  }
  const metal = METAL_COLORS[look.metal ?? 'gold'];
  const fittings = look.metal ? (look.fittings ?? 'corners') : undefined;
  if (fittings === 'corners' || fittings === 'both') {
    top += corners(c, metal, top, bottom + 1);
    bottom -= 5;
  }

  let reserved = pattern(c, look, top, bottom);
  // Raised ridges for that shape go in the decorated ends.
  if (look.shape === 'raised') {
    for (const y of [top + reserved.top, bottom - reserved.bottom - 3]) band(c, y, color);
    reserved = { ...reserved, top: reserved.top + 4, bottom: reserved.bottom + 4 };
  }
  top += reserved.top;
  bottom = extras(c, look, top, bottom - reserved.bottom, metal);

  if (reserved.panel) panel(c, top, bottom, color, accent);
  if (look.kind === 'worn') wear(c);
  c.outline();
  const inset = reserved.panel ? 5 : 4;
  return { grid: c.grid, area: { top: top + 2, bottom: c.height - bottom + 1, left: inset, right: inset } };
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
    case 'grimoire':
      return grimoire(look);
    default:
      return boundBook(look);
  }
}
