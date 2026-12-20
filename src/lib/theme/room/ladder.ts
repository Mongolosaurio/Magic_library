// A library ladder leaning against the bookcase on its right.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, outline, rect } from '../../paint/shapes';

export interface LadderColors {
  /** The rails and rungs, whatever they are made of. */
  wood: string;
  /** Hooks, feet and pegs. */
  metal: string;
  /** Wood by default. Metal has rivets and shine; bamboo has joints and cords. */
  style?: 'wood' | 'metal' | 'bamboo';
}

export const LADDER_WIDTH = 48;
/** How far the top is from straight above the feet. */
const LEAN = 16;
const STEP = 19;
/** Rows between two joints of a bamboo cane. */
const JOINT = 25;
/** How thick a rail is, and where the right one starts. */
const RAIL = 7;
const RIGHT = 23;
const RAILS = [0, RIGHT];

export function ladder(rows: number, colors: LadderColors): Grid {
  const grid = blank(LADDER_WIDTH, rows);
  const body = tones(colors.wood);
  const metal = tones(colors.metal);
  const style = colors.style ?? 'wood';
  /** Left edge of the left rail at row y. */
  const lean = (y: number) => 1 + Math.round(LEAN * (1 - y / Math.max(1, rows - 1)));
  const rungs: number[] = [];
  for (let top = 13; top < rows - 12; top += STEP) rungs.push(top);

  // Rungs go behind the rails.
  for (const top of rungs) {
    const x = lean(top + 2) + RAIL - 1;
    const w = RIGHT - RAIL + 2;
    rect(grid, x, top, w, 1, body.shine);
    rect(grid, x, top + 1, w, 3, body.base);
    rect(grid, x, top + 4, w, 1, body.dark);
    if (style === 'bamboo') rect(grid, x + Math.floor(w / 2), top, 1, 5, body.dark);
    else {
      rect(grid, x + 4, top + 2, 7, 1, body.light);
      dot(grid, x + 13, top + 3, body.dark);
    }
  }
  for (let y = 5; y < rows - 1; y++) {
    for (const rail of RAILS) {
      const x = lean(y) + rail;
      const shades = [body.light, body.shine, body.light, body.base, body.base, body.dark, body.deep];
      shades.forEach((color, i) => dot(grid, x + i, y, color));
      const along = y * 7 + rail;
      // Knots and grain in wood.
      if (style === 'wood' && along % 13 < 3) dot(grid, x + 3, y, body.dark);
      if (style === 'wood' && along % 29 === 0) dot(grid, x + 4, y, body.light);
      // A glint sliding along polished metal.
      if (style === 'metal' && (y + rail * 3) % 37 < 8) dot(grid, x + 3, y, body.shine);
      if (style === 'bamboo') {
        const joint = (y + (rail ? 12 : 0)) % JOINT;
        if (joint === 0) rect(grid, x, y, RAIL, 1, body.deep);
        if (joint === 1) rect(grid, x, y, RAIL, 1, body.shine);
      }
    }
  }
  // Where rungs meet rails: pegs, rivets or knotted cord.
  for (const top of rungs) {
    for (const rail of RAILS) {
      const x = lean(top + 1) + rail;
      if (style === 'bamboo') {
        for (const dy of [0, 2, 4]) rect(grid, x, top + dy, RAIL, 1, metal.base);
        rect(grid, x, top + 1, RAIL, 1, metal.light);
        rect(grid, x, top + 3, RAIL, 1, metal.light);
        dot(grid, x + 3, top + 5, metal.dark);
      } else {
        rect(grid, x + 2, top + 1, 2, 1, metal.shine);
        rect(grid, x + 2, top + 2, 2, 2, metal.base);
        rect(grid, x + 3, top + 3, 1, 1, metal.dark);
        if (style === 'metal') {
          dot(grid, x + 1, top + 2, metal.light);
          dot(grid, x + 4, top + 3, metal.deep);
        }
      }
    }
  }
  // Hooks that hold on to the bookcase, and feet.
  for (const rail of RAILS) {
    const x = lean(0) + rail;
    rect(grid, x + 1, 1, 4, 5, metal.base);
    rect(grid, x + 1, 1, 1, 5, metal.light);
    rect(grid, x + 3, 0, 5, 2, metal.light);
    rect(grid, x + 6, 2, 2, 3, metal.dark);
    const foot = lean(rows - 4) + rail;
    rect(grid, foot, rows - 7, RAIL, 6, metal.base);
    rect(grid, foot, rows - 7, RAIL, 1, metal.shine);
    rect(grid, foot, rows - 6, 1, 4, metal.light);
    rect(grid, foot, rows - 2, RAIL, 1, metal.dark);
  }
  outline(grid, '#140a05');
  return grid;
}
