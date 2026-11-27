// Starting drawings that look like the current design, to paint on top of.
import type { BookDetails } from '../data/types';
import { emblemArt } from '../theme/emblems';
import { gemArt, runeArt } from '../theme/pixel';
import { blank, resize, type Grid } from './art';
import { line, paint, rectangle, type Point } from './tools';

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
  const scroll = book.kind === 'paper' || book.kind === 'bamboo';
  let grid = scroll ? scrollStarter(book, width, height) : bookStarter(book, width, height);
  if (book.emblem) {
    grid = stamp(grid, emblemArt[book.emblem], height - 14, scroll ? '#8e2f3c' : book.accentColor);
  }
  return grid;
}

function scrollStarter(book: BookDetails, width: number, height: number): Grid {
  const { spineColor: cord, accentColor: knob } = book;
  const band = (grid: Grid, from: number, to: number, color: string, inset = 0) => {
    for (let y = from; y < to; y++) {
      grid = paint(grid, line({ x: inset, y }, { x: width - 1 - inset, y }), color);
    }
    return grid;
  };
  let grid = blank(width, height);
  if (book.kind === 'bamboo') {
    const slats = ['#e3c985', '#c3a45c', '#8f7335', '#3a2c10'];
    for (let x = 0; x < width; x++) grid = paint(grid, column(height, x), slats[x % 4]);
    grid = band(grid, Math.round(height * 0.18), Math.round(height * 0.18) + 2, cord);
    return band(grid, Math.round(height * 0.8), Math.round(height * 0.8) + 2, cord);
  }
  grid = band(grid, 5, height - 5, '#dcc690', 2);
  grid = paint(grid, column(height - 10, 3).map(({ x, y }) => ({ x, y: y + 5 })), '#f4e6bd');
  for (const top of [2, height - 5]) grid = band(grid, top, top + 3, '#5c3817');
  const middle = Math.round(width * 0.33);
  for (const top of [0, height - 2]) grid = band(grid, top, top + 2, knob, middle);
  return band(grid, Math.round(height * 0.7), Math.round(height * 0.7) + 4, cord, 2);
}

function bookStarter(book: BookDetails, width: number, height: number): Grid {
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
  return shaped(grid, book);
}

/** Cuts and decorates the outline according to the kind and shape. */
function shaped(grid: Grid, book: BookDetails): Grid {
  const { width, height } = grid;
  const { spineColor: base, accentColor: trim } = book;
  const corners = (steps: number[]) =>
    steps.flatMap((length, y) =>
      Array.from({ length }, (_, x) => [{ x, y }, { x: width - 1 - x, y }]).flat(),
    );
  if (book.kind === 'worn') {
    const torn = Array.from({ length: width }, (_, x) =>
      Array.from({ length: (x * 7) % 4 }, (_, y) => ({ x, y })),
    ).flat();
    const scratches = [
      ...line({ x: 1, y: Math.round(height * 0.3) }, { x: width - 3, y: Math.round(height * 0.2) }),
      ...line({ x: 2, y: Math.round(height * 0.6) }, { x: width - 2, y: Math.round(height * 0.72) }),
    ];
    return paint(paint(grid, scratches, shade(base, 0.45)), torn, '');
  }
  if (book.shape === 'rounded') return paint(grid, corners([4, 2, 1, 1]), '');
  if (book.shape === 'raised') {
    for (const at of [0.25, 0.5, 0.75]) {
      const y = Math.round(height * at);
      grid = paint(grid, row(width, y), shade(base, 0.35));
      grid = paint(grid, row(width, y + 2), shade(base, -0.5));
    }
  }
  if (book.shape === 'ornate') {
    const rim = rectangle({ x: 1, y: 6 }, { x: width - 2, y: height - 2 });
    return paint(paint(grid, rim, trim), corners([4, 4, 4, 2, 2]), '');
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
