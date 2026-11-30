// The brush strokes of the ink effect. They are abstract: never real characters.
import { blank, type Grid } from '../paint/art';
import { mix } from '../paint/color';
import { noise } from './spine/canvas';
import { readableOn } from './spines';

type Point = [number, number];

/** A smooth curve through four points (Bézier), at `t` from 0 to 1. */
function curve([a, b, c, d]: Point[], t: number): Point {
  const at = (i: 0 | 1) =>
    (1 - t) ** 3 * a[i] + 3 * (1 - t) ** 2 * t * b[i] + 3 * (1 - t) * t * t * c[i] + t ** 3 * d[i];
  return [at(0), at(1)];
}

/**
 * One stroke of the brush. It presses (thick) at the start and lifts towards the end:
 * thinner, and dry, so the hairs leave long streaks along the way.
 */
function stroke(grid: Grid, path: Point[], thick: number, color: string, dryFrom = 0.45): void {
  const soft = mix(color, '#8a8478', 0.4);
  const steps = 600;
  for (let s = 0; s <= steps; s++) {
    const t = s / steps;
    const [x, y] = curve(path, t);
    const [nx, ny] = curve(path, Math.min(1, t + 0.01));
    const [px, py] = curve(path, Math.max(0, t - 0.01));
    const length = Math.hypot(nx - px, ny - py) || 1;
    const side: Point = [-(ny - py) / length, (nx - px) / length];
    const press = t < 0.1 ? 0.45 + t * 5.5 : 1 - 0.6 * ((t - 0.1) / 0.9) ** 1.4;
    const half = Math.max(0.5, (thick / 2) * press);
    const dry = t < dryFrom ? 0 : (t - dryFrom) / (1 - dryFrom);
    for (let off = -half; off <= half; off += 0.4) {
      // Each hair of the brush runs out of ink at its own moment, and may catch again.
      const hair = noise(Math.round((off / half) * 3), 0, 7) * 0.7 + noise(Math.round((off / half) * 3), Math.floor(t * 14), 8) * 0.3;
      if (hair < dry * 0.8) continue;
      const cx = Math.round(x + side[0] * off);
      const cy = Math.round(y + side[1] * off);
      if (cx < 0 || cy < 0 || cx >= grid.width || cy >= grid.height) continue;
      grid.cells[cy * grid.width + cx] = hair < dry * 0.8 + 0.12 && dry ? soft : color;
    }
  }
}

/** Diluted ink that bleeds around the stroke, so dark ink is seen on a dark shelf. */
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

/** A few specks thrown by the brush. */
function specks(grid: Grid, spots: Point[], color: string): void {
  for (const [x, y] of spots) {
    const i = Math.round(y) * grid.width + Math.round(x);
    if (i >= 0 && i + grid.width + 1 < grid.cells.length) for (const at of [i, i + 1, i + grid.width]) grid.cells[at] = color;
  }
}

/** The big stroke: up the left side of the book, over it and down its right side. */
export function inkSweep(width: number, height: number, color: string): Grid {
  const grid = blank(width, height);
  // Two parts of one movement; the second continues where the brush is lifting.
  stroke(grid, [[7, height * 0.62], [2, height * 0.4], [2, height * 0.1], [width * 0.42, 6]], 7, color, 0.75);
  stroke(grid, [[width * 0.2, 9], [width * 0.5, 2], [width - 2, 2], [width - 4, height * 0.5]], 9, color, 0.35);
  specks(grid, [[width - 5, 4], [width - 9, 1], [width - 2, height * 0.58]], color);
  edge(grid, color);
  return grid;
}

/** The thin wisp that crosses the front, from the lower left to the right edge. */
export function inkWisp(width: number, height: number, color: string): Grid {
  const grid = blank(width, height);
  stroke(grid, [[2, height - 13], [width * 0.25, height + 2], [width * 0.65, height - 3], [width - 2, height - 20]], 6, color, 0.4);
  specks(grid, [[width - 4, height - 25], [4, height - 18]], color);
  edge(grid, color);
  return grid;
}

/** A drop of ink that has spread on the paper, with an uneven rim. */
export function inkDrop(color: string): Grid {
  const size = 11;
  const grid = blank(size, size);
  grid.cells = grid.cells.map((_, i) => {
    const x = (i % size) - 5;
    const y = Math.floor(i / size) - 5;
    const angle = Math.round((Math.atan2(y, x) / Math.PI) * 5);
    return Math.hypot(x, y) < 3 + noise(angle, 2, 13) * 1.6 ? color : '';
  });
  edge(grid, color);
  return grid;
}
