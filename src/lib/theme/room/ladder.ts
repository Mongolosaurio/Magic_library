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

export const LADDER_WIDTH = 36;
/** How far the top is from straight above the feet. */
const LEAN = 12;
const STEP = 14;
/** Rows between two joints of a bamboo cane. */
const JOINT = 19;

export function ladder(rows: number, colors: LadderColors): Grid {
  const grid = blank(LADDER_WIDTH, rows);
  const body = tones(colors.wood);
  const metal = tones(colors.metal);
  const style = colors.style ?? 'wood';
  /** Left edge of the left rail at row y. */
  const lean = (y: number) => 1 + Math.round(LEAN * (1 - y / Math.max(1, rows - 1)));

  // Rungs go behind the rails.
  for (let top = 10; top < rows - 9; top += STEP) {
    const x = lean(top + 2) + 4;
    rect(grid, x, top, 14, 1, body.shine);
    rect(grid, x, top + 1, 14, 2, body.base);
    rect(grid, x, top + 3, 14, 1, body.dark);
    if (style === 'bamboo') rect(grid, x + 7, top, 1, 4, body.dark);
    else rect(grid, x + 3, top + 2, 5, 1, body.light);
  }
  for (let y = 4; y < rows - 1; y++) {
    for (const rail of [0, 17]) {
      const x = lean(y) + rail;
      dot(grid, x, y, body.light);
      dot(grid, x + 1, y, body.shine);
      dot(grid, x + 2, y, body.base);
      dot(grid, x + 3, y, body.base);
      dot(grid, x + 4, y, body.dark);
      const along = y * 7 + rail;
      if (style === 'wood' && along % 11 < 3) dot(grid, x + 2, y, body.dark);
      // A glint sliding along polished metal.
      if (style === 'metal' && (y + rail * 3) % 31 < 6) dot(grid, x + 2, y, body.shine);
      if (style === 'bamboo') {
        const joint = (y + (rail ? 9 : 0)) % JOINT;
        if (joint === 0) rect(grid, x, y, 5, 1, body.deep);
        if (joint === 1) rect(grid, x, y, 5, 1, body.shine);
      }
    }
  }
  // Where rungs meet rails: pegs, rivets or knotted cord.
  for (let top = 10; top < rows - 9; top += STEP) {
    for (const rail of [0, 17]) {
      const x = lean(top + 1) + rail;
      if (style === 'bamboo') {
        for (const dy of [0, 2]) rect(grid, x, top + dy, 5, 1, metal.base);
        rect(grid, x, top + 1, 5, 1, metal.light);
        dot(grid, x + 2, top + 3, metal.dark);
      } else {
        dot(grid, x + 2, top + 1, metal.shine);
        dot(grid, x + 2, top + 2, metal.dark);
        if (style === 'metal') {
          dot(grid, x + 1, top + 1, metal.light);
          dot(grid, x + 3, top + 2, metal.deep);
        }
      }
    }
  }
  // Hooks that hold on to the bookcase, and feet.
  for (const rail of [0, 17]) {
    const x = lean(0) + rail;
    rect(grid, x + 1, 1, 3, 4, metal.base);
    rect(grid, x + 2, 0, 4, 2, metal.light);
    rect(grid, x + 4, 2, 2, 2, metal.dark);
    const foot = lean(rows - 3) + rail;
    rect(grid, foot, rows - 5, 5, 4, metal.base);
    rect(grid, foot, rows - 5, 5, 1, metal.shine);
    rect(grid, foot, rows - 2, 5, 1, metal.dark);
  }
  outline(grid, '#140a05');
  return grid;
}
