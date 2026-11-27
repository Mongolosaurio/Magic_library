// A library ladder leaning against the bookcase on its right.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, outline, rect } from '../../paint/shapes';

export interface LadderColors {
  wood: string;
  /** Hooks, feet and pegs. */
  metal: string;
}

export const LADDER_WIDTH = 36;
/** How far the top is from straight above the feet. */
const LEAN = 12;
const STEP = 14;

export function ladder(rows: number, colors: LadderColors): Grid {
  const grid = blank(LADDER_WIDTH, rows);
  const wood = tones(colors.wood);
  const metal = tones(colors.metal);
  /** Left edge of the left rail at row y. */
  const lean = (y: number) => 1 + Math.round(LEAN * (1 - y / Math.max(1, rows - 1)));

  // Rungs go behind the rails.
  for (let top = 10; top < rows - 9; top += STEP) {
    const x = lean(top + 2) + 4;
    rect(grid, x, top, 14, 1, wood.shine);
    rect(grid, x, top + 1, 14, 2, wood.base);
    rect(grid, x, top + 3, 14, 1, wood.dark);
    rect(grid, x + 3, top + 2, 5, 1, wood.light);
  }
  for (let y = 4; y < rows - 1; y++) {
    for (const rail of [0, 17]) {
      const x = lean(y) + rail;
      dot(grid, x, y, wood.light);
      dot(grid, x + 1, y, wood.shine);
      dot(grid, x + 2, y, wood.base);
      dot(grid, x + 3, y, wood.base);
      dot(grid, x + 4, y, wood.dark);
      // Grain.
      if ((y * 7 + rail) % 11 < 3) dot(grid, x + 2, y, wood.dark);
    }
  }
  // Pegs holding each rung.
  for (let top = 10; top < rows - 9; top += STEP) {
    for (const rail of [2, 19]) {
      dot(grid, lean(top + 1) + rail, top + 1, metal.shine);
      dot(grid, lean(top + 1) + rail, top + 2, metal.dark);
    }
  }
  // Hooks that hold on to the bookcase, and metal feet.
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
