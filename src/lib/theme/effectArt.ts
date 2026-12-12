// Pictures of the magic effects. Each is made once for a color and size and shared by all
// books that need it; the screen only moves them or fades them.
import type { Effect } from '../data/types';
import { artUrl, blank, toArt, type Grid } from '../paint/art';
import { mix, shade } from '../paint/color';
import { pngUrl } from '../paint/canvas';
import { flameFrames } from './flameArt';
import { inkWriting } from './inkArt';
import { lightningFrames } from './lightningArt';
import { shadowFrames } from './shadowArt';
import { noise } from './spine/canvas';
import type { TitleArea } from './spine';

/** How far an effect may stick out of the book, in shelf units. */
export const SIDE = 8;
export const RISE = 12;
/** Empty rows under each picture of a strip. On a scaled shelf a sliver of the picture
 *  before can show at the top; with these rows that sliver is empty. */
export const FRAME_GAP = 2;

/** The color an effect starts with. Those left out use the book's second color. */
export const EFFECT_COLORS: Partial<Record<Effect, string>> = {
  flames: '#ff7a1a', frost: '#a8e4ff', lightning: '#ffe45c', mist: '#c9d3e6', petals: '#f4a6c0',
  bubbles: '#8fd8e8', shadow: '#2a1440', ink: '#15131a',
};

export interface EffectSize {
  width: number;
  height: number;
  area: TitleArea;
}

type Plot = (x: number, y: number) => string | undefined;

/** A picture as big as the book and what may stick out of it; `plot` counts from the book's corner. */
function around({ width, height }: EffectSize, plot: Plot): Grid {
  const grid = blank(width + SIDE * 2, height + RISE);
  grid.cells = grid.cells.map((_, i) => plot((i % grid.width) - SIDE, Math.floor(i / grid.width) - RISE) ?? '');
  return grid;
}

/** Leaves the title free, in pictures drawn over the book. */
function clearTitle(grid: Grid, { width, height, area }: EffectSize): Grid {
  for (let y = area.top; y < height - area.bottom; y++) {
    for (let x = area.left; x < width - area.right; x++) grid.cells[(y + RISE) * grid.width + x + SIDE] = '';
  }
  return grid;
}

/** Several pictures of the same size, one under the other: the screen shows one at a time. */
export function strip(frames: Grid[]): Grid {
  const { width, height } = frames[0];
  const gap: string[] = Array(width * FRAME_GAP).fill('');
  return { width, height: (height + FRAME_GAP) * frames.length, cells: frames.flatMap((frame) => [...frame.cells, ...gap]) };
}

/** Feathers of ice that grow from the corners along the edges. */
function frost(size: EffectSize, color: string): Grid {
  const { width, height } = size;
  return clearTitle(around(size, (x, y) => {
    if (x < 0 || x >= width || y < -2 || y >= height) return;
    const edge = Math.min(x, width - 1 - x);
    const end = Math.max(0, Math.min(y, height - 1 - y));
    // Thick in the corners, thin or missing in the middle of the sides.
    const cold = Math.max(0, 1 - (edge + end * 0.45) / 17);
    const needle = (x + y) % 5 === 0 || (x - y + 500) % 7 === 0;
    const rim = edge + (y < 0 ? 0 : 1) <= 1 && noise(x, y >> 2, 5) < 0.45 + cold;
    if (cold > 0.78 && noise(x, y, 6) < 0.8) return '#ffffff';
    if (needle && noise(Math.floor((x - y) / 5), Math.floor((x + y) / 5), 8) < cold * 1.7) return mix(color, '#ffffff', 0.45);
    if (rim || (end < 2 && noise(x >> 1, y, 9) < 0.6)) return color;
    return undefined;
  }), size);
}

function puff(color: string): Grid {
  const [w, h] = [34, 16];
  const grid = blank(w, h);
  grid.cells = grid.cells.map((_, i) => {
    const x = i % w;
    const y = Math.floor(i / w);
    const d = Math.min(Math.hypot((x - 10) / 10, (y - 10) / 6), Math.hypot((x - 19) / 9, (y - 8) / 8), Math.hypot((x - 26) / 8, (y - 11) / 5));
    if (d > 1 || (d > 0.7 && (x + y) % 2)) return '';
    return d < 0.45 ? mix(color, '#ffffff', 0.3) : color;
  });
  return grid;
}

function small(art: string[], colors: Record<string, string>): Grid {
  const grid = blank(art[0].length, art.length);
  grid.cells = art.flatMap((line) => [...line].map((char) => colors[char] ?? ''));
  return grid;
}

const RUNE_A = ['x...x', 'xx.xx', 'x.x.x', 'x...x', 'x...x', 'x...x', 'x...x'];
const RUNE_B = ['..x..', '.xxx.', 'x.x.x', '..x..', '..x..', '..x..', '..x..'];
const PETAL = ['.xx..', 'xwxx.', 'xxxxs', '.xxs.', '..s..'];
const BUBBLE = ['..xxx..', '.x...x.', 'x.w...x', 'x.....x', 'x.....x', '.x...x.', '..xxx..'];
const FLAKE = ['..x..', 'x.x.x', '.xwx.', 'x.x.x', '..x..'];

/** Everything the screen needs of an effect: pictures by name. */
const DRAW = {
  flames: (s: EffectSize, c: string) => {
    const { back, front } = flameFrames(s.width, s.height, SIDE, RISE, s.area, c);
    return { back: strip(back), front: strip(front) };
  },
  shadow: (s: EffectSize, c: string) => ({ front: strip(shadowFrames(s.width, s.height, SIDE, RISE, s.area, c)) }),
  frost: (s: EffectSize, c: string) => ({ frost: frost(s, c), bit: small(FLAKE, { x: mix(c, '#ffffff', 0.4), w: '#ffffff' }) }),
  lightning: (s: EffectSize, c: string) => {
    const { back, front } = lightningFrames(s.width, s.height, SIDE, RISE, s.area, c);
    return { back: strip(back), front: strip(front) };
  },
  mist: (_: EffectSize, c: string) => ({ bit: puff(c) }),
  runes: (_: EffectSize, c: string) => ({ bit: small(RUNE_A, { x: mix(c, '#ffffff', 0.35) }), other: small(RUNE_B, { x: mix(c, '#ffffff', 0.35) }) }),
  petals: (_: EffectSize, c: string) => ({ bit: small(PETAL, { x: c, w: mix(c, '#ffffff', 0.6), s: shade(c, -0.25) }) }),
  bubbles: (_: EffectSize, c: string) => ({ bit: small(BUBBLE, { x: c, w: '#ffffff' }) }),
  ink: (s: EffectSize, c: string) => {
    const { back, front } = inkWriting(s.width, s.height, SIDE, RISE, c);
    return { back: strip(back), front: strip(front.map((frame) => clearTitle(frame, s))) };
  },
} satisfies Partial<Record<Effect, (size: EffectSize, color: string) => Record<string, Grid>>>;

export type DrawnEffect = keyof typeof DRAW;
export const DRAWN_EFFECTS = Object.keys(DRAW) as DrawnEffect[];

/** The drawings of an effect, before they become pictures. */
export function drawEffect(effect: DrawnEffect, size: EffectSize, color: string): Record<string, Grid> {
  return DRAW[effect](size, color);
}

const made = new Map<string, Record<string, string>>();
const KEEP = 500;

/** The pictures of an effect, usable in CSS. */
export function effectPictures(effect: DrawnEffect, size: EffectSize, color: string): Record<string, string> {
  const { width, height, area } = size;
  const key = [effect, color, width, height, area.top, area.bottom, area.left, area.right].join();
  let pictures = made.get(key);
  if (!pictures) {
    const grids = Object.entries(drawEffect(effect, size, color));
    pictures = Object.fromEntries(grids.map(([name, grid]) => [name, pngUrl(grid) ?? artUrl(toArt(grid))]));
    made.set(key, pictures);
    if (made.size > KEEP) made.delete(made.keys().next().value!);
  }
  return pictures;
}
