// Pictures of the magic effects. Each is made once for a color and size and shared by all
// books that need it; the screen only moves them or fades them.
import type { Effect } from '../data/types';
import { artUrl, blank, toArt, type Grid } from '../paint/art';
import { mix, shade } from '../paint/color';
import { pngUrl } from '../paint/canvas';
import { circleFrames } from './circleArt';
import { contourOf, wayAround } from './contour';
import { butterflyFrames, fireflyFrames } from './creaturesArt';
import { drawAway } from './drawAway';
import { makeFilm, type FilmLabel } from './film';
import { flameFrames } from './flameArt';
import { galaxyFrames } from './galaxyArt';
import { glowPictures } from './glowArt';
import { inkCharacters, inkSeal } from './inkArt';
import { lightningFrames } from './lightningArt';
import { shadowFrames } from './shadowArt';
import { currentFrames, glitchFrames, hologramFrames } from './techArt';
import { noise } from './spine/canvas';
import type { TitleArea } from './spine';
import { vineFrames } from './vinesArt';
import { wispFrames } from './wispsArt';

/** How far an effect may stick out of the book, in shelf units. */
export const SIDE = 8;
export const RISE = 12;

/** The color an effect starts with. Those left out use the book's second color. */
export const EFFECT_COLORS: Partial<Record<Effect, string>> = {
  flames: '#ff7a1a', frost: '#a8e4ff', lightning: '#ffe45c', mist: '#c9d3e6', petals: '#f4a6c0',
  bubbles: '#8fd8e8', shadow: '#2a1440', ink: '#15131a', galaxy: '#7a48e0', circle: '#3fb6f5',
  vines: '#4f9e36', wisps: '#4fdcb4',
  fireflies: '#d8f25a', butterflies: '#4aa8f0', hologram: '#38d6ff', glitch: '#b45cff', current: '#3dffb0',
};

export interface EffectSize {
  width: number;
  height: number;
  area: TitleArea;
  /** Which points of the spine are drawn (see contour.ts). Left out for a full rectangle. */
  outline?: string;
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

/** Both layers of a film, with the title left free in the front one. */
const freeTitle = ({ back, front }: { back: Grid[]; front: Grid[] }, size: EffectSize) =>
  ({ back, front: front.map((frame) => clearTitle(frame, size)) });

/** Feathers of ice that grow from the corners along the edges. */
function frost(size: EffectSize, color: string): Grid {
  const { width, height } = size;
  const { left, right, top, bottom } = contourOf(size);
  return clearTitle(around(size, (x, y) => {
    // A cap of ice lies over the head, and it goes no further than the outline of the book.
    if (x < 0 || x >= width || y < top[x] - 2 || y > bottom[x]) return;
    const over = y < top[x];
    const spare = over ? 1 : 0;
    if (y >= 0 && (x < left[y] - spare || x > right[y] + spare)) return;
    const edge = over ? Math.min(x, width - 1 - x) : Math.min(x - left[y], right[y] - x);
    const end = Math.max(0, Math.min(y - top[x], bottom[x] - y));
    // Thick in the corners, thin or missing in the middle of the sides.
    const cold = Math.max(0, 1 - (edge + end * 0.45) / 17);
    const needle = (x + y) % 5 === 0 || (x - y + 500) % 7 === 0;
    const rim = edge + (over ? 0 : 1) <= 1 && noise(x, y >> 2, 5) < 0.45 + cold;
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

/** Everything the screen needs of an effect: pictures by name, and how to play them if they are a film. */
export interface Drawing<Picture> {
  pictures: Record<string, Picture>;
  film?: FilmLabel;
  /** The way around the book, for what circles it: a line for CSS `path()`. */
  way?: string;
}

/** The way of the middle of a rune: over the edge of the book, and never into the shelf below. */
function runeWay(size: EffectSize): string {
  const points = wayAround(contourOf(size)).filter((_, i) => i % 2 === 0);
  return `M${points.map(([x, y]) => `${(x + 0.5).toFixed(1)} ${Math.min(size.height - 5.5, y + 1.5).toFixed(1)}`).join('L')}Z`;
}

const DRAW = {
  glow: (s: EffectSize, c: string) => ({ pictures: { ...glowPictures(s.width, s.height, contourOf(s), c) } }),
  flames: (s: EffectSize, c: string) => makeFilm(flameFrames(s.width, s.height, SIDE, RISE, s.area, contourOf(s), c), 0.9),
  shadow: (s: EffectSize, c: string) => makeFilm({ front: shadowFrames(s.width, s.height, SIDE, RISE, s.area, contourOf(s), c) }, 3.6),
  frost: (s: EffectSize, c: string) => ({ pictures: { frost: frost(s, c), bit: small(FLAKE, { x: mix(c, '#ffffff', 0.4), w: '#ffffff' }) } }),
  // Three strikes, one after another.
  lightning: (s: EffectSize, c: string) => makeFilm(lightningFrames(s.width, s.height, SIDE, RISE, s.area, contourOf(s), c), 2.6),
  mist: (_: EffectSize, c: string) => ({ pictures: { bit: puff(c) } }),
  runes: (s: EffectSize, c: string) => ({ way: runeWay(s), pictures: { bit: small(RUNE_A, { x: mix(c, '#ffffff', 0.35) }), other: small(RUNE_B, { x: mix(c, '#ffffff', 0.35) }) } }),
  petals: (_: EffectSize, c: string) => ({ pictures: { bit: small(PETAL, { x: c, w: mix(c, '#ffffff', 0.6), s: shade(c, -0.25) }) } }),
  bubbles: (_: EffectSize, c: string) => ({ pictures: { bit: small(BUBBLE, { x: c, w: '#ffffff' }) } }),
  // The same for books of any size: the screen spreads the characters over each one.
  ink: (_: EffectSize, c: string) => {
    const { pictures, film } = makeFilm(Object.fromEntries(inkCharacters(c).map((frames, i) => [`character${i}`, frames])), 3);
    return { pictures: { ...pictures, seal: inkSeal() }, film };
  },
  galaxy: (s: EffectSize, c: string) => makeFilm(freeTitle(galaxyFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 2.8),
  circle: (s: EffectSize, c: string) => makeFilm(freeTitle(circleFrames(s.width, s.height, SIDE, RISE, c), s), 2.4),
  vines: (s: EffectSize, c: string) => makeFilm(freeTitle(vineFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 6),
  wisps: (s: EffectSize, c: string) => makeFilm(wispFrames(s.width, s.height, SIDE, RISE, s.area, contourOf(s), c), 3.2),
  fireflies: (s: EffectSize, c: string) => makeFilm(freeTitle(fireflyFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 3.2),
  butterflies: (s: EffectSize, c: string) => makeFilm(freeTitle(butterflyFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 4),
  hologram: (s: EffectSize, c: string) => makeFilm(freeTitle(hologramFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 3),
  glitch: (s: EffectSize, c: string) => makeFilm(freeTitle(glitchFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 2),
  current: (s: EffectSize, c: string) => makeFilm(freeTitle(currentFrames(s.width, s.height, SIDE, RISE, contourOf(s), c), s), 2.4),
} satisfies Partial<Record<Effect, (size: EffectSize, color: string) => Drawing<Grid>>>;

export type DrawnEffect = keyof typeof DRAW;
export const DRAWN_EFFECTS = Object.keys(DRAW) as DrawnEffect[];

/** The drawings of an effect, before they become pictures. */
export function drawEffect(effect: DrawnEffect, size: EffectSize, color: string): Drawing<Grid> {
  return DRAW[effect](size, color);
}

/** What has to be drawn. */
export interface EffectOrder {
  effect: DrawnEffect;
  size: EffectSize;
  color: string;
}

const made = new Map<string, Drawing<string>>();
const KEEP = 500;

const waiting = new Map<string, Promise<Drawing<string>>>();

/** Draws an effect here and now. The page waits meanwhile: only for browsers without the worker. */
function drawHere({ effect, size, color }: EffectOrder): Drawing<string> {
  const { pictures, ...how } = drawEffect(effect, size, color);
  const urls = Object.fromEntries(Object.entries(pictures).map(([name, grid]) => [name, pngUrl(grid) ?? artUrl(toArt(grid))]));
  return { pictures: urls, ...how };
}

/**
 * The pictures of an effect, usable in CSS. If they are already made they come at once;
 * if not, a promise of them, because they are drawn in the background (see effectWorker.ts).
 */
export function effectPictures(effect: DrawnEffect, size: EffectSize, color: string): Drawing<string> | Promise<Drawing<string>> {
  const { width, height, area, outline } = size;
  const key = [effect, color, width, height, area.top, area.bottom, area.left, area.right, outline].join();
  const ready = made.get(key) ?? waiting.get(key);
  if (ready) return ready;
  // A plain copy: what the screen gives may not travel to the worker.
  const { top, bottom, left, right } = area;
  const order: EffectOrder = { effect, size: { width, height, area: { top, bottom, left, right }, outline }, color };
  const soon = drawAway(order)
    .catch(() => drawHere(order))
    .then((drawing) => {
      waiting.delete(key);
      made.set(key, drawing);
      if (made.size > KEEP) made.delete(made.keys().next().value!);
      return drawing;
    });
  waiting.set(key, soon);
  return soon;
}
