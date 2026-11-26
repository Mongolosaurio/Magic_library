// Starting drawings that look like the current design, to paint on top of.
import type { BookDetails } from '../data/types';
import { gemArt, runeArt } from '../theme/pixel';
import { blank, resize, type Grid } from './art';
import { line, paint, type Point } from './tools';

/** Lighter (amount above 0) or darker (below 0) version of "#rrggbb". */
export function shade(color: string, amount: number): string {
  const channels = [1, 3, 5].map((start) => {
    const value = parseInt(color.slice(start, start + 2), 16);
    const target = amount > 0 ? 255 : 0;
    return Math.round(value + (target - value) * Math.abs(amount));
  });
  return `#${channels.map((value) => value.toString(16).padStart(2, '0')).join('')}`;
}

const row = (width: number, y: number): Point[] => line({ x: 0, y }, { x: width - 1, y });
const column = (height: number, x: number): Point[] => line({ x, y: 0 }, { x, y: height - 1 });

/** Puts a small text drawing (see `theme/pixel.ts`) on the grid. */
function stamp(grid: Grid, art: string[], top: number, color: string): Grid {
  const left = Math.floor((grid.width - art[0].length) / 2);
  const points = art.flatMap((text, y) =>
    [...text].flatMap((char, x) => (char === '.' ? [] : [{ x: left + x, y: top + y }])),
  );
  return paint(grid, points, color);
}

export function spineStarter(book: BookDetails, width: number, height: number): Grid {
  const { spineColor: base, accentColor: trim, spinePattern } = book;
  let grid = blank(width, height, base);
  grid = paint(grid, column(height, 0), shade(base, 0.25));
  grid = paint(grid, column(height, 1), shade(base, 0.12));
  grid = paint(grid, column(height, width - 1), shade(base, -0.4));
  grid = paint(grid, column(height, width - 2), shade(base, -0.2));
  if (spinePattern === 'plain') {
    grid = paint(grid, [...row(width, 3), ...row(width, height - 4)], trim);
  } else if (spinePattern === 'bands') {
    for (let y = 4; y < height - 3; y += 14) {
      grid = paint(grid, [...row(width, y), ...row(width, y + 1)], trim);
      grid = paint(grid, row(width, y + 2), shade(base, -0.4));
    }
  } else if (spinePattern === 'runes') {
    grid = stamp(grid, runeArt, 3, trim);
  } else {
    grid = stamp(grid, gemArt, 1, trim);
    grid = stamp(grid, gemArt, height - 9, trim);
  }
  return grid;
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

/** Planks with grain, in the wood colors of the theme. */
export function woodStarter(
  colors: { wood: string; 'wood-light': string; 'wood-dark': string },
  width: number,
  height: number,
): Grid {
  let grid = blank(width, height, colors.wood);
  for (let y = 0; y < height; y += 8) {
    grid = paint(grid, row(width, y), colors['wood-dark']);
    const start = (y * 5) % width;
    grid = paint(grid, line({ x: start, y: y + 3 }, { x: start + 11, y: y + 3 }), colors['wood-light']);
    const other = (start + 17) % width;
    grid = paint(grid, line({ x: other, y: y + 5 }, { x: other + 7, y: y + 5 }), colors['wood-dark']);
  }
  return grid;
}

/** The wallpaper of a theme. */
export function wallStarter(
  wallpaper: { art: string[]; colors: Record<string, string> },
  background: string,
  width: number,
  height: number,
): Grid {
  const { art, colors } = wallpaper;
  const cells = art.flatMap((text) => [...text].map((char) => colors[char] ?? background));
  return resize({ width: art[0].length, height: art.length, cells }, width, height);
}
