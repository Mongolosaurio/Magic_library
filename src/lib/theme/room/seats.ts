// Places to sit.
import { blank } from '../../paint/art';
import { shade, tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import { gem, leaf, star } from './ornaments';
import type { Piece } from './piece';

export interface SeatColors {
  cloth: string;
  wood: string;
  /** Buttons and piping. */
  trim: string;
}

/**
 * A wing armchair with rolled arms and turned legs. Its back is buttoned, with
 * carved leaves if wanted, or else embroidered with a moon and stars.
 */
export function armchair(colors: SeatColors, motif: 'buttons' | 'leaves' | 'stars' = 'buttons'): Piece {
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
  const buttons: Corner[] =
    motif === 'stars' ? [] : [[22, 13], [30, 13], [38, 13], [26, 20], [34, 20], [22, 27], [30, 27], [38, 27], [26, 34], [34, 34]];
  if (motif === 'stars') {
    // A crescent moon and stars stitched on the back.
    ellipse(grid, 27, 19, 7, 7, trim.light);
    ellipse(grid, 30.5, 17, 6, 6, cloth.base);
    for (const [x, y, reach] of [[38, 13, 3], [36, 27, 2], [22, 33, 3], [41, 37, 2], [23, 11, 1]]) {
      star(grid, x, y, reach, trim);
    }
    for (const [x, y] of [[33, 35], [20, 26], [40, 21], [29, 40]]) dot(grid, x, y, trim.base);
  }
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

  if (motif === 'leaves') {
    const green = tones('#7fae45');
    for (const [x, y, way] of [[24, 4, -1], [37, 4, 1], [13, 12, -1], [47, 12, 1], [12, 22, -1], [48, 22, 1], [10, 56, -1], [50, 56, 1]] as const) {
      leaf(grid, x, y, way, green);
    }
    gem(grid, 30, 4, trim);
  }

  outline(grid, '#140a0e');
  return { grid };
}

/** A throne of carved stone, with horns, a red panel and a great gem. */
export function throne(colors: { stone: string; cloth: string; gold: string }): Piece {
  const grid = blank(60, 72);
  const stone = tones(colors.stone);
  const cloth = tones(colors.cloth);
  const gold = tones(colors.gold);
  const bone = tones('#cdbfa2');

  // Horns behind the back.
  polygon(grid, [[14, 24], [7, 19], [3, 11], [5, 1], [8, 10], [12, 14], [17, 16]], bone.base);
  stroke(grid, [5, 3], [5, 11], bone.shine);
  stroke(grid, [6, 13], [14, 21], bone.dark);
  polygon(grid, [[46, 24], [53, 19], [57, 11], [55, 1], [52, 10], [48, 14], [43, 16]], tones(bone.dark).base);
  stroke(grid, [54, 3], [54, 10], bone.base);

  // Tall back with a crown of points.
  polygon(grid, [[12, 60], [12, 17], [18, 9], [23, 14], [30, 2], [37, 14], [42, 9], [48, 17], [48, 60]], stone.base);
  stroke(grid, [13, 18], [13, 58], stone.light);
  stroke(grid, [47, 18], [47, 58], stone.dark);
  stroke(grid, [19, 10], [23, 14], stone.shine);
  stroke(grid, [29, 4], [24, 13], stone.shine);
  // Blocks and a few cracks.
  for (const y of [24, 36, 48]) {
    rect(grid, 13, y, 34, 1, stone.dark);
    rect(grid, 13, y + 1, 34, 1, stone.light);
  }
  for (const [x, y] of [[16, 25], [44, 25], [15, 37], [45, 37]]) rect(grid, x, y, 1, 10, stone.dark);
  stroke(grid, [40, 16], [44, 21], stone.deep);

  // Red panel framed in gold, and the gem above it.
  polygon(grid, [[19, 50], [19, 24], [30, 19], [41, 24], [41, 50]], gold.base);
  polygon(grid, [[20, 49], [20, 25], [30, 21], [40, 25], [40, 49]], cloth.base);
  polygon(grid, [[20, 49], [20, 25], [26, 23], [24, 49]], cloth.light);
  polygon(grid, [[40, 49], [40, 25], [35, 23], [36, 49]], cloth.dark);
  for (const y of [29, 36, 43]) gem(grid, 30, y, gold);
  ellipse(grid, 30, 13, 5, 5, gold.dark);
  gem(grid, 30, 13, tones('#e0402a'));

  // Seat.
  polygon(grid, [[16, 48], [44, 48], [47, 53], [13, 53]], cloth.light);
  rect(grid, 18, 49, 24, 1, cloth.shine);
  rect(grid, 14, 53, 32, 9, stone.base);
  rect(grid, 14, 53, 32, 1, gold.light);
  rect(grid, 18, 56, 24, 4, stone.dark);
  gem(grid, 30, 58, gold);

  // Arm blocks with golden claws.
  for (const [left, tone] of [[3, stone], [43, tones(stone.dark)]] as const) {
    rect(grid, left + 1, 42, 12, 20, tone.base);
    rect(grid, left + 1, 42, 2, 20, tone.light);
    rect(grid, left + 11, 42, 2, 20, tone.dark);
    rect(grid, left, 37, 14, 5, tone.light);
    rect(grid, left, 37, 14, 1, tone.shine);
    rect(grid, left, 41, 14, 1, tone.dark);
    for (const x of [2, 6, 10]) {
      rect(grid, left + x, 41, 2, 3, gold.base);
      dot(grid, left + x, 41, gold.shine);
    }
    ellipse(grid, left + 7, 52, 3, 4, tone.dark);
    ellipse(grid, left + 7, 52, 1.5, 2, gold.base);
  }

  // Two steps, with coins left on them.
  rect(grid, 5, 62, 50, 4, stone.base);
  rect(grid, 5, 62, 50, 1, stone.shine);
  rect(grid, 1, 66, 58, 6, tones(stone.dark).base);
  rect(grid, 1, 66, 58, 1, stone.light);
  rect(grid, 1, 70, 58, 2, stone.deep);
  for (const x of [12, 28, 44]) rect(grid, x, 67, 1, 3, stone.deep);
  for (const [x, y] of [[8, 64], [11, 65], [49, 65], [34, 65], [6, 69]]) {
    ellipse(grid, x, y, 2, 1.2, gold.base);
    dot(grid, x - 1, y - 1, gold.shine);
  }

  outline(grid, '#0c0605');
  return { grid };
}

/** A fat cushion on a woven mat, with a round bolster behind it. */
export function cushion(colors: { cloth: string; trim: string; mat: string }): Piece {
  const grid = blank(58, 32);
  const cloth = tones(colors.cloth);
  const trim = tones(colors.trim);
  const mat = tones(colors.mat);
  const bolster = tones('#5f6b45');

  // The mat.
  polygon(grid, [[5, 22], [53, 22], [58, 32], [0, 32]], mat.base);
  for (let y = 24; y < 31; y += 2) rect(grid, 4, y, 50, 1, mat.dark);
  for (let x = 6; x < 54; x += 5) stroke(grid, [x, 23], [x - 2, 30], mat.light);
  polygon(grid, [[1, 30], [57, 30], [58, 32], [0, 32]], cloth.dark);

  // The bolster, lying at the back.
  rect(grid, 14, 3, 30, 11, bolster.base);
  rect(grid, 14, 4, 30, 3, bolster.light);
  rect(grid, 16, 4, 24, 1, bolster.shine);
  rect(grid, 14, 11, 30, 3, bolster.dark);
  for (const x of [14, 44]) {
    ellipse(grid, x, 8.5, 4, 5.5, bolster.dark);
    ellipse(grid, x, 8.5, 2.5, 3.5, trim.base);
    dot(grid, x, 8, trim.shine);
  }
  for (const x of [22, 36]) rect(grid, x, 3, 2, 11, trim.base);

  // The cushion: sides, top and piping.
  ellipse(grid, 29, 21, 25, 8, cloth.dark);
  ellipse(grid, 29, 19, 25, 7.5, trim.base);
  ellipse(grid, 29, 18, 24, 6.8, cloth.base);
  ellipse(grid, 25, 16, 17, 4, cloth.light);
  ellipse(grid, 21, 15, 8, 1.8, cloth.shine);
  for (const [x, y] of [[13, 21], [45, 21], [20, 14], [39, 14]]) stroke(grid, [29, 18], [x, y], cloth.dark);
  ellipse(grid, 29, 18, 2.5, 1.8, trim.base);
  dot(grid, 28, 17, trim.shine);
  // Embroidery round the side.
  for (let x = 12; x < 48; x += 6) {
    const y = Math.round(21 + 6 * Math.sqrt(1 - ((x - 29) / 25) ** 2));
    rect(grid, x, y - 1, 2, 2, trim.light);
  }
  // Tassels.
  for (const x of [4, 54]) {
    ellipse(grid, x, 20, 2, 2, trim.base);
    for (const dx of [-2, 0, 2]) stroke(grid, [x, 21], [x + dx, 26], trim.dark);
    dot(grid, x - 1, 19, trim.shine);
  }

  outline(grid, '#160805');
  return { grid };
}

/** A seat inside an open lotus flower, on a jade base. */
export function lotusSeat(colors: { petal: string; base: string; gold: string }): Piece {
  const grid = blank(60, 46);
  const petal = tones(colors.petal);
  const jade = tones(colors.base);
  const gold = tones(colors.gold);

  /** One pointed petal, with its own edge so that petals stay apart. */
  const bloom = (x: number, bottom: number, tip: number, top: number, wide: number, color = petal) => {
    const shape = (more: number): Corner[] => [
      [x - wide / 2 - more, bottom],
      [x - wide - more, (bottom + top) / 2],
      [tip, top - more * 2],
      [x + wide + more, (bottom + top) / 2],
      [x + wide / 2 + more, bottom],
    ];
    polygon(grid, shape(1), color.dark);
    polygon(grid, shape(0), color.base);
    polygon(grid, [[x - wide / 2, bottom], [x - wide, (bottom + top) / 2], [tip, top], [x - 1, (bottom + top) / 2]], color.light);
    stroke(grid, [x, bottom - 2], [tip, top + 3], color.shine);
  };

  const behind = tones(shade(colors.petal, -0.18));
  bloom(12, 32, 5, 9, 7, behind);
  bloom(48, 32, 55, 9, 7, behind);
  bloom(21, 31, 17, 4, 8, behind);
  bloom(39, 31, 43, 4, 8, behind);
  bloom(30, 31, 30, 1, 9);

  // The golden heart of the flower, which is the seat.
  ellipse(grid, 30, 30, 20, 6, gold.dark);
  ellipse(grid, 30, 29, 19, 5, gold.base);
  ellipse(grid, 27, 28, 12, 2.5, gold.light);
  for (let x = 17; x < 45; x += 5) dot(grid, x, 30, gold.shine);

  // Petals opening towards the front.
  bloom(10, 39, 2, 24, 7);
  bloom(50, 39, 58, 24, 7);
  bloom(20, 40, 16, 28, 7);
  bloom(40, 40, 44, 28, 7);
  bloom(30, 41, 30, 31, 7);

  // Jade base with a golden band.
  ellipse(grid, 30, 41, 26, 4, jade.base);
  rect(grid, 6, 41, 48, 3, jade.dark);
  rect(grid, 8, 40, 44, 1, gold.base);
  rect(grid, 10, 44, 40, 2, jade.deep);
  for (let x = 12; x < 50; x += 7) rect(grid, x, 42, 3, 1, jade.shine);

  outline(grid, '#0c2a2a');
  return { grid };
}
