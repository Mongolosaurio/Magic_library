// The lightning effect: jagged bolts that branch, strike one after another and fade.
// One strikes down the sides, one coils around the book like a serpent (in front of it,
// behind it, in front again) and one falls from above and splits over the head.
import { blank, type Grid } from '../paint/art';
import { mix, shade } from '../paint/color';
import type { Contour } from './contour';
import { noise } from './spine/canvas';
import type { TitleArea } from './spine';

type Point = [number, number];

interface Bolt {
  path: Point[];
  /** Whether each part of the path (from point i to i + 1) passes in front of the book. */
  front: (i: number, at: Point) => boolean;
  branches: { path: Point[]; front: boolean }[];
}

/** Random numbers that are the same every time for the same seed. */
function chance(seed: number) {
  let n = 0;
  return (low = 0, high = 1) => low + noise(n++, seed, 41) * (high - low);
}

/** A jagged line through the points: each stretch is broken into short zigzags. */
function jagged(points: Point[], rough: number, seed: number): Point[] {
  const rnd = chance(seed);
  const out: Point[] = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1];
    const [bx, by] = points[i];
    const length = Math.hypot(bx - ax, by - ay);
    const [nx, ny] = [-(by - ay) / length, (bx - ax) / length];
    // Uneven steps that wander to one side and snap back, with a sharp kink now and then.
    let drift = 0;
    for (let t = rnd(2, 6) / length; t < 1; t += rnd(2, 7) / length) {
      drift = drift * 0.4 + rnd(-1, 1) * rough + (rnd() < 0.15 ? rnd(-2, 2) * rough : 0);
      const push = drift * Math.min(1, t * 4, (1 - t) * 4);
      out.push([ax + (bx - ax) * t + nx * push, ay + (by - ay) * t + ny * push]);
    }
    out.push(points[i]);
  }
  return out;
}

/** Short forks that leave the bolt at some of its corners. */
function fork(path: Point[], seed: number, count: number, front: (at: Point) => boolean, outwards: (at: Point) => number): Bolt['branches'] {
  const rnd = chance(seed + 7);
  const branches: Bolt['branches'] = [];
  for (let b = 0; b < count; b++) {
    const start = path[Math.floor(((b + rnd(0.2, 0.8)) / count) * (path.length - 1))];
    const length = rnd(9, 20);
    const angle = outwards(start) * rnd(0.4, 1.1) + Math.PI / 2;
    const end: Point = [start[0] + Math.cos(angle) * length, start[1] + Math.sin(angle) * length * 0.8];
    const middle: Point = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2];
    const branch = jagged([start, middle, end], 1.6, seed + b * 13);
    branches.push({ path: branch, front: front(end) });
    // Some forks fork again, shorter.
    if (rnd() < 0.6) {
      const from = branch[Math.floor(branch.length * rnd(0.3, 0.7))];
      const twig: Point = [from[0] + (end[0] - start[0]) * 0.5 + rnd(-4, 4), from[1] + rnd(3, 8)];
      branches.push({ path: jagged([from, twig], 1.2, seed + b * 17), front: front(twig) });
    }
  }
  return branches;
}

/** The three bolts, in the picture's own pixels (the book starts at `side`, `rise`). */
function bolts(w: number, h: number, side: number, rise: number, contour: Contour): Bolt[] {
  const W = w + side * 2;
  const H = h + rise;
  const onBook = ([x, y]: Point) => contour.inside(Math.round(x) - side, Math.round(y) - rise);
  /** A bolt drawn for a full rectangle, brought to the outline of this book. */
  const close = (path: Point[]) => path.map(([x, y]): Point => [contour.hug(x - side, y - rise) + side, y]);
  const away = ([x]: Point) => (x < W / 2 ? 1 : -1) * 0.9;
  // 1. Down both sides of the book, with forks that reach over its edges.
  const left = close(jagged([[side - 4, 0], [side - 2, H * 0.35], [side - 5, H * 0.7], [side - 1, H - 2]], 3.5, 1));
  const right = close(jagged([[W - side + 3, rise * 0.4], [W - side + 1, H * 0.5], [W - side + 4, H - 6]], 3.5, 2));
  const sides: Bolt = {
    path: left,
    front: () => false,
    branches: [
      ...fork(left, 3, 4, onBook, () => -0.9),
      ...fork(right, 4, 3, onBook, () => 0.9),
      { path: right, front: false },
    ],
  };
  // 2. A serpent that coils around the book: across the front, behind it, across again.
  const coil: Point[] = [
    [side + w * 0.25, 0], [side - 4, rise + h * 0.12], [side + w + 3, rise + h * 0.38],
    [side - 4, rise + h * 0.6], [side + w + 3, rise + h * 0.84], [side + w * 0.6, H - 1],
  ];
  const serpent = close(jagged(coil, 3, 5));
  const turn = (y: number) => coil.findIndex(([, cy], i) => i > 0 && y <= cy) - 1;
  const coiled: Bolt = {
    path: serpent,
    // The stretches going left to right pass in front; the others go behind.
    front: (_, [, y]) => turn(y) % 2 === 1 || turn(y) === coil.length - 2,
    branches: fork(serpent, 6, 5, onBook, away),
  };
  // 3. From above onto the head of the book, splitting down both corners.
  const top = jagged([[side + w * 0.55, 0], [side + w * 0.45, rise - 2 + contour.head(w * 0.45)]], 2, 8);
  const head = top.at(-1)!;
  const splitLeft = close(jagged([head, [side - 2, rise + 4], [side - 4, rise + h * 0.3]], 1.8, 9));
  const splitRight = close(jagged([head, [side + w + 1, rise + 3], [side + w + 3, rise + h * 0.25]], 1.8, 10));
  const above: Bolt = {
    path: top,
    front: () => false,
    branches: [
      { path: splitLeft, front: false },
      { path: splitRight, front: false },
      ...fork(splitLeft, 11, 2, onBook, () => -0.6),
      ...fork(splitRight, 12, 2, onBook, () => 0.6),
    ],
  };
  return [sides, coiled, above];
}

/** Draws a line of points: a white-hot core with a colored glow, or a thin colored branch. */
function trace(grid: Grid, path: Point[], core: string, glow: string | undefined): void {
  const put = (x: number, y: number, color: string, over: boolean) => {
    if (x < 0 || y < 0 || x >= grid.width || y >= grid.height) return;
    const i = y * grid.width + x;
    if (over || !grid.cells[i]) grid.cells[i] = color;
  };
  for (let i = 1; i < path.length; i++) {
    const [ax, ay] = path[i - 1];
    const [bx, by] = path[i];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))));
    for (let s = 0; s <= steps; s++) {
      const x = Math.round(ax + ((bx - ax) * s) / steps);
      const y = Math.round(ay + ((by - ay) * s) / steps);
      put(x, y, core, true);
      if (glow) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) put(x + dx, y + dy, glow, false);
    }
  }
}

/**
 * Every picture of a turn, behind and in front of the book. Over the title the bolts
 * are see-through: every other pixel is left out.
 */
export function lightningFrames(w: number, h: number, side: number, rise: number, area: TitleArea, contour: Contour, color: string): { back: Grid[]; front: Grid[] } {
  const W = w + side * 2;
  const H = h + rise;
  const bright = { core: '#ffffff', glow: color, branch: mix(color, '#ffffff', 0.45) };
  const dim = { core: mix(color, '#ffffff', 0.3), glow: shade(color, -0.35), branch: shade(color, -0.2) };
  const draw = (bolt: Bolt, tone: typeof bright) => {
    const layers = { back: blank(W, H), front: blank(W, H) };
    // The main bolt is split into stretches, so each can be in front or behind.
    for (let i = 1; i < bolt.path.length; i++) {
      const stretch = [bolt.path[i - 1], bolt.path[i]];
      trace(bolt.front(i - 1, bolt.path[i]) ? layers.front : layers.back, stretch, tone.core, tone.glow);
    }
    for (const b of bolt.branches) trace(b.front ? layers.front : layers.back, b.path, tone.branch, b.path.length > 6 ? shade(tone.glow, -0.2) : undefined);
    for (let y = area.top; y < h - area.bottom; y++) {
      for (let x = area.left; x < w - area.right; x++) if ((x + y) % 2) layers.front.cells[(y + rise) * W + x + side] = '';
    }
    return layers;
  };
  type Layers = ReturnType<typeof draw>;
  /** The same picture with only the points that `keep` chooses. */
  const only = ({ back, front }: Layers, keep: (x: number, y: number) => boolean): Layers => {
    const some = (grid: Grid) => ({ ...grid, cells: grid.cells.map((cell, i) => (keep(i % W, Math.floor(i / W)) ? cell : '')) });
    return { back: some(back), front: some(front) };
  };
  /** One strike: it runs down, flashes, dims, breaks up into sparks and leaves the dark. */
  const strike = (bolt: Bolt): Layers[] => {
    const [full, weak] = [draw(bolt, bright), draw(bolt, dim)];
    const falling = [0.3, 0.65].map((part) => only(full, (_, y) => y < H * part));
    const dying = [0.75, 0.5, 0.28, 0.1].map((left) => only(weak, (x, y) => noise(x, y, 43) < left));
    const dark = only(weak, () => false);
    return [...falling, full, full, full, weak, weak, ...dying, dark];
  };
  const [sides, coiled, above] = bolts(w, h, side, rise, contour);
  const strikes = [sides, coiled, above].flatMap(strike);
  // It starts at the first flash, which is also the still picture.
  const frames = [...strikes.slice(2), ...strikes.slice(0, 2)];
  return { back: frames.map((f) => f.back), front: frames.map((f) => f.front) };
}
