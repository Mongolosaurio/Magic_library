// Small decorations shared by the drawings of the room.
import type { Grid } from '../../paint/art';
import type { Tones } from '../../paint/color';
import { dot, polygon, rect, stroke } from '../../paint/shapes';

/** A leaf with its middle at x, y, pointing to the left (-1) or the right (1). */
export function leaf(grid: Grid, x: number, y: number, way: -1 | 1, color: Tones, size = 1): void {
  const reach = Math.round(2 * size);
  polygon(
    grid,
    [[x - 3 * size * way, y], [x, y - 2.5 * size], [x + 4 * size * way, y - size], [x, y + 2 * size]],
    color.base,
  );
  stroke(grid, [x - reach * way, y], [x + reach * way, y - 1], color.shine);
  dot(grid, x, y + 1, color.dark);
  if (size > 1) dot(grid, x + way, y + 1, color.dark);
}

/** A four-pointed star. */
export function star(grid: Grid, x: number, y: number, reach: number, color: Tones): void {
  stroke(grid, [x - reach, y], [x + reach, y], color.base);
  stroke(grid, [x, y - reach], [x, y + reach], color.base);
  rect(grid, x - 1, y - 1, 3, 3, color.light);
  dot(grid, x, y, color.shine);
}

/** A cut gem about seven pixels wide, or `size` times that. */
export function gem(grid: Grid, x: number, y: number, color: Tones, size = 1): void {
  const [left, right, tall] = [3 * size, 4 * size, 3.5 * size];
  polygon(grid, [[x - left, y], [x, y - tall], [x + right, y], [x, y + tall]], color.base);
  polygon(grid, [[x - left, y], [x, y - tall], [x, y]], color.light);
  polygon(grid, [[x + right, y], [x, y + tall], [x, y]], color.dark);
  dot(grid, x - 1, y - 2, color.shine);
  if (size > 1) dot(grid, x - 2, y - 1, color.shine);
}
