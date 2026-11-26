// The paint tools. They never change a grid: they return a new one.
import type { Grid } from './art';

export interface Point {
  x: number;
  y: number;
}

const inside = (grid: Grid, { x, y }: Point) =>
  x >= 0 && y >= 0 && x < grid.width && y < grid.height;

export function colorAt(grid: Grid, point: Point): string {
  return inside(grid, point) ? grid.cells[point.y * grid.width + point.x] : '';
}

/** Colors some pixels. With `mirror`, also the same ones on the other half. */
export function paint(grid: Grid, points: Point[], color: string, mirror = false): Grid {
  const cells = [...grid.cells];
  for (const point of points) {
    const both = mirror ? [point, { x: grid.width - 1 - point.x, y: point.y }] : [point];
    for (const each of both) {
      if (inside(grid, each)) cells[each.y * grid.width + each.x] = color;
    }
  }
  return { ...grid, cells };
}

/** The pixels of a straight line (Bresenham's method). */
export function line(from: Point, to: Point): Point[] {
  const dx = Math.abs(to.x - from.x);
  const dy = -Math.abs(to.y - from.y);
  const stepX = from.x < to.x ? 1 : -1;
  const stepY = from.y < to.y ? 1 : -1;
  const points: Point[] = [];
  let { x, y } = from;
  let error = dx + dy;
  for (;;) {
    points.push({ x, y });
    if (x === to.x && y === to.y) return points;
    const twice = 2 * error;
    if (twice >= dy) {
      error += dy;
      x += stepX;
    }
    if (twice <= dx) {
      error += dx;
      y += stepY;
    }
  }
}

/** The pixels of the outline of a rectangle with those two corners. */
export function rectangle(a: Point, b: Point): Point[] {
  const c = { x: b.x, y: a.y };
  const d = { x: a.x, y: b.y };
  return [...line(a, c), ...line(c, b), ...line(b, d), ...line(d, a)];
}

/** The paint bucket: the touching pixels that share the color of the starting one. */
export function fill(grid: Grid, start: Point, color: string, mirror = false): Grid {
  if (!inside(grid, start)) return grid;
  const target = colorAt(grid, start);
  const found: Point[] = [];
  const seen = new Set<number>();
  const pending = [start];
  while (pending.length) {
    const point = pending.pop()!;
    const index = point.y * grid.width + point.x;
    if (!inside(grid, point) || seen.has(index) || grid.cells[index] !== target) continue;
    seen.add(index);
    found.push(point);
    const { x, y } = point;
    pending.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
  }
  return paint(grid, found, color, mirror);
}

// ---------- Undo and redo ----------

export interface History<T> {
  past: T[];
  present: T;
  future: T[];
}

const LIMIT = 60;

export const startHistory = <T>(present: T): History<T> => ({ past: [], present, future: [] });

export function change<T>(history: History<T>, next: T): History<T> {
  return { past: [...history.past, history.present].slice(-LIMIT), present: next, future: [] };
}

export function undo<T>(history: History<T>): History<T> {
  if (!history.past.length) return history;
  return {
    past: history.past.slice(0, -1),
    present: history.past.at(-1)!,
    future: [history.present, ...history.future],
  };
}

export function redo<T>(history: History<T>): History<T> {
  if (!history.future.length) return history;
  return {
    past: [...history.past, history.present],
    present: history.future[0],
    future: history.future.slice(1),
  };
}
