// Tables and what lies on them.
import { blank } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke } from '../../paint/shapes';
import type { Piece } from './piece';

export interface DeskColors {
  wood: string;
  /** Cover of the open book. */
  cloth: string;
  metal: string;
}

/** A writing desk with a drawer, turned legs, books, ink and quill. */
export function desk(colors: DeskColors): Piece {
  const grid = blank(62, 58);
  const wood = tones(colors.wood);
  const cloth = tones(colors.cloth);
  const metal = tones(colors.metal);
  const paper = tones('#e8dab4');

  // Top, seen slightly from above.
  polygon(grid, [[6, 20], [56, 20], [61, 29], [1, 29]], wood.light);
  rect(grid, 7, 20, 48, 1, wood.shine);
  for (const [x, y, w] of [[9, 23, 12], [27, 22, 9], [42, 25, 13], [5, 27, 9], [22, 26, 16]]) {
    rect(grid, x, y, w, 1, wood.base);
  }
  // Front edge.
  rect(grid, 1, 29, 60, 4, wood.base);
  rect(grid, 1, 29, 60, 1, wood.shine);
  rect(grid, 1, 32, 60, 1, wood.dark);

  // Apron with a drawer and its brass knob.
  rect(grid, 5, 33, 52, 11, wood.dark);
  rect(grid, 18, 34, 26, 9, wood.deep);
  rect(grid, 19, 35, 24, 7, wood.base);
  rect(grid, 19, 35, 24, 1, wood.light);
  rect(grid, 19, 41, 24, 1, wood.dark);
  ellipse(grid, 31, 38.5, 2.6, 2, metal.base);
  dot(grid, 30, 37, metal.shine);
  for (const x of [8, 48]) {
    rect(grid, x, 36, 6, 5, wood.base);
    rect(grid, x, 36, 6, 1, wood.light);
  }

  // Stretcher behind, then turned legs.
  rect(grid, 11, 50, 40, 2, wood.deep);
  for (const x of [5, 50]) {
    rect(grid, x, 44, 7, 3, wood.base);
    rect(grid, x + 2, 47, 3, 3, wood.dark);
    ellipse(grid, x + 3.5, 51, 3.5, 2, wood.base);
    rect(grid, x + 2, 53, 3, 2, wood.dark);
    rect(grid, x + 1, 55, 5, 2, wood.base);
    rect(grid, x + 1, 44, 1, 3, wood.shine);
    dot(grid, x + 2, 50, wood.shine);
    rect(grid, x + 2, 47, 1, 3, wood.light);
  }

  // An open book.
  polygon(grid, [[17, 18], [38, 18], [40, 27], [15, 27]], cloth.base);
  rect(grid, 15, 26, 25, 1, cloth.dark);
  polygon(grid, [[18, 17], [27, 18], [27, 26], [16, 25]], paper.base);
  polygon(grid, [[28, 18], [37, 17], [39, 25], [28, 26]], paper.light);
  stroke(grid, [27, 18], [27, 25], paper.dark);
  for (const y of [19, 21, 23]) {
    stroke(grid, [19, y], [25, y], '#8a6a46');
    stroke(grid, [29, y], [36, y], '#8a6a46');
  }
  rect(grid, 31, 25, 2, 5, cloth.light);

  // A pile of closed books.
  for (const [y, x, w, color] of [[21, 42, 12, '#25597a'], [17, 43, 11, '#2f6b46'], [14, 42, 9, '#9a5b24']] as const) {
    const cover = tones(color);
    rect(grid, x, y, w, 4, cover.base);
    rect(grid, x, y, w, 1, cover.light);
    rect(grid, x + 2, y + 2, w - 2, 1, paper.base);
    rect(grid, x, y + 3, w, 1, cover.dark);
    dot(grid, x + 1, y + 1, metal.light);
  }

  // Inkwell and quill.
  rect(grid, 54, 19, 5, 6, '#27324f');
  rect(grid, 55, 17, 3, 2, metal.base);
  dot(grid, 55, 20, '#7f92c8');
  stroke(grid, [56, 17], [60, 3], paper.dark);
  polygon(grid, [[57, 14], [55, 8], [59, 2], [61, 3], [61, 7]], paper.shine);
  stroke(grid, [57, 12], [60, 4], paper.base);

  outline(grid, '#160b05');
  return { grid, candle: { x: 8, y: 25 } };
}
