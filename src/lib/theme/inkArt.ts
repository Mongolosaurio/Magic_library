// The ink effect: Chinese brush calligraphy written one stroke at a time by an invisible
// brush, then signed with a red seal. It uses the classic kinds of strokes (dot,
// horizontal, vertical, sweeps, hook), but they never form a real character.
import { blank, type Grid } from '../paint/art';
import { mix } from '../paint/color';
import { noise } from './spine/canvas';
import { readableOn } from './spines';

type Point = [number, number];

/** How many pictures the writing takes. One more, the first, shows it finished. */
export const INK_STEPS = 20;

/** A smooth curve through four points (Bézier), at `t` from 0 to 1. */
function curve([a, b, c, d]: Point[], t: number): Point {
  const at = (i: 0 | 1) =>
    (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i];
  return [at(0), at(1)];
}

/** How long a curve is, measured along it. */
function lengthOf(path: Point[]): number {
  let total = 0;
  let last = curve(path, 0);
  for (let s = 1; s <= 40; s++) {
    const next = curve(path, s / 40);
    total += Math.hypot(next[0] - last[0], next[1] - last[1]);
    last = next;
  }
  return total;
}

/**
 * How thick each kind of stroke is along its way (`t` from 0 to 1), as a part of the
 * brush's full width. These are the shapes of the classic strokes of Chinese writing.
 */
const SHAPES = {
  /** 点 A dot: a teardrop, pressed and lifted. */
  dot: (t: number) => Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.9)) * 1.1,
  /** 横 A horizontal: pressed at the start, thin in the middle, pressed again at the end. */
  across: (t: number) => (t < 0.12 ? 1.1 : t > 0.82 ? 0.6 + (t - 0.82) * 2.8 : 0.6),
  /** 竖 A vertical that ends in a needle point. */
  needle: (t: number) => (t < 0.08 ? 1.15 : t < 0.65 ? 0.8 : 0.8 * (1 - (t - 0.65) / 0.35) ** 0.8),
  /** 撇 A sweep down to the left that thins to a sharp tail. */
  left: (t: number) => (t < 0.1 ? 1.1 : 1 - 0.95 * ((t - 0.1) / 0.9) ** 0.9),
  /** 竖 The body of a vertical, pressed at its head, ready to turn into a hook. */
  body: (t: number) => (t < 0.1 ? 1.15 : 0.8 + (t > 0.85 ? (t - 0.85) * 1.5 : 0)),
  /** 钩 A hook: a quick flick out of a pressed corner. */
  hook: (t: number) => 1 - t * 0.95,
  /** 捺 A sweep to the right: starts thin, swells, and ends in a flat, sharp foot. */
  right: (t: number) => (t < 0.8 ? 0.3 + t * 1.1 : 1.18 * (1 - (t - 0.8) / 0.2) ** 0.7),
};

function dot(grid: Grid, x: number, y: number, color: string): void {
  const cx = Math.round(x);
  const cy = Math.round(y);
  if (cx >= 0 && cy >= 0 && cx < grid.width && cy < grid.height) grid.cells[cy * grid.width + cx] = color;
}

/**
 * One stroke of the brush, from `from` to `until` (parts of the whole stroke, 0 to 1).
 * Thickness and dryness depend on the place in the whole stroke, so a stroke painted
 * in pieces looks the same as one painted at once.
 */
function stroke(grid: Grid, line: Line, color: string, from: number, until: number): void {
  const { path, thick, dryFrom, shape } = line;
  const soft = mix(color, '#8a8478', 0.4);
  const steps = 600;
  for (let s = Math.floor(from * steps); s <= until * steps; s++) {
    const t = s / steps;
    const [x, y] = curve(path, t);
    const [nx, ny] = curve(path, Math.min(1, t + 0.01));
    const [px, py] = curve(path, Math.max(0, t - 0.01));
    const length = Math.hypot(nx - px, ny - py) || 1;
    const side: Point = [-(ny - py) / length, (nx - px) / length];
    const half = Math.max(0.5, (thick / 2) * SHAPES[shape](t));
    const dry = t < dryFrom ? 0 : (t - dryFrom) / (1 - dryFrom);
    for (let off = -half; off <= half; off += 0.4) {
      // Each hair of the brush runs out of ink at its own moment, and may catch again.
      const hair = noise(Math.round((off / half) * 3), 0, 7) * 0.7 + noise(Math.round((off / half) * 3), Math.floor(t * 14), 8) * 0.3;
      if (hair < dry * 0.8) continue;
      dot(grid, x + side[0] * off, y + side[1] * off, hair < dry * 0.8 + 0.12 && dry ? soft : color);
    }
  }
}

/** The tip of the brush where it is now: a little fuller, wet ink. */
function tip(grid: Grid, line: Line, t: number, color: string): void {
  const [x, y] = curve(line.path, t);
  const r = Math.max(1, (line.thick / 2) * SHAPES[line.shape](t) * 0.85);
  for (let dy = -r; dy <= r; dy++) {
    for (let dx = -r; dx <= r; dx++) if (Math.hypot(dx, dy) <= r) dot(grid, x + dx, y + dy, color);
  }
}

/** Diluted ink that bleeds around the strokes, so dark ink is seen on a dark shelf. */
function edge(grid: Grid, color: string): void {
  if (readableOn(color) !== '#ffffff') return;
  const { width, height, cells } = grid;
  const drawn = cells.map(Boolean);
  const wash = mix(color, '#cfc4ae', 0.62);
  for (let i = 0; i < cells.length; i++) {
    if (drawn[i]) continue;
    const x = i % width;
    const y = Math.floor(i / width);
    let near = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const inside = x + dx >= 0 && x + dx < width && y + dy >= 0 && y + dy < height;
      if (inside && drawn[(y + dy) * width + x + dx]) near++;
    }
    if (near && noise(x, y, 19) < 0.8) cells[i] = wash;
  }
}

/** A drop of ink that has spread on the paper, with an uneven rim. */
function drop(grid: Grid, [cx, cy]: Point, color: string): void {
  for (let y = -5; y <= 5; y++) {
    for (let x = -5; x <= 5; x++) {
      const angle = Math.round((Math.atan2(y, x) / Math.PI) * 5);
      if (Math.hypot(x, y) < 2.4 + noise(angle, 2, 13) * 1.4) dot(grid, cx + x, cy + y, color);
    }
  }
}

interface Line {
  path: Point[];
  shape: keyof typeof SHAPES;
  thick: number;
  /** Where the brush starts to run dry (0 to 1). */
  dryFrom: number;
  /** Behind the book or in front of it. */
  front: boolean;
  /** Specks thrown when the brush leaves the paper, and drops of ink, by the end of the stroke. */
  specks?: Point[];
  drops?: Point[];
}

/**
 * The strokes, in the order they are written. `w` and `h` are the book; the picture is
 * `side` wider on each side and `rise` taller above it.
 */
function lines(w: number, h: number, side: number, rise: number): Line[] {
  const W = w + side * 2;
  const H = h + rise;
  const left = side;
  const right = side + w;
  const thick = Math.min(8, Math.max(5, w / 5));
  // In the traditional order: from the top down and from left to right.
  return [
    // 横 A horizontal across the top, rising a little to the right.
    { shape: 'across', path: [[9, 8], [W * 0.4, 7], [W * 0.7, 6], [W - 4, 5.5]], thick, dryFrom: 0.6, front: false },
    // 竖 A vertical down the left side, ending in a needle point.
    { shape: 'needle', path: [[4, 11], [4.5, rise + h * 0.25], [3.5, rise + h * 0.5], [4, rise + h * 0.74]], thick, dryFrom: 0.5, front: false },
    // 撇 A sweep from the top right corner down to the left, over the head of the book.
    {
      shape: 'left', path: [[right - 1, rise], [right - 3, rise + 4], [left + w * 0.6, rise + 7], [left + w * 0.25, rise + 9]], thick, dryFrom: 0.45, front: true,
      specks: [[left + w * 0.15, rise + 10]],
    },
    // 竖钩 A vertical down the right side that turns into a hook.
    { shape: 'body', path: [[W - 4, rise + 8], [W - 3.5, rise + h * 0.25], [W - 4.5, rise + h * 0.45], [W - 4, rise + h * 0.62]], thick, dryFrom: 1, front: true },
    { shape: 'hook', path: [[W - 4, rise + h * 0.62], [W - 5, rise + h * 0.63], [W - 7, rise + h * 0.62], [W - 10, rise + h * 0.58]], thick, dryFrom: 0.5, front: true },
    // 点 A dot beside the hook, a little lower: pressed in and lifted.
    { shape: 'dot', path: [[W - 6, rise + h * 0.7], [W - 5, rise + h * 0.71], [W - 4, rise + h * 0.72], [W - 3, rise + h * 0.74]], thick: thick + 1, dryFrom: 1, front: true },
    // 捺 A sweep along the foot to the right, with its flat, sharp foot.
    {
      shape: 'right', path: [[left - 5, H - 15], [left + w * 0.3, H - 12], [left + w * 0.7, H - 5], [W - 1, H - 4]], thick: thick + 1, dryFrom: 0.55, front: true,
      specks: [[W - 3, H - 8]],
      drops: [[left + w * 0.2, H - 4]],
    },
  ];
}

/**
 * The red seal (印章) that signs the writing: a little square stamp with a pattern cut
 * into it. Always red, whatever the color of the ink. Its pattern means nothing.
 */
const SEAL = ['RRRRRRR', 'RwwwwwR', 'RRRRRwR', 'RwwwRwR', 'RwRRRwR', 'RwwwwwR', 'RRRRRRR'];

function seal(grid: Grid, x: number, y: number): void {
  const colors: Record<string, string> = { R: '#b3261e', w: '#f1dcc0' };
  SEAL.forEach((row, sy) => [...row].forEach((c, sx) => {
    // The stamp did not press evenly: a few pixels of the edge are missing or paler.
    const worn = noise(sx, sy, 37);
    const edge = sx === 0 || sy === 0 || sx === row.length - 1 || sy === SEAL.length - 1;
    if (edge && worn < 0.12) return;
    dot(grid, x + sx, y + sy, edge && worn < 0.3 ? '#8f1d17' : colors[c]);
  }));
}

function specks(grid: Grid, spots: Point[], color: string): void {
  for (const [x, y] of spots) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) dot(grid, x + dx, y + dy, color);
}

/** The ends of the strokes: specks and drops. */
function ends(grid: Grid, line: Line, color: string): void {
  specks(grid, line.specks ?? [], color);
  for (const at of line.drops ?? []) drop(grid, at, color);
}

/**
 * The writing, as pictures behind and in front of the book: first the finished writing,
 * then `INK_STEPS` pictures of the brush at work, the last one adding the seal. The brush moves at the same speed in
 * every stroke, so long strokes take more pictures.
 */
export function inkWriting(w: number, h: number, side: number, rise: number, color: string): { back: Grid[]; front: Grid[] } {
  const all = lines(w, h, side, rise);
  const lengths = all.map((line) => lengthOf(line.path));
  const total = lengths.reduce((a, b) => a + b, 0);
  const layers = { back: blank(w + side * 2, h + rise), front: blank(w + side * 2, h + rise) };
  const back: Grid[] = [];
  const front: Grid[] = [];
  /** How far each stroke has been painted already (0 to 1). */
  const done = all.map(() => 0);
  for (let step = 1; step <= INK_STEPS; step++) {
    let reach = Math.min(1, step / (INK_STEPS - 1)) * total;
    let brush: { line: Line; t: number } | undefined;
    all.forEach((line, i) => {
      const until = Math.max(0, Math.min(1, reach / lengths[i]));
      reach -= lengths[i];
      if (until <= done[i]) return;
      const layer = line.front ? layers.front : layers.back;
      stroke(layer, line, color, done[i], until);
      if (until === 1) ends(layer, line, color);
      else brush = { line, t: until };
      done[i] = until;
    });
    // When the writing is done, it is signed with the seal, low on the left side.
    if (step === INK_STEPS) seal(layers.front, 0, Math.round(rise + h * 0.8));
    const pictures = { back: { ...layers.back, cells: [...layers.back.cells] }, front: { ...layers.front, cells: [...layers.front.cells] } };
    if (brush) tip(brush.line.front ? pictures.front : pictures.back, brush.line, brush.t, color);
    edge(pictures.back, color);
    edge(pictures.front, color);
    back.push(pictures.back);
    front.push(pictures.front);
  }
  // The finished writing comes first: it is what shows when nothing moves.
  return { back: [back.at(-1)!, ...back], front: [front.at(-1)!, ...front] };
}
