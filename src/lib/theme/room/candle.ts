// A candle on a brass holder. It has two drawings of the flame, shown in turns.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, type Corner } from '../../paint/shapes';

export type CandleSize = 'large' | 'small';
export type Frame = 0 | 1;

const wax = tones('#eadfc0');
const brass = tones('#c9962c');

function flame(grid: Grid, [outer, inner]: Corner[][], heart: [number, number, number, number]) {
  polygon(grid, outer, '#ff8a2a');
  polygon(grid, inner, '#ffd75e');
  ellipse(grid, ...heart, '#fff6cc');
}

function large(frame: Frame): Grid {
  const grid = blank(22, 38);
  // Handle, saucer and cup.
  ellipse(grid, 18, 32, 3.5, 3.5, brass.base);
  ellipse(grid, 18, 32, 1.5, 1.5, '');
  ellipse(grid, 10.5, 34.5, 9.5, 2.8, brass.dark);
  ellipse(grid, 10.5, 33.8, 9, 2.2, brass.light);
  rect(grid, 6, 30, 10, 4, brass.base);
  rect(grid, 6, 30, 10, 1, brass.shine);
  rect(grid, 14, 31, 2, 3, brass.dark);
  // Wax, with drips down its side.
  rect(grid, 7, 17, 8, 13, wax.base);
  rect(grid, 8, 17, 2, 13, wax.shine);
  rect(grid, 13, 17, 2, 13, wax.dark);
  rect(grid, 6, 17, 3, 2, wax.light);
  rect(grid, 6, 19, 1, 5, wax.light);
  rect(grid, 14, 19, 2, 3, wax.base);
  rect(grid, 15, 22, 1, 3, wax.light);
  rect(grid, 7, 16, 8, 1, wax.shine);
  outline(grid, '#2a1808');
  rect(grid, 10, 13, 2, 3, '#3a2a22');
  flame(
    grid,
    frame === 0
      ? [[[11, 1], [15, 8], [14.5, 12], [11, 15], [7.5, 12], [7, 8]], [[11, 5], [13.5, 10], [11, 14], [8.5, 10]]]
      : [[[13.5, 0], [15, 7], [14.5, 12], [11, 15], [7.5, 12], [7.5, 8], [11, 5]], [[12.5, 4], [13.5, 10], [11, 14], [9, 10]]],
    [11, 11.5, 1.6, 2.4],
  );
  return grid;
}

function small(frame: Frame): Grid {
  const grid = blank(11, 19);
  ellipse(grid, 5.5, 16.5, 4.8, 1.6, brass.base);
  rect(grid, 2, 15, 7, 2, brass.light);
  rect(grid, 3, 9, 5, 6, wax.base);
  rect(grid, 3, 9, 1, 6, wax.shine);
  rect(grid, 7, 9, 1, 6, wax.dark);
  rect(grid, 2, 9, 1, 3, wax.light);
  outline(grid, '#2a1808');
  rect(grid, 5, 7, 1, 2, '#3a2a22');
  flame(
    grid,
    frame === 0
      ? [[[5.5, 0], [8, 4], [7, 7], [4, 7], [3, 4]], [[5.5, 2], [7, 5], [5.5, 7], [4, 5]]]
      : [[[7, 0], [8, 4], [7, 7], [4, 7], [3, 4], [5, 2]], [[6, 2], [7, 5], [5.5, 7], [4, 5]]],
    [5.5, 5.5, 0.8, 1.2],
  );
  dot(grid, 5, 8, '#3a2a22');
  return grid;
}

export const candleDrawing = (size: CandleSize, frame: Frame): Grid =>
  size === 'large' ? large(frame) : small(frame);
