// Drawing bigger shapes on a grid. Unlike the paint tools, these change the grid
// they receive, because a drawing is made of many of them.
import type { Grid } from './art';
import { line, type Point } from './tools';

export type Corner = [number, number];

export function dot(grid: Grid, x: number, y: number, color: string): void {
  if (x >= 0 && y >= 0 && x < grid.width && y < grid.height) {
    grid.cells[y * grid.width + x] = color;
  }
}

/** A filled rectangle, `w` by `h` pixels. */
export function rect(grid: Grid, x: number, y: number, w: number, h: number, color: string): void {
  for (let row = y; row < y + h; row++) {
    for (let column = x; column < x + w; column++) dot(grid, column, row, color);
  }
}

export function stroke(grid: Grid, from: Corner, to: Corner, color: string): void {
  const point = ([x, y]: Corner): Point => ({ x, y });
  for (const { x, y } of line(point(from), point(to))) dot(grid, x, y, color);
}

/** A filled shape with straight sides. A pixel is painted if its middle is inside. */
export function polygon(grid: Grid, corners: Corner[], color: string): void {
  for (let y = 0; y < grid.height; y++) {
    const middle = y + 0.5;
    const crossings = corners
      .flatMap(([x1, y1], i) => {
        const [x2, y2] = corners[(i + 1) % corners.length];
        if (y1 <= middle === y2 <= middle) return [];
        return [x1 + ((middle - y1) / (y2 - y1)) * (x2 - x1)];
      })
      .sort((a, b) => a - b);
    for (let i = 0; i + 1 < crossings.length; i += 2) {
      for (let x = Math.ceil(crossings[i] - 0.5); x + 0.5 < crossings[i + 1]; x++) {
        dot(grid, x, y, color);
      }
    }
  }
}

export function ellipse(
  grid: Grid,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  color: string,
): void {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      if (((x + 0.5 - cx) / rx) ** 2 + ((y + 0.5 - cy) / ry) ** 2 <= 1) dot(grid, x, y, color);
    }
  }
}

/** Surrounds everything drawn with a line one pixel wide. */
export function outline(grid: Grid, color: string): void {
  const { width, height } = grid;
  const before = [...grid.cells];
  const filled = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < width && y < height && before[y * width + x] !== '';
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (filled(x, y)) continue;
      if (filled(x - 1, y) || filled(x + 1, y) || filled(x, y - 1) || filled(x, y + 1)) {
        dot(grid, x, y, color);
      }
    }
  }
}
