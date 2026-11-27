// Places to sit.
import { blank } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import type { Piece } from './piece';

export interface SeatColors {
  cloth: string;
  wood: string;
  /** Buttons and piping. */
  trim: string;
}

/** A wing armchair with a buttoned back, rolled arms and turned legs. */
export function armchair(colors: SeatColors): Piece {
  const grid = blank(60, 68);
  const cloth = tones(colors.cloth);
  const wood = tones(colors.wood);
  const trim = tones(colors.trim);

  // Back: a carved wooden frame around the upholstery.
  polygon(grid, [[11, 46], [11, 13], [13, 8], [18, 4], [24, 2], [36, 2], [42, 4], [47, 8], [49, 13], [49, 46]], wood.base);
  stroke(grid, [13, 9], [18, 5], wood.shine);
  stroke(grid, [18, 4], [24, 2], wood.shine);
  stroke(grid, [24, 2], [35, 2], wood.light);
  stroke(grid, [12, 13], [12, 40], wood.light);
  stroke(grid, [47, 12], [47, 40], wood.dark);
  ellipse(grid, 30, 4, 4, 3, wood.light);
  rect(grid, 29, 3, 2, 2, trim.light);

  polygon(grid, [[14, 44], [14, 14], [17, 9], [23, 6], [37, 6], [43, 9], [46, 14], [46, 44]], cloth.base);
  polygon(grid, [[14, 44], [14, 14], [17, 9], [20, 8], [18, 15], [18, 44]], cloth.light);
  polygon(grid, [[46, 44], [46, 14], [43, 9], [40, 8], [42, 15], [42, 44]], cloth.dark);

  // Tufting: creases between buttons, and a highlight beside each crease.
  const buttons: Corner[] = [[22, 13], [30, 13], [38, 13], [26, 20], [34, 20], [22, 27], [30, 27], [38, 27], [26, 34], [34, 34]];
  for (const [x, y] of buttons) {
    for (const [nx, ny] of buttons) {
      if (ny !== y + 7 || Math.abs(nx - x) !== 4) continue;
      stroke(grid, [x, y], [nx, ny], cloth.dark);
      stroke(grid, [x + 1, y], [nx + 1, ny], cloth.light);
    }
  }
  for (const [x, y] of buttons) {
    rect(grid, x - 1, y - 1, 3, 3, cloth.deep);
    rect(grid, x, y - 1, 2, 2, trim.base);
    dot(grid, x, y - 1, trim.shine);
  }

  // Arms: a roll on top of each side, darker on the right (the light comes from the left).
  for (const [left, tone, front] of [[2, cloth, cloth.light], [43, tones(cloth.dark), cloth.base]] as const) {
    rect(grid, left + 2, 36, 11, 19, tone.base);
    rect(grid, left + 2, 36, 2, 19, tone.light);
    rect(grid, left + 11, 36, 2, 19, tone.dark);
    polygon(grid, [[left, 34], [left + 3, 29], [left + 12, 29], [left + 15, 34], [left + 14, 39], [left + 1, 39]], tone.base);
    rect(grid, left + 3, 30, 9, 2, tone.shine);
    rect(grid, left + 1, 37, 13, 2, tone.dark);
    ellipse(grid, left + 7.5, 35, 4.5, 4, front);
    ellipse(grid, left + 7.5, 35, 2.5, 2, tone.dark);
    rect(grid, left + 7, 34, 2, 1, trim.light);
    // A wooden post at the front of the arm, with nail heads.
    rect(grid, left + 5, 41, 5, 14, wood.base);
    rect(grid, left + 5, 41, 1, 14, wood.light);
    rect(grid, left + 9, 41, 1, 14, wood.dark);
    for (const y of [43, 48, 53]) dot(grid, left + 7, y, trim.light);
  }

  // Seat cushion: top, piping and front.
  polygon(grid, [[17, 40], [43, 40], [46, 46], [14, 46]], cloth.light);
  rect(grid, 19, 41, 22, 1, cloth.shine);
  rect(grid, 14, 46, 32, 1, trim.base);
  rect(grid, 14, 47, 32, 6, cloth.base);
  rect(grid, 14, 51, 32, 2, cloth.dark);
  for (let x = 17; x < 44; x += 5) dot(grid, x, 46, trim.shine);

  // Wooden rail with carved notches, and turned legs.
  rect(grid, 4, 54, 52, 5, wood.base);
  rect(grid, 4, 54, 52, 1, wood.shine);
  rect(grid, 4, 58, 52, 1, wood.dark);
  for (let x = 17; x < 44; x += 6) {
    rect(grid, x, 56, 3, 1, wood.deep);
    rect(grid, x, 57, 3, 1, wood.light);
  }
  // Back legs, in the shadow.
  for (const x of [17, 39]) rect(grid, x, 59, 4, 5, wood.deep);
  for (const x of [5, 48]) {
    rect(grid, x, 59, 7, 2, wood.base);
    rect(grid, x + 2, 61, 3, 3, wood.dark);
    ellipse(grid, x + 3.5, 65, 3.5, 2.2, wood.base);
    rect(grid, x + 1, 59, 2, 1, wood.shine);
    rect(grid, x + 2, 61, 1, 3, wood.light);
    rect(grid, x + 1, 64, 2, 1, wood.light);
  }

  outline(grid, cloth.deep === '#000000' ? '#000000' : '#140a0e');
  return { grid };
}
