// Repeating 32 x 32 patterns for the materials of the bookcases.
import { blank, type Grid } from '../paint/art';
import { line, paint, type Point } from '../paint/tools';

export interface Wood {
  wood: string;
  'wood-light': string;
  'wood-dark': string;
}

export type Texture = 'wood' | 'stone' | 'crystal';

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

export function texture(kind: Texture, colors: Wood): Grid {
  return { wood: planks, stone: bricks, crystal: facets }[kind](colors);
}
