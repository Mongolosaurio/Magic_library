// Repeating 32 x 32 patterns for the materials of the bookcases.
import { blank, type Grid } from '../paint/art';
import { line, paint, type Point } from '../paint/tools';

export interface Wood {
  wood: string;
  'wood-light': string;
  'wood-dark': string;
}

export type Texture = 'wood' | 'stone' | 'crystal' | 'rock' | 'fret' | 'jade';

const SIDE = 32;
/** A short horizontal dash that continues on the other side of the pattern. */
const dash = (x: number, y: number, length: number): Point[] =>
  Array.from({ length }, (_, i) => ({ x: (x + i) % SIDE, y }));

function planks({ wood, ...colors }: Wood): Grid {
  let grid = blank(SIDE, SIDE, wood);
  const dark = colors['wood-dark'];
  const light = colors['wood-light'];
  for (let top = 0; top < SIDE; top += 8) {
    grid = paint(grid, dash(0, top, SIDE), dark);
    const start = (top * 5 + 3) % SIDE;
    // Grain.
    grid = paint(grid, [...dash(start, top + 3, 11), ...dash(start + 9, top + 4, 5)], light);
    grid = paint(grid, [...dash(start + 15, top + 5, 9), ...dash(start + 22, top + 2, 6)], dark);
  }
  // A knot.
  const knot = [...dash(21, 11, 3), ...dash(20, 12, 1), ...dash(24, 12, 1), ...dash(21, 13, 3)];
  return paint(grid, knot, dark);
}

function bricks({ wood, ...colors }: Wood): Grid {
  let grid = blank(SIDE, SIDE, wood);
  const dark = colors['wood-dark'];
  for (let top = 0; top < SIDE; top += 8) {
    grid = paint(grid, dash(0, top, SIDE), dark);
    grid = paint(grid, dash(0, top + 1, SIDE), colors['wood-light']);
    const shift = (top / 8) % 2 ? 8 : 0;
    for (const x of [shift, shift + 16]) {
      grid = paint(grid, line({ x, y: top }, { x, y: top + 7 }), dark);
    }
    grid = paint(grid, [...dash(shift + 5, top + 4, 2), ...dash(shift + 21, top + 5, 1)], dark);
  }
  return grid;
}

function facets({ wood, ...colors }: Wood): Grid {
  let grid = blank(SIDE, SIDE, wood);
  for (let y = 0; y < SIDE; y++) {
    grid = paint(grid, [{ x: y, y }, { x: (y + 16) % SIDE, y }], colors['wood-light']);
    grid = paint(grid, [{ x: SIDE - 1 - y, y }], colors['wood-dark']);
  }
  return paint(grid, [...dash(6, 3, 1), ...dash(5, 4, 3), ...dash(6, 5, 1)], '#ffffff');
}

/** Rough rock with veins of gold. */
function rock({ wood, ...colors }: Wood): Grid {
  let grid = blank(SIDE, SIDE, wood);
  const dark = colors['wood-dark'];
  for (const [x1, y1, x2, y2] of [[0, 8, 12, 12], [12, 12, 20, 4], [20, 4, 31, 8], [12, 12, 10, 24], [10, 24, 0, 28], [10, 24, 24, 22], [24, 22, 31, 26]]) {
    grid = paint(grid, line({ x: x1, y: y1 }, { x: x2, y: y2 }), dark);
  }
  grid = paint(grid, [...dash(2, 17, 4), ...dash(18, 15, 5), ...dash(14, 29, 3), ...dash(25, 1, 3)], colors['wood-light']);
  return paint(grid, [...line({ x: 22, y: 12 }, { x: 28, y: 17 }), ...dash(4, 3, 2)], '#d9a838');
}

/** Lacquered timber with a band of square scrolls (a fret). */
function fret({ wood, ...colors }: Wood): Grid {
  let grid = blank(SIDE, SIDE, wood);
  const dark = colors['wood-dark'];
  const light = colors['wood-light'];
  for (const y of [0, 15, 16, 31]) grid = paint(grid, dash(0, y, SIDE), dark);
  for (const left of [0, 16]) {
    const at = (x: number, y: number) => ({ x: x + left, y: y + 3 });
    const path: [number, number, number, number][] = [
      [1, 9, 1, 0], [1, 0, 13, 0], [13, 0, 13, 7], [13, 7, 5, 7], [5, 7, 5, 3], [5, 3, 9, 3],
    ];
    for (const [x1, y1, x2, y2] of path) grid = paint(grid, line(at(x1, y1), at(x2, y2)), light);
  }
  return paint(grid, [...dash(3, 22, 12), ...dash(19, 26, 10)], dark);
}

/** Polished jade with pale veins and golden threads. */
function jade({ wood, ...colors }: Wood): Grid {
  let grid = blank(SIDE, SIDE, wood);
  const light = colors['wood-light'];
  grid = paint(grid, [...line({ x: 0, y: 10 }, { x: 9, y: 6 }), ...line({ x: 9, y: 6 }, { x: 20, y: 13 }), ...line({ x: 20, y: 13 }, { x: 31, y: 10 })], light);
  grid = paint(grid, [...line({ x: 0, y: 24 }, { x: 14, y: 27 }), ...line({ x: 14, y: 27 }, { x: 31, y: 24 }), ...dash(22, 3, 5)], colors['wood-dark']);
  grid = paint(grid, [...dash(0, 0, SIDE), ...dash(0, 16, SIDE)], '#c9a94f');
  return paint(grid, [...dash(4, 20, 3), ...dash(5, 19, 1), ...dash(5, 21, 1)], '#f3e2a0');
}

export function texture(kind: Texture, colors: Wood): Grid {
  const kinds = { wood: planks, stone: bricks, crystal: facets, rock, fret, jade };
  return kinds[kind](colors);
}
