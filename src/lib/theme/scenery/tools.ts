// Tools shared by the landscapes. They paint numbers (see `pixelNumber`) straight into the
// pixels of a canvas, because a window has half a million of them.
import type { Grid } from '../../paint/art';
import { pixelNumber } from '../../paint/canvas';
import { noise } from '../room/projection';

export interface Sheet {
  width: number;
  height: number;
  pixels: Uint32Array;
}
export type Spot = [x: number, y: number];
/** The color of a pixel, or 0 to leave what is there. */
export type Fill = (x: number, y: number) => number;

/** Order in which the pixels of a 4 x 4 square change, to blend two colors with dots. */
const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);
export const dot = (x: number, y: number) => DOTS[(y & 3) * 4 + (x & 3)];

/** Soft random hills between 0 and 1, `size` pixels wide. */
export function soft(x: number, y: number, size: number): number {
  const [left, top] = [Math.floor(x / size), Math.floor(y / size)];
  const [u, v] = [x / size - left, y / size - top];
  const [a, b] = [u * u * (3 - 2 * u), v * v * (3 - 2 * v)];
  const above = noise(left, top) * (1 - a) + noise(left + 1, top) * a;
  const under = noise(left, top + 1) * (1 - a) + noise(left + 1, top + 1) * a;
  return above * (1 - b) + under * b;
}

/** The same with smaller hills on top, like smoke. */
export const smoky = (x: number, y: number, size: number) =>
  soft(x, y, size) * 0.55 + soft(x + 517, y + 291, size * 0.45) * 0.29 + soft(x + 137, y + 853, size * 0.2) * 0.16;

export const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));

/** A row of colors: 0 gives the first and 1 the last, with dots between neighbours. */
export function ramp(colors: string[]) {
  const numbers = colors.map(pixelNumber);
  const last = numbers.length - 1;
  return (value: number, x: number, y: number) => numbers[clamp(Math.floor(value * last + dot(x, y)), 0, last)];
}

export function put({ width, height, pixels }: Sheet, x: number, y: number, color: number) {
  if (color && x >= 0 && y >= 0 && x < width && y < height) pixels[y * width + x] = color;
}

/** Paints a rectangle, corners included. */
export function box(sheet: Sheet, left: number, top: number, right: number, bottom: number, fill: Fill) {
  const [x1, x2] = [Math.max(0, Math.round(left)), Math.min(sheet.width - 1, Math.round(right))];
  const [y1, y2] = [Math.max(0, Math.round(top)), Math.min(sheet.height - 1, Math.round(bottom))];
  for (let y = y1; y <= y2; y++) for (let x = x1; x <= x2; x++) put(sheet, x, y, fill(x, y));
}

/** Paints the inside of a shape given by its corners. */
export function shape(sheet: Sheet, corners: Spot[], fill: Fill) {
  const rows = corners.map(([, y]) => y);
  const bottom = Math.min(sheet.height - 1, Math.max(...rows));
  for (let y = Math.max(0, Math.ceil(Math.min(...rows))); y <= bottom; y++) {
    const cuts: number[] = [];
    corners.forEach(([x1, y1], i) => {
      const [x2, y2] = corners[(i + 1) % corners.length];
      if (y1 <= y !== y2 <= y) cuts.push(x1 + ((y - y1) / (y2 - y1)) * (x2 - x1));
    });
    cuts.sort((a, b) => a - b);
    for (let i = 0; i + 1 < cuts.length; i += 2) {
      for (let x = Math.max(0, Math.round(cuts[i])); x < Math.min(sheet.width, Math.round(cuts[i + 1])); x++) {
        put(sheet, x, y, fill(x, y));
      }
    }
  }
}

/** Paints round spots along a curve through some points, each with its thickness. */
export function limb(sheet: Sheet, points: [x: number, y: number, thick: number][], fill: (across: number, along: number, x: number, y: number) => number) {
  let along = 0;
  for (let i = 0; i + 1 < points.length; i++) {
    const [p0, p1, p2, p3] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    const long = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const curve = (axis: 0 | 1 | 2, t: number) =>
      0.5 * (2 * p1[axis] + (p2[axis] - p0[axis]) * t + (2 * p0[axis] - 5 * p1[axis] + 4 * p2[axis] - p3[axis]) * t * t
        + (3 * p1[axis] - p0[axis] - 3 * p2[axis] + p3[axis]) * t ** 3);
    const steps = Math.ceil(long * 1.5);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const [x, y, thick] = [curve(0, t), curve(1, t), Math.max(0.5, curve(2, t))];
      const [dx, dy] = [curve(0, t + 0.02) - x, curve(1, t + 0.02) - y];
      const size = Math.hypot(dx, dy) || 1;
      // A thin slice across the curve.
      for (let a = -thick; a <= thick; a += 0.5) {
        const [px, py] = [Math.round(x - (dy / size) * a), Math.round(y + (dx / size) * a)];
        put(sheet, px, py, fill(a / thick, along + long * t, px, py));
      }
    }
    along += long;
  }
}

/** The same color letting through what is behind: `amount` from 0 (nothing) to 1 (solid). */
export const veil = (color: number, amount: number) => (((color & 0xffffff) | (Math.round(clamp(amount) * 255) << 24)) >>> 0);

/** A small painted sheet as a drawing. */
export function toGrid({ width, height, pixels }: Sheet): Grid {
  const text = (n: number) =>
    n ? `#${[n & 255, (n >> 8) & 255, (n >> 16) & 255].map((part) => part.toString(16).padStart(2, '0')).join('')}` : '';
  return { width, height, cells: Array.from(pixels, text) };
}
