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
  const grid = blank(90, 102);
  const cloth = tones(colors.cloth);
  const wood = tones(colors.wood);
  const trim = tones(colors.trim);
  const shadow = tones(cloth.dark);

  // Back: a carved wooden frame around the upholstery, lit from the left.
  polygon(grid, [[16, 70], [16, 19], [19, 12], [27, 6], [36, 3], [54, 3], [63, 6], [71, 12], [74, 19], [74, 70]], wood.base);
  stroke(grid, [19, 13], [27, 7], wood.shine);
  stroke(grid, [27, 6], [36, 3], wood.shine);
  stroke(grid, [36, 3], [53, 3], wood.light);
  stroke(grid, [17, 19], [17, 62], wood.light);
  stroke(grid, [18, 19], [18, 62], wood.base);
  stroke(grid, [72, 18], [72, 62], wood.dark);
  stroke(grid, [73, 19], [73, 62], wood.deep);
  stroke(grid, [55, 4], [63, 7], wood.dark);
  // A carved crest on top.
  ellipse(grid, 45, 6, 7, 4.5, wood.light);
  ellipse(grid, 45, 6.5, 5, 3, wood.base);
  rect(grid, 44, 4, 3, 3, trim.base);
  dot(grid, 44, 4, trim.shine);
  for (const x of [34, 56]) {
    rect(grid, x, 5, 2, 1, wood.dark);
    dot(grid, x, 4, wood.shine);
  }

  // The upholstery, rounder in the middle (pillow shading would flatten it).
  polygon(grid, [[21, 67], [21, 21], [25, 14], [34, 9], [56, 9], [65, 14], [69, 21], [69, 67]], cloth.base);
  polygon(grid, [[21, 67], [21, 21], [25, 14], [30, 11], [27, 22], [27, 67]], cloth.light);
  stroke(grid, [22, 21], [22, 64], cloth.shine);
  polygon(grid, [[69, 67], [69, 21], [65, 14], [60, 11], [63, 22], [63, 67]], cloth.dark);
  stroke(grid, [68, 22], [68, 64], shadow.dark);
  stroke(grid, [34, 10], [55, 10], cloth.light);

  // Tufting: diamond creases between buttons, a highlight beside each crease.
  const buttons: Corner[] = [];
  if (motif !== 'stars') {
    for (const [y, xs] of [[19, [33, 45, 57]], [29, [27, 39, 51, 63]], [39, [33, 45, 57]], [49, [27, 39, 51, 63]], [59, [33, 45, 57]]] as const) {
      for (const x of xs) buttons.push([x, y]);
    }
  }
  if (motif === 'stars') {
    // A crescent moon and stars stitched on the back.
    ellipse(grid, 40, 28, 10.5, 10.5, trim.light);
    ellipse(grid, 40, 28, 9.5, 9.5, trim.base);
    ellipse(grid, 45, 25.5, 9, 9, cloth.base);
    for (const [x, y, reach] of [[57, 19, 4], [54, 40, 3], [32, 49, 4], [61, 55, 3], [34, 16, 2], [46, 58, 2]]) {
      star(grid, x, y, reach, trim);
    }
    for (const [x, y] of [[49, 52], [29, 38], [60, 31], [43, 62], [26, 58], [52, 13]]) dot(grid, x, y, trim.base);
  }
  for (const [x, y] of buttons) {
    for (const [nx, ny] of buttons) {
      if (ny !== y + 10 || Math.abs(nx - x) !== 6) continue;
      stroke(grid, [x, y], [nx, ny], cloth.dark);
      stroke(grid, [x + 1, y], [nx + 1, ny], cloth.light);
    }
  }
  for (const [x, y] of buttons) {
    ellipse(grid, x + 0.5, y + 0.5, 2.2, 2.2, cloth.deep);
    rect(grid, x, y - 1, 2, 2, trim.base);
    dot(grid, x, y - 1, trim.shine);
    dot(grid, x + 1, y, trim.dark);
  }

  // Arms: a roll on top of each side, darker on the right (the light comes from the left).
  for (const [left, tone] of [[3, cloth], [64, shadow]] as const) {
    rect(grid, left + 3, 54, 17, 28, tone.base);
    rect(grid, left + 3, 54, 3, 28, tone.light);
    rect(grid, left + 17, 54, 3, 28, tone.dark);
    polygon(grid, [[left, 51], [left + 4, 44], [left + 19, 44], [left + 23, 51], [left + 21, 58], [left + 1, 58]], tone.base);
    rect(grid, left + 5, 45, 13, 2, tone.shine);
    rect(grid, left + 3, 47, 3, 1, tone.light);
    rect(grid, left + 1, 56, 21, 2, tone.dark);
    // The rolled front, with its spiral.
    ellipse(grid, left + 11.5, 52, 7, 6, tone === cloth ? cloth.light : cloth.base);
    ellipse(grid, left + 11.5, 52, 4.5, 3.8, tone.base);
    ellipse(grid, left + 11.5, 52.5, 2.5, 2, tone.dark);
    rect(grid, left + 10, 50, 3, 1, trim.light);
    // A wooden post at the front of the arm, with nail heads.
    rect(grid, left + 8, 61, 8, 21, wood.base);
    rect(grid, left + 8, 61, 2, 21, wood.light);
    rect(grid, left + 14, 61, 2, 21, wood.dark);
    for (const y of [64, 71, 78]) {
      dot(grid, left + 11, y, trim.light);
      dot(grid, left + 12, y + 1, trim.dark);
    }
  }

  // Seat cushion: top, piping and front.
  polygon(grid, [[25, 60], [65, 60], [69, 69], [21, 69]], cloth.light);
  rect(grid, 28, 61, 34, 1, cloth.shine);
  stroke(grid, [64, 61], [68, 68], cloth.base);
  rect(grid, 21, 69, 48, 1, trim.base);
  rect(grid, 21, 70, 48, 10, cloth.base);
  rect(grid, 21, 70, 48, 1, cloth.light);
  rect(grid, 21, 77, 48, 3, cloth.dark);
  for (let x = 25; x < 67; x += 7) {
    dot(grid, x, 69, trim.shine);
    dot(grid, x + 1, 69, trim.light);
  }

  // Wooden rail with carved notches, and turned legs.
  rect(grid, 6, 81, 78, 8, wood.base);
  rect(grid, 6, 81, 78, 1, wood.shine);
  rect(grid, 6, 82, 78, 1, wood.light);
  rect(grid, 6, 87, 78, 2, wood.dark);
  for (let x = 25; x < 66; x += 9) {
    rect(grid, x, 84, 5, 1, wood.deep);
    rect(grid, x, 85, 5, 1, wood.light);
  }
  // Back legs, in the shadow.
  for (const x of [25, 59]) rect(grid, x, 89, 6, 8, wood.deep);
  for (const x of [7, 72]) {
    rect(grid, x, 89, 11, 3, wood.base);
    rect(grid, x + 3, 92, 5, 4, wood.dark);
    ellipse(grid, x + 5.5, 97.5, 5, 3, wood.base);
    rect(grid, x + 3, 100, 5, 2, wood.dark);
    rect(grid, x + 1, 89, 3, 1, wood.shine);
    rect(grid, x + 3, 92, 1, 4, wood.light);
    rect(grid, x + 2, 96, 3, 1, wood.light);
    dot(grid, x + 2, 97, wood.shine);
  }

  if (motif === 'leaves') {
    const green = tones('#7fae45');
    for (const [x, y, way] of [[36, 6, -1], [55, 6, 1], [19, 18, -1], [71, 18, 1], [17, 32, -1], [73, 32, 1], [17, 46, -1], [73, 46, 1], [14, 84, -1], [76, 84, 1]] as const) {
      leaf(grid, x, y, way, green);
    }
    gem(grid, 45, 6, trim);
  }

  outline(grid, '#140a0e');
  return { grid };
}

/** A throne of carved stone, with horns, a red panel and a great gem. */
export function throne(colors: { stone: string; cloth: string; gold: string }): Piece {
  const grid = blank(90, 108);
  const stone = tones(colors.stone);
  const shadow = tones(stone.dark);
  const cloth = tones(colors.cloth);
  const gold = tones(colors.gold);
  const bone = tones('#cdbfa2');
  const ruby = tones('#e0402a');

  // Horns behind the back, ringed near the root.
  polygon(grid, [[22, 37], [11, 30], [5, 18], [7, 2], [11, 14], [17, 21], [27, 25]], bone.base);
  polygon(grid, [[22, 37], [11, 30], [5, 18], [6, 14], [12, 25], [24, 32]], bone.dark);
  stroke(grid, [7, 5], [9, 14], bone.shine);
  stroke(grid, [9, 14], [16, 21], bone.shine);
  polygon(grid, [[68, 37], [79, 30], [85, 18], [83, 2], [79, 14], [73, 21], [63, 25]], bone.dark);
  polygon(grid, [[68, 37], [79, 30], [85, 18], [84, 14], [78, 25], [66, 32]], bone.deep);
  stroke(grid, [82, 5], [80, 14], bone.base);
  for (const [x, y] of [[9, 22], [13, 26], [17, 29]]) {
    stroke(grid, [x, y], [x + 3, y - 4], bone.deep);
    stroke(grid, [89 - x, y], [86 - x, y - 4], bone.deep);
  }

  // Tall back with a crown of points.
  polygon(grid, [[18, 92], [18, 26], [27, 13], [35, 21], [45, 3], [55, 21], [63, 13], [72, 26], [72, 92]], stone.base);
  polygon(grid, [[18, 92], [18, 26], [27, 13], [29, 15], [23, 28], [23, 92]], stone.light);
  polygon(grid, [[72, 92], [72, 26], [63, 13], [62, 14], [67, 28], [67, 92]], stone.dark);
  polygon(grid, [[45, 3], [55, 21], [50, 21], [45, 9]], stone.dark);
  for (const [from, to] of [[[19, 26], [27, 14]], [[36, 20], [45, 4]]] as [Corner, Corner][]) stroke(grid, from, to, stone.shine);
  // Blocks, and a few cracks and chips.
  for (const y of [38, 54, 70]) {
    rect(grid, 19, y, 53, 1, stone.deep);
    rect(grid, 19, y + 1, 48, 1, stone.light);
  }
  for (const [x, y] of [[23, 39], [67, 39], [21, 55], [69, 55]]) rect(grid, x, y, 1, 15, stone.deep);
  for (const [from, to] of [[[60, 22], [64, 28]], [[64, 28], [63, 34]], [[24, 60], [21, 66]]] as [Corner, Corner][]) {
    stroke(grid, from, to, stone.deep);
    stroke(grid, [from[0] + 1, from[1]], [to[0] + 1, to[1]], stone.light);
  }

  // Red panel framed in gold, with a diamond pattern.
  polygon(grid, [[27, 76], [27, 37], [45, 29], [63, 37], [63, 76]], gold.dark);
  polygon(grid, [[27, 76], [27, 37], [45, 29], [62, 37], [62, 76]], gold.base);
  stroke(grid, [28, 37], [44, 30], gold.shine);
  rect(grid, 27, 37, 1, 38, gold.shine);
  polygon(grid, [[30, 76], [30, 39], [45, 32], [60, 39], [60, 76]], cloth.deep);
  polygon(grid, [[31, 76], [31, 40], [45, 33], [59, 40], [59, 76]], cloth.base);
  polygon(grid, [[31, 76], [31, 40], [38, 37], [36, 76]], cloth.light);
  polygon(grid, [[59, 76], [59, 40], [53, 37], [54, 76]], cloth.dark);
  for (const y of [42, 52, 62]) {
    for (const way of [-1, 1]) {
      stroke(grid, [45, y - 4], [45 + 12 * way, y + 5], cloth.dark);
      stroke(grid, [45 + 12 * way, y + 5], [45, y + 14], cloth.dark);
    }
    gem(grid, 44, y + 1, gold, 1.3);
  }
  // The great gem in its golden setting.
  ellipse(grid, 45, 20, 8, 8, gold.dark);
  ellipse(grid, 44.5, 19.5, 7, 7, gold.light);
  ellipse(grid, 45, 20, 5.5, 5.5, ruby.deep);
  gem(grid, 44, 20, ruby, 1.5);

  // Seat: a thick cushion on a carved block.
  polygon(grid, [[24, 71], [66, 71], [71, 80], [19, 80]], cloth.light);
  rect(grid, 26, 72, 36, 1, cloth.shine);
  rect(grid, 19, 78, 52, 3, cloth.dark);
  rect(grid, 20, 81, 50, 13, stone.base);
  rect(grid, 20, 81, 50, 2, gold.base);
  rect(grid, 20, 81, 50, 1, gold.shine);
  rect(grid, 27, 85, 36, 7, stone.deep);
  rect(grid, 28, 86, 34, 5, stone.dark);
  for (const x of [34, 55]) rect(grid, x, 88, 3, 1, stone.light);
  gem(grid, 44, 88, gold, 1.3);

  // Arm blocks with golden claws.
  for (const [left, tone] of [[4, stone], [65, shadow]] as const) {
    rect(grid, left + 1, 63, 19, 31, tone.base);
    rect(grid, left + 1, 63, 3, 31, tone.light);
    rect(grid, left + 16, 63, 4, 31, tone.dark);
    rect(grid, left - 1, 55, 22, 8, tone.light);
    rect(grid, left - 1, 55, 22, 1, tone.shine);
    rect(grid, left - 1, 60, 22, 3, tone.dark);
    for (const x of [2, 9, 16]) {
      polygon(grid, [[left + x - 1, 59], [left + x + 3, 59], [left + x + 2, 67], [left + x, 67]], gold.base);
      rect(grid, left + x - 1, 59, 1, 4, gold.shine);
      dot(grid, left + x + 1, 66, gold.dark);
    }
    // A dragon's eye carved on the front.
    ellipse(grid, left + 10.5, 78, 6, 6.5, tone.dark);
    ellipse(grid, left + 10.5, 78, 4.5, 5, gold.dark);
    ellipse(grid, left + 10, 77.5, 3.5, 4, gold.light);
    rect(grid, left + 10, 74, 1, 8, '#1a0806');
    rect(grid, left + 5, 89, 11, 1, tone.deep);
  }

  // Two steps, with coins left on them.
  rect(grid, 7, 94, 76, 6, stone.base);
  rect(grid, 7, 94, 76, 1, stone.shine);
  rect(grid, 7, 98, 76, 2, stone.dark);
  rect(grid, 1, 100, 88, 8, shadow.base);
  rect(grid, 1, 100, 88, 1, stone.light);
  rect(grid, 1, 106, 88, 2, stone.deep);
  for (const x of [17, 41, 66]) rect(grid, x, 101, 1, 5, stone.deep);
  for (const [x, w] of [[24, 8], [50, 6], [74, 7]]) rect(grid, x, 103, w, 1, stone.dark);
  for (const [x, y] of [[12, 97], [17, 98], [14, 95], [73, 98], [51, 98], [8, 104], [80, 104], [76, 105]]) {
    ellipse(grid, x, y, 3, 1.8, gold.dark);
    ellipse(grid, x, y - 0.5, 2.5, 1.3, gold.light);
    dot(grid, x - 1, y - 1, gold.shine);
  }

  outline(grid, '#0c0605');
  return { grid };
}

/** A fat cushion on a woven mat, with a round bolster behind it. */
export function cushion(colors: { cloth: string; trim: string; mat: string }): Piece {
  const grid = blank(90, 52);
  const cloth = tones(colors.cloth);
  const trim = tones(colors.trim);
  const mat = tones(colors.mat);
  const bolster = tones('#5f6b45');

  // The mat: woven straw with a cloth edge.
  polygon(grid, [[8, 35], [82, 35], [90, 52], [0, 52]], mat.base);
  for (let y = 36; y < 49; y += 3) {
    rect(grid, 0, y, 90, 1, mat.dark);
    for (let x = (y % 2) * 4; x < 90; x += 8) rect(grid, x, y + 1, 4, 1, mat.light);
  }
  // What the weave painted outside the mat is cleared again.
  for (let y = 35; y < 52; y++) {
    const edge = Math.round(8 - ((y - 35) * 8) / 17);
    rect(grid, 0, y, edge, 1, '');
    rect(grid, 90 - edge, y, edge, 1, '');
  }
  polygon(grid, [[2, 48], [88, 48], [90, 52], [0, 52]], cloth.dark);
  rect(grid, 2, 48, 86, 1, trim.base);
  for (let x = 6; x < 86; x += 8) rect(grid, x, 50, 3, 1, trim.dark);

  // The bolster, lying at the back.
  rect(grid, 22, 4, 46, 18, bolster.base);
  rect(grid, 22, 5, 46, 5, bolster.light);
  rect(grid, 25, 6, 38, 1, bolster.shine);
  rect(grid, 22, 17, 46, 5, bolster.dark);
  for (let x = 41; x < 52; x += 4) {
    rect(grid, x, 11, 2, 2, trim.base);
    dot(grid, x + 2, 13, trim.dark);
  }
  for (const x of [33, 55]) {
    rect(grid, x, 4, 4, 18, trim.base);
    rect(grid, x, 5, 4, 2, trim.shine);
    rect(grid, x, 18, 4, 4, trim.dark);
  }
  for (const x of [22, 68]) {
    ellipse(grid, x, 13, 6, 9, bolster.dark);
    ellipse(grid, x, 13, 5, 8, bolster.base);
    ellipse(grid, x, 13, 3, 5, trim.base);
    ellipse(grid, x, 13, 1.5, 2.5, trim.dark);
    dot(grid, x - 2, 10, trim.shine);
  }

  // The cushion: sides, piping and top, puffed up and lit from the left.
  ellipse(grid, 45, 34.5, 38, 12.5, cloth.deep);
  ellipse(grid, 45, 33, 38, 12, cloth.dark);
  ellipse(grid, 45, 30, 38.5, 11.5, trim.dark);
  ellipse(grid, 45, 29, 38.5, 11.5, trim.base);
  ellipse(grid, 45, 28.5, 37, 10.5, cloth.dark);
  ellipse(grid, 44, 28, 35.5, 10, cloth.base);
  ellipse(grid, 38, 25.5, 26, 6.5, cloth.light);
  ellipse(grid, 31, 23.5, 12, 2.6, cloth.shine);
  // Folds gathered at the button.
  for (const [x, y] of [[20, 33], [70, 33], [31, 21], [60, 21], [45, 37], [13, 27], [76, 27]]) {
    const near: Corner = [Math.round(45 + (x - 45) * 0.65), Math.round(28 + (y - 28) * 0.65)];
    stroke(grid, [45, 28], near, cloth.dark);
    stroke(grid, [45, 29], [near[0], near[1] + 1], cloth.light);
  }
  ellipse(grid, 45, 28.5, 4.5, 3, cloth.deep);
  ellipse(grid, 45, 28, 3.5, 2.4, trim.base);
  rect(grid, 43, 26, 3, 1, trim.shine);
  // Embroidery round the side: small golden waves.
  for (let x = 15; x < 77; x += 7) {
    const y = Math.round(31 + 12 * Math.sqrt(1 - ((x - 45) / 38) ** 2));
    rect(grid, x - 1, y, 3, 1, trim.light);
    dot(grid, x - 2, y + 1, trim.base);
    dot(grid, x + 2, y + 1, trim.base);
  }
  // Tassels.
  for (const x of [6, 83]) {
    ellipse(grid, x, 31, 3, 3, trim.base);
    dot(grid, x - 1, 29, trim.shine);
    rect(grid, x - 2, 34, 5, 1, cloth.base);
    for (let dx = -3; dx <= 3; dx++) stroke(grid, [x + Math.sign(dx), 35], [x + dx, 42], dx % 2 ? trim.dark : trim.light);
  }

  outline(grid, '#160805');
  return { grid };
}

/** A seat inside an open lotus flower, on a jade base. */
export function lotusSeat(colors: { petal: string; base: string; gold: string }): Piece {
  const grid = blank(90, 72);
  const petal = tones(colors.petal);
  const jade = tones(colors.base);
  const gold = tones(colors.gold);

  /** One pointed petal, with its own edge so that petals stay apart. */
  const bloom = (x: number, bottom: number, tip: number, top: number, wide: number, color = petal) => {
    const half = (bottom + top) / 2;
    const shape = (more: number): Corner[] => [
      [x - wide / 2 - more, bottom],
      [x - wide - more, half + 3],
      [x - wide * 0.8 + (tip - x) * 0.4 - more, half - (bottom - top) * 0.2],
      [tip, top - more * 2],
      [x + wide * 0.8 + (tip - x) * 0.4 + more, half - (bottom - top) * 0.2],
      [x + wide + more, half + 3],
      [x + wide / 2 + more, bottom],
    ];
    polygon(grid, shape(1), color.deep);
    polygon(grid, shape(0), color.base);
    const [, side, shoulder] = shape(0);
    polygon(grid, [[x - wide / 2, bottom], side, shoulder, [tip, top], [x - 2, half]], color.light);
    // Paler towards the tip, with veins.
    stroke(grid, [x, bottom - 2], [tip, top + 4], color.shine);
    stroke(grid, [Math.round(x - wide * 0.4), bottom - 3], [Math.round((x + tip) / 2 - wide * 0.4), Math.round(half - 2)], color.shine);
    stroke(grid, [Math.round(x + wide * 0.4), bottom - 3], [Math.round((x + tip) / 2 + wide * 0.4), Math.round(half - 2)], color.dark);
    rect(grid, tip - 1, top + 2, 2, 2, color.shine);
  };

  const behind = tones(shade(colors.petal, -0.18));
  bloom(18, 49, 7, 15, 10, behind);
  bloom(72, 49, 82, 15, 10, behind);
  bloom(32, 48, 26, 7, 11, behind);
  bloom(58, 48, 64, 7, 11, behind);
  bloom(45, 48, 45, 3, 13);

  // The golden heart of the flower, which is the seat.
  ellipse(grid, 45, 46, 31, 9.5, gold.deep);
  ellipse(grid, 45, 45, 30, 8.5, gold.dark);
  ellipse(grid, 45, 44, 29, 7.5, gold.base);
  ellipse(grid, 40, 42.5, 19, 4.5, gold.light);
  ellipse(grid, 35, 41.5, 9, 1.8, gold.shine);
  for (let x = 22; x < 70; x += 6) {
    const y = Math.round(44 + 5.5 * Math.sqrt(1 - ((x - 45) / 29) ** 2));
    rect(grid, x, y - 1, 2, 2, gold.shine);
    dot(grid, x + 1, y + 1, gold.deep);
  }

  // Petals opening towards the front.
  bloom(14, 61, 3, 37, 10);
  bloom(75, 61, 86, 37, 10);
  bloom(29, 62, 23, 44, 10);
  bloom(61, 62, 67, 44, 10);
  bloom(45, 63, 45, 47, 11);

  // Jade base with a golden band.
  ellipse(grid, 45, 63, 40, 5, jade.base);
  rect(grid, 7, 63, 76, 5, jade.dark);
  rect(grid, 7, 63, 76, 1, jade.light);
  rect(grid, 9, 61, 72, 2, gold.base);
  rect(grid, 9, 61, 72, 1, gold.shine);
  rect(grid, 13, 68, 64, 4, jade.deep);
  rect(grid, 13, 68, 64, 1, jade.base);
  for (let x = 13; x < 76; x += 9) {
    rect(grid, x, 65, 5, 1, jade.shine);
    rect(grid, x + 1, 66, 5, 1, jade.deep);
  }

  outline(grid, '#0c2a2a');
  return { grid };
}
