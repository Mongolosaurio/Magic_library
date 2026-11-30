// Starting drawings that look like the current design, to paint on top of.
import type { BookDetails } from '../data/types';
import { gemArt } from '../theme/pixel';
import { spineLook } from '../theme/spine';
import { drawSpine } from '../theme/spine/draw';
import { blank, resize, type Grid } from './art';
import { shade } from './color';
import { line, paint, type Point } from './tools';

const column = (height: number, x: number): Point[] => line({ x, y: 0 }, { x, y: height - 1 });

/** Puts a small text drawing (see `theme/pixel.ts`) on the grid. */
function stamp(grid: Grid, art: string[], top: number, color: string): Grid {
  const left = Math.floor((grid.width - art[0].length) / 2);
  const points = art.flatMap((text, y) =>
    [...text].flatMap((char, x) => (char === '.' ? [] : [{ x: left + x, y: top + y }])),
  );
  return paint(grid, points, color);
}

/** The spine as it is drawn on the shelf, with fewer and bigger pixels. */
export function spineStarter(book: BookDetails, width: number, height: number): Grid {
  const { grid } = drawSpine(spineLook(book));
  // Both edges are kept, so the dark line around the spine is not lost.
  const pick = (at: number, size: number, from: number) => Math.round((at * (from - 1)) / (size - 1));
  const small = blank(width, height);
  small.cells = small.cells.map((_, i) => {
    const x = pick(i % width, width, grid.width);
    const y = pick(Math.floor(i / width), height, grid.height);
    return grid.cells[y * grid.width + x];
  });
  return small;
}

export function coverStarter(book: BookDetails, width: number, height: number): Grid {
  const { spineColor: base, accentColor: trim } = book;
  let grid = blank(width, height, base);
  for (const inset of [3, 5]) {
    const points = [
      ...line({ x: inset, y: inset }, { x: width - 1 - inset, y: inset }),
      ...line({ x: inset, y: height - 1 - inset }, { x: width - 1 - inset, y: height - 1 - inset }),
      ...line({ x: inset, y: inset }, { x: inset, y: height - 1 - inset }),
      ...line({ x: width - 1 - inset, y: inset }, { x: width - 1 - inset, y: height - 1 - inset }),
    ];
    grid = paint(grid, points, trim);
  }
  grid = paint(grid, column(height, 0), shade(base, -0.4));
  return stamp(grid, gemArt, Math.floor(height / 2) - 4, trim);
}

/** The wallpaper of a theme, over its background color. */
export function wallStarter(
  wallpaper: Grid,
  background: string,
  width: number,
  height: number,
): Grid {
  const cells = wallpaper.cells.map((color) => color || background);
  return resize({ ...wallpaper, cells }, width, height);
}
