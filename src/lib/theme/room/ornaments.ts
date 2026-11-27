// Small decorations shared by the drawings of the room.
import type { Grid } from '../../paint/art';
import type { Tones } from '../../paint/color';
import { dot, polygon, rect, stroke } from '../../paint/shapes';

/** A leaf with its middle at x, y, pointing to the left (-1) or the right (1). */
export function leaf(grid: Grid, x: number, y: number, way: -1 | 1, color: Tones): void {
  polygon(grid, [[x - 3 * way, y], [x, y - 2.5], [x + 4 * way, y - 1], [x, y + 2]], color.base);
  stroke(grid, [x - 2 * way, y], [x + 2 * way, y - 1], color.shine);
  dot(grid, x, y + 1, color.dark);
}

/** A four-pointed star. */
export function star(grid: Grid, x: number, y: number, reach: number, color: Tones): void {
  stroke(grid, [x - reach, y], [x + reach, y], color.base);
  stroke(grid, [x, y - reach], [x, y + reach], color.base);
  rect(grid, x - 1, y - 1, 3, 3, color.light);
  dot(grid, x, y, color.shine);
}

/** A cut gem about five pixels wide. */
export function gem(grid: Grid, x: number, y: number, color: Tones): void {
  polygon(grid, [[x - 3, y], [x, y - 3.5], [x + 4, y], [x, y + 3.5]], color.base);
  polygon(grid, [[x - 3, y], [x, y - 3.5], [x, y]], color.light);
  polygon(grid, [[x + 4, y], [x, y + 3.5], [x, y]], color.dark);
  dot(grid, x - 1, y - 2, color.shine);
}
