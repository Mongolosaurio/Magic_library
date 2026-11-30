// Pictures of the magic effects. Each is made once for a color and size and shared by all
// books that need it; the screen only moves them or fades them.
import type { Effect } from '../data/types';
import { artUrl, blank, toArt, type Grid } from '../paint/art';
import { mix, shade } from '../paint/color';
import { pngUrl } from '../paint/canvas';
import { inkDrop, inkSweep, inkWisp } from './inkArt';
import { noise } from './spine/canvas';
import type { TitleArea } from './spine';

/** How far an effect may stick out of the book, in shelf units. */
export const SIDE = 8;
export const RISE = 12;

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

/** Tongues that rise from `base`: how high each column gets. */
const tongue = (x: number, frame: number) =>
  0.5 + 0.28 * Math.sin(x * 0.55 + frame * 2.1) + 0.22 * Math.sin(x * 1.15 - frame * 1.3);

/** Flames as separate tongues: wide at the foot, leaning, ending in a point. */
function flames(size: EffectSize, color: string, frame: number, front: boolean): Grid {
  const { width, height } = size;
  const tongues: { x: number; foot: number; high: number; half: number; lean: number }[] = [];
  const add = (x: number, foot: number, high: number, half: number, i: number) =>
    tongues.push({ x, foot, half, high: high * (0.65 + noise(i, frame, 23) * 0.35), lean: (noise(i, frame, 29) - 0.5) * 5 });
  if (front) {
    for (let x = 1, i = 0; x < width; x += 6, i++) add(x, height - 1, 13 + (i % 2) * 8, 5, i);
  } else {
    for (let x = 1, i = 0; x < width; x += 6, i++) add(x, 5, 12 + (i % 2) * 5, 4.5, i + 20);
    for (let y = height - 1, i = 0; y > 8; y -= 15, i++) {
      add(-1, y, 24, 5, i + 40);
      add(width, y - 6, 24, 5, i + 60);
    }
  }
  const grid = around(size, (x, y) => {
    let heat = 0;
    for (const { x: tx, foot, high, half, lean } of tongues) {
      const up = (foot - y) / high;
      if (up < 0 || up > 1) continue;
      const reach = half * (1 - up) ** 0.75;
      const d = Math.abs(x - tx - lean * up * up);
      if (d <= reach) heat = Math.max(heat, (1 - d / (half + 0.5)) * (1 - up * 0.75));
    }
    if (!heat) return;
    return heat > 0.72 ? mix(color, '#fff6c0', 0.8) : heat > 0.48 ? mix(color, '#ffd84a', 0.6) : heat > 0.2 ? color : shade(color, -0.3);
  });
  return front ? clearTitle(grid, size) : grid;
}

function shadowArms(size: EffectSize, color: string, frame: number, front: boolean): Grid {
  const grid = around(size, (x, y) => {
    const away = Math.max(0, -x, x - size.width + 1);
    const wave = Math.sin(y / 7 + frame * 2.4 + (x < 0 ? 0 : 2));
    if (front) {
      const reach = 7 + wave * 4;
      const inner = Math.min(x, size.width - 1 - x);
      const low = size.height - y < 6 + tongue(x, frame) * 12;
      if (inner < 0 || !(low || (inner < reach * 0.5 && (y + frame) % 13 < 8))) return;
    } else {
      const reach = y < 0 ? 4 + tongue(x, frame) * 8 + y : 4 + wave * 3.5;
      if (y < 0 ? reach < away : away > reach) return;
    }
    return (x + y) % 2 && noise(x, y, frame) < 0.35 ? shade(color, 0.25) : color;
  });
  return front ? clearTitle(grid, size) : grid;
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

/** A forked bolt down one side of the book. */
function bolt(size: EffectSize, color: string, side: number): Grid {
  const middle = new Map<number, number>();
  let x = side === 1 ? size.width + 2 : -3;
  for (let y = -RISE + 1; y < size.height; y++) {
    const turn = noise(Math.floor(y / 5), side, 17) < 0.5 ? -1 : 1;
    x += (y % 2 ? turn : 0);
    const near = side === 1 ? size.width - 1 : -5;
    x = Math.max(near, Math.min(near + 6, x));
    middle.set(y, x);
  }
  return around(size, (px, y) => {
    const at = middle.get(y);
    if (at === undefined) return;
    const d = Math.abs(px - at);
    const fork = y % 24 > 14 && px === at + (side === 1 ? -1 : 1) * ((y % 24) - 12);
    return d === 0 ? '#ffffff' : d === 1 || (fork && d < 8) ? color : undefined;
  });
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
  flames: (s: EffectSize, c: string) => ({ backA: flames(s, c, 0, false), backB: flames(s, c, 1, false), frontA: flames(s, c, 0, true), frontB: flames(s, c, 1, true) }),
  shadow: (s: EffectSize, c: string) => ({ backA: shadowArms(s, c, 0, false), backB: shadowArms(s, c, 1, false), frontA: shadowArms(s, c, 0, true), frontB: shadowArms(s, c, 1, true) }),
  frost: (s: EffectSize, c: string) => ({ frost: frost(s, c), bit: small(FLAKE, { x: mix(c, '#ffffff', 0.4), w: '#ffffff' }) }),
  lightning: (s: EffectSize, c: string) => ({ left: bolt(s, c, 0), right: bolt(s, c, 1) }),
  mist: (_: EffectSize, c: string) => ({ bit: puff(c) }),
  runes: (_: EffectSize, c: string) => ({ bit: small(RUNE_A, { x: mix(c, '#ffffff', 0.35) }), other: small(RUNE_B, { x: mix(c, '#ffffff', 0.35) }) }),
  petals: (_: EffectSize, c: string) => ({ bit: small(PETAL, { x: c, w: mix(c, '#ffffff', 0.6), s: shade(c, -0.25) }) }),
  bubbles: (_: EffectSize, c: string) => ({ bit: small(BUBBLE, { x: c, w: '#ffffff' }) }),
  ink: (s: EffectSize, c: string) => ({
    sweep: inkSweep(s.width + SIDE * 2, s.height + RISE, c),
    wisp: clearTitle(inkWisp(s.width + SIDE * 2, s.height + RISE, c), s),
    bit: inkDrop(c),
  }),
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
