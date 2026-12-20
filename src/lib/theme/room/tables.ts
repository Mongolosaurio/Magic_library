// Tables and what lies on them.
import { blank } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import { gem, leaf } from './ornaments';
import type { Piece } from './piece';

export interface DeskColors {
  wood: string;
  /** Cover of the open book. */
  cloth: string;
  metal: string;
}

/**
 * A writing desk with a drawer and turned legs, an open book, ink and quill. The right
 * of its top is kept free for the pile of books you want to read.
 */
export function desk(colors: DeskColors, vine = false): Piece {
  const grid = blank(93, 87);
  const wood = tones(colors.wood);
  const cloth = tones(colors.cloth);
  const metal = tones(colors.metal);
  const paper = tones('#e8dab4');

  // Top, seen slightly from above, with the grain of the wood.
  polygon(grid, [[9, 30], [84, 30], [92, 43], [1, 43]], wood.light);
  rect(grid, 10, 30, 73, 1, wood.shine);
  for (const [x, y, w] of [[13, 33, 18], [40, 32, 14], [63, 36, 19], [7, 40, 13], [33, 39, 24], [70, 41, 15], [22, 36, 9]]) {
    rect(grid, x, y, w, 1, wood.base);
  }
  for (const [x, y] of [[55, 34], [18, 38], [80, 38]]) rect(grid, x, y, 3, 1, wood.shine);
  // Front edge, with a moulding.
  rect(grid, 1, 43, 91, 6, wood.base);
  rect(grid, 1, 43, 91, 1, wood.shine);
  rect(grid, 1, 45, 91, 1, wood.light);
  rect(grid, 1, 47, 91, 2, wood.dark);

  // Apron with a drawer and its brass knob, and carved panels at the sides.
  rect(grid, 7, 49, 79, 17, wood.dark);
  rect(grid, 7, 49, 79, 1, wood.deep);
  rect(grid, 27, 51, 39, 13, wood.deep);
  rect(grid, 29, 53, 35, 9, wood.base);
  rect(grid, 29, 53, 35, 1, wood.light);
  rect(grid, 29, 61, 35, 1, wood.dark);
  rect(grid, 29, 53, 1, 9, wood.light);
  ellipse(grid, 46.5, 57.5, 3.5, 2.8, metal.base);
  ellipse(grid, 46.5, 58, 2, 1.5, metal.dark);
  dot(grid, 45, 56, metal.shine);
  for (const x of [12, 72]) {
    rect(grid, x, 53, 9, 9, wood.deep);
    rect(grid, x + 1, 54, 7, 7, wood.base);
    rect(grid, x + 1, 54, 7, 1, wood.light);
    rect(grid, x + 3, 56, 3, 3, wood.dark);
    dot(grid, x + 3, 56, wood.light);
  }

  // Stretcher behind, then turned legs.
  rect(grid, 17, 75, 59, 3, wood.deep);
  rect(grid, 17, 75, 59, 1, wood.dark);
  for (const x of [7, 75]) {
    rect(grid, x, 66, 11, 4, wood.base);
    rect(grid, x + 1, 66, 2, 4, wood.shine);
    rect(grid, x + 3, 70, 5, 4, wood.dark);
    rect(grid, x + 3, 70, 1, 4, wood.light);
    ellipse(grid, x + 5.5, 77, 5, 3, wood.base);
    rect(grid, x + 2, 76, 2, 1, wood.shine);
    rect(grid, x + 3, 80, 5, 3, wood.dark);
    rect(grid, x + 1, 83, 9, 4, wood.base);
    rect(grid, x + 1, 83, 9, 1, wood.light);
    rect(grid, x + 1, 86, 9, 1, wood.dark);
  }

  // An open book, its pages curving towards the spine.
  polygon(grid, [[25, 27], [57, 27], [60, 41], [22, 41]], cloth.base);
  rect(grid, 22, 40, 39, 1, cloth.dark);
  polygon(grid, [[27, 25], [40, 27], [40, 39], [24, 38]], paper.base);
  polygon(grid, [[42, 27], [55, 25], [58, 38], [42, 39]], paper.light);
  stroke(grid, [27, 25], [39, 27], paper.shine);
  stroke(grid, [40, 27], [40, 38], paper.dark);
  stroke(grid, [41, 27], [41, 38], paper.dark);
  for (const y of [29, 32, 35]) {
    stroke(grid, [28, y - 1], [37, y], '#8a6a46');
    stroke(grid, [44, y], [54, y - 1], '#8a6a46');
  }
  stroke(grid, [44, 37], [50, 37], '#8a6a46');
  rect(grid, 47, 38, 3, 7, cloth.light);
  rect(grid, 49, 38, 1, 7, cloth.dark);

  // Inkwell and quill.
  rect(grid, 79, 29, 8, 9, '#27324f');
  rect(grid, 79, 29, 2, 9, '#3a4a72');
  rect(grid, 80, 26, 6, 3, metal.base);
  dot(grid, 80, 26, metal.shine);
  dot(grid, 80, 32, '#7f92c8');
  stroke(grid, [84, 26], [90, 4], paper.dark);
  polygon(grid, [[85, 21], [82, 12], [88, 2], [91, 3], [91, 10]], paper.shine);
  stroke(grid, [86, 18], [90, 5], paper.base);
  for (const [x, y] of [[83, 14], [84, 11], [86, 7]]) dot(grid, x, y, paper.base);

  if (vine) {
    // A creeper that has climbed one leg and runs along the edge.
    const green = tones('#6f9e3c');
    const path = [[83, 84], [79, 76], [84, 68], [80, 59], [83, 49], [70, 47], [57, 50], [44, 47], [32, 48], [20, 46]] as const;
    for (let i = 0; i + 1 < path.length; i++) stroke(grid, [...path[i]], [...path[i + 1]], green.dark);
    for (const [x, y, way] of [[87, 78, 1], [76, 70, -1], [87, 62, 1], [76, 54, -1], [65, 44, -1], [51, 52, 1], [38, 45, -1], [27, 51, -1], [16, 48, -1]] as const) {
      leaf(grid, x, y, way, green);
    }
    for (const [x, y] of [[78, 47], [48, 47], [24, 46]]) rect(grid, x, y, 2, 2, '#f0d878');
  }

  outline(grid, '#160b05');
  return { grid, candle: { x: 12, y: 37 }, books: { x: 70, y: 41 } };
}

/** A round table on three feet, holding a globe in its brass ring. */
export function globeTable(colors: { wood: string; metal: string }): Piece {
  const grid = blank(86, 100);
  const wood = tones(colors.wood);
  const shadow = tones(wood.dark);
  const metal = tones(colors.metal);
  const sea = tones('#2f6fc0');
  const land = tones('#4fa37a');
  const paper = tones('#e8dab4');

  // The ring around the globe, and its stand.
  ellipse(grid, 55, 27, 25.5, 25.5, metal.dark);
  ellipse(grid, 54.5, 26.5, 25, 25, metal.base);
  ellipse(grid, 55, 27, 22.5, 22.5, '');
  stroke(grid, [36, 11], [44, 4], metal.shine);
  stroke(grid, [33, 16], [36, 11], metal.shine);
  for (let step = 0; step < 24; step++) {
    const angle = (step * Math.PI) / 12;
    dot(grid, Math.floor(55 + Math.cos(angle) * 24), Math.floor(27 + Math.sin(angle) * 24), metal.deep);
  }
  rect(grid, 52, 50, 7, 9, metal.base);
  rect(grid, 52, 50, 2, 9, metal.shine);
  rect(grid, 57, 50, 2, 9, metal.dark);

  // Sea, shaded towards the lower right, then the continents.
  ellipse(grid, 55, 27, 20.5, 20.5, sea.deep);
  ellipse(grid, 54, 26, 19.5, 19.5, sea.dark);
  ellipse(grid, 52, 24, 17.5, 17.5, sea.base);
  ellipse(grid, 48, 20, 10.5, 10.5, sea.light);
  polygon(grid, [[38, 17], [42, 11], [49, 8], [56, 10], [53, 14], [57, 17], [60, 21], [54, 24], [50, 28], [45, 25], [38, 26], [36, 22]], land.base);
  polygon(grid, [[38, 17], [42, 11], [49, 8], [52, 9], [45, 14], [42, 20], [37, 23]], land.light);
  polygon(grid, [[51, 30], [58, 32], [61, 36], [57, 42], [53, 46], [50, 40], [49, 34]], land.base);
  polygon(grid, [[51, 30], [55, 31], [52, 38], [50, 40], [49, 34]], land.light);
  polygon(grid, [[63, 12], [69, 16], [73, 23], [72, 31], [67, 28], [65, 22], [61, 17]], land.dark);
  polygon(grid, [[67, 36], [71, 34], [68, 40], [65, 41]], land.dark);
  stroke(grid, [42, 12], [47, 9], land.shine);
  for (const [x, y] of [[47, 17], [52, 20], [54, 36]]) rect(grid, x, y, 2, 1, land.dark);
  // Lines of the map, and the light on the varnish.
  for (let x = 37; x < 73; x += 3) {
    const bend = Math.round(27 + 3 * Math.sqrt(Math.max(0, 1 - ((x - 55) / 20) ** 2)));
    dot(grid, x, bend, sea.shine);
  }
  ellipse(grid, 43, 14, 2.5, 2, '#e8f4ff');
  for (const [x, y] of [[55, 4], [55, 50]]) {
    ellipse(grid, x, y, 2.5, 2.5, metal.light);
    dot(grid, x - 1, y - 1, metal.shine);
  }

  // Table top and its edge, inlaid with brass stars.
  ellipse(grid, 43, 63, 42, 7, wood.base);
  ellipse(grid, 43, 61.5, 41, 6.5, wood.light);
  for (const [x, y, w] of [[18, 58, 16], [10, 62, 12], [60, 65, 14], [34, 66, 16]]) rect(grid, x, y, w, 1, wood.base);
  rect(grid, 22, 56, 18, 1, wood.shine);
  rect(grid, 2, 63, 82, 5, wood.base);
  rect(grid, 4, 68, 78, 3, wood.dark);
  ellipse(grid, 43, 61, 39, 5.8, wood.light);
  rect(grid, 2, 64, 82, 1, wood.shine);
  for (let x = 9; x < 80; x += 8) {
    rect(grid, x, 66, 3, 1, metal.light);
    dot(grid, x + 1, 65, metal.shine);
    dot(grid, x + 1, 67, metal.base);
  }
  ellipse(grid, 55.5, 60, 13, 3.4, metal.dark);
  ellipse(grid, 55, 59, 12, 2.8, metal.base);
  ellipse(grid, 52, 58.5, 7, 1.3, metal.shine);
  rect(grid, 52, 54, 7, 5, metal.base);
  rect(grid, 52, 54, 2, 5, metal.shine);

  // A rolled star chart lying beside the globe.
  rect(grid, 22, 59, 19, 5, paper.base);
  rect(grid, 22, 59, 19, 1, paper.shine);
  rect(grid, 22, 63, 19, 1, paper.dark);
  ellipse(grid, 22, 61.5, 1.8, 2.5, paper.dark);
  rect(grid, 30, 59, 3, 5, '#7a2f4e');
  rect(grid, 30, 59, 1, 5, '#a8527a');

  // Turned column.
  rect(grid, 36, 71, 14, 3, wood.dark);
  rect(grid, 36, 71, 14, 1, wood.light);
  ellipse(grid, 43, 79, 9, 5.5, wood.base);
  ellipse(grid, 40, 78, 4, 4, wood.light);
  ellipse(grid, 39, 77, 1.5, 2, wood.shine);
  ellipse(grid, 49, 80, 2.5, 3.5, wood.dark);
  rect(grid, 38, 84, 10, 8, wood.base);
  rect(grid, 38, 84, 2, 8, wood.light);
  rect(grid, 46, 84, 2, 8, wood.dark);
  rect(grid, 36, 83, 14, 2, metal.base);
  rect(grid, 36, 83, 14, 1, metal.shine);
  // Three curved feet with brass tips.
  polygon(grid, [[38, 88], [48, 88], [47, 100], [39, 100]], wood.dark);
  rect(grid, 41, 89, 2, 8, wood.base);
  polygon(grid, [[38, 86], [38, 93], [27, 96], [19, 100], [11, 100], [15, 95], [27, 90]], wood.base);
  stroke(grid, [37, 87], [27, 91], wood.shine);
  stroke(grid, [27, 91], [16, 95], wood.light);
  polygon(grid, [[48, 86], [48, 93], [59, 96], [67, 100], [75, 100], [71, 95], [59, 90]], shadow.base);
  stroke(grid, [49, 88], [59, 91], wood.light);
  for (const x of [11, 39, 67]) {
    rect(grid, x, 97, 8, 3, metal.base);
    rect(grid, x, 97, 8, 1, metal.shine);
  }

  outline(grid, '#050813');
  return { grid, candle: { x: 12, y: 61 }, books: { x: 33, y: 64 } };
}

/** An open chest heaped with coins and gems. */
export function treasureChest(colors: { wood: string; iron: string; gold: string }): Piece {
  const grid = blank(94, 82);
  const wood = tones(colors.wood);
  const iron = tones(colors.iron);
  const gold = tones(colors.gold);

  // The open lid, seen from inside: a wooden rim and red lining.
  polygon(grid, [[10, 45], [10, 20], [15, 11], [22, 6], [31, 4], [63, 4], [72, 6], [79, 11], [84, 20], [84, 45]], wood.base);
  polygon(grid, [[16, 45], [16, 22], [21, 15], [32, 10], [62, 10], [73, 15], [78, 22], [78, 45]], '#2e0c0a');
  polygon(grid, [[18, 45], [18, 23], [23, 17], [33, 12], [61, 12], [71, 17], [76, 23], [76, 45]], '#5a1a14');
  for (const x of [38, 47, 56]) rect(grid, x, 12, 1, 22, '#43120e');
  stroke(grid, [11, 20], [16, 11], wood.shine);
  stroke(grid, [16, 11], [31, 5], wood.shine);
  stroke(grid, [31, 5], [62, 5], wood.light);
  stroke(grid, [83, 20], [83, 44], wood.dark);
  for (const [x, y, w] of [[35, 7, 10], [50, 8, 9]]) rect(grid, x, y, w, 1, wood.dark);
  for (const x of [25, 64]) {
    rect(grid, x, 5, 5, 38, iron.base);
    rect(grid, x, 5, 1, 38, iron.light);
    rect(grid, x + 4, 5, 1, 38, iron.dark);
    for (const y of [9, 18, 27]) {
      rect(grid, x + 1, y, 3, 2, iron.dark);
      rect(grid, x + 1, y, 2, 1, iron.shine);
    }
  }

  // The hoard: a heap, then coins one by one, then gems and a crown.
  ellipse(grid, 47, 43, 34, 12, gold.deep);
  polygon(grid, [[15, 45], [26, 35], [36, 29], [43, 27], [55, 31], [66, 33], [79, 45]], gold.dark);
  const coins = [
    [42, 29], [36, 32], [49, 32], [56, 34], [30, 35], [43, 35], [64, 36], [37, 38], [51, 38], [25, 39], [58, 40], [70, 40],
    [31, 42], [44, 42], [20, 43], [65, 43], [75, 44], [52, 44], [38, 45], [26, 45], [59, 45],
  ];
  for (const [x, y] of coins) {
    ellipse(grid, x, y + 1, 4, 2.6, gold.deep);
    ellipse(grid, x, y, 4, 2.4, gold.base);
    ellipse(grid, x - 0.5, y - 0.4, 2.8, 1.4, gold.light);
    rect(grid, x - 2, y - 1, 2, 1, gold.shine);
  }
  // A crown lost among the coins.
  polygon(grid, [[38, 27], [36, 16], [41, 21], [45, 13], [49, 21], [54, 16], [52, 27]], gold.base);
  polygon(grid, [[38, 27], [36, 16], [41, 21], [43, 18], [43, 27]], gold.light);
  rect(grid, 38, 25, 14, 3, gold.light);
  rect(grid, 38, 25, 14, 1, gold.shine);
  for (const [x, y] of [[36, 15], [45, 12], [54, 15]]) ellipse(grid, x, y, 1.8, 1.8, '#e0402a');
  rect(grid, 44, 26, 2, 2, '#3a8ae0');
  gem(grid, 30, 34, tones('#e0402a'), 1.5);
  gem(grid, 60, 37, tones('#3a8ae0'), 1.5);
  gem(grid, 45, 40, tones('#3fc06a'), 1.4);

  // The box, with boards, iron bands and a golden lock.
  rect(grid, 9, 49, 76, 26, wood.base);
  for (const y of [57, 66]) {
    rect(grid, 9, y, 76, 1, wood.deep);
    rect(grid, 9, y + 1, 76, 1, wood.light);
  }
  for (const [x, y, w] of [[31, 53, 8], [58, 54, 7], [30, 61, 6], [56, 63, 9], [33, 70, 7], [57, 71, 6]]) {
    rect(grid, x, y, w, 1, wood.dark);
  }
  rect(grid, 6, 46, 82, 5, gold.base);
  rect(grid, 6, 46, 82, 1, gold.shine);
  rect(grid, 6, 47, 82, 1, gold.light);
  rect(grid, 6, 50, 82, 1, gold.dark);
  rect(grid, 9, 73, 76, 3, wood.deep);
  for (const x of [9, 22, 66, 79]) {
    rect(grid, x, 51, 6, 25, iron.base);
    rect(grid, x, 51, 1, 25, iron.light);
    rect(grid, x + 5, 51, 1, 25, iron.dark);
    for (const y of [54, 62, 70]) {
      rect(grid, x + 2, y, 2, 2, iron.shine);
      rect(grid, x + 2, y + 2, 2, 1, iron.deep);
    }
  }
  polygon(grid, [[39, 47], [55, 47], [55, 60], [47, 66], [39, 60]], gold.dark);
  polygon(grid, [[40, 48], [54, 48], [54, 59], [47, 64], [40, 59]], gold.base);
  rect(grid, 40, 48, 14, 1, gold.shine);
  rect(grid, 40, 48, 1, 11, gold.shine);
  ellipse(grid, 47, 54, 2.8, 2.8, '#1a0c04');
  rect(grid, 46, 55, 2, 5, '#1a0c04');

  // Feet, and coins spilled on the floor.
  for (const x of [10, 73]) {
    rect(grid, x, 76, 11, 6, iron.dark);
    rect(grid, x, 76, 11, 1, iron.light);
  }
  for (const [x, y] of [[4, 79], [28, 79], [35, 77], [40, 79], [62, 79], [67, 77], [89, 79]]) {
    ellipse(grid, x, y + 0.5, 3.8, 2.2, gold.dark);
    ellipse(grid, x, y, 3.5, 1.8, gold.light);
    rect(grid, x - 2, y - 1, 2, 1, gold.shine);
  }

  outline(grid, '#0c0605');
  return { grid, candle: { x: 14, y: 47 }, books: { x: 74, y: 47 } };
}

/** A low lacquered table with a teapot and a cup. */
export function teaTable(colors: { wood: string; trim: string; pot: string }): Piece {
  const grid = blank(93, 60);
  const wood = tones(colors.wood);
  const trim = tones(colors.trim);
  const pot = tones(colors.pot);

  // Top, edge and carved apron.
  polygon(grid, [[9, 27], [84, 27], [92, 39], [1, 39]], wood.light);
  rect(grid, 10, 27, 73, 1, wood.shine);
  for (const [x, y, w] of [[16, 31, 14], [58, 30, 19], [36, 35, 24], [8, 37, 12], [70, 36, 13]]) rect(grid, x, y, w, 1, wood.base);
  for (const [x, y, w] of [[26, 33, 8], [64, 33, 6]]) rect(grid, x, y, w, 1, wood.shine);
  rect(grid, 1, 39, 91, 6, wood.base);
  rect(grid, 1, 39, 91, 1, wood.shine);
  rect(grid, 1, 41, 91, 1, trim.base);
  rect(grid, 1, 43, 91, 2, wood.dark);
  polygon(grid, [[12, 45], [81, 45], [72, 50], [57, 47], [46, 53], [36, 47], [21, 50]], wood.dark);
  polygon(grid, [[14, 45], [79, 45], [72, 48], [57, 46], [46, 50], [36, 46], [21, 48]], wood.base);
  ellipse(grid, 46.5, 47, 3, 2, trim.base);
  dot(grid, 45, 46, trim.shine);
  for (const x of [28, 62]) {
    rect(grid, x, 45, 3, 2, trim.light);
    dot(grid, x + 1, 47, trim.dark);
  }
  // Curved legs with golden shoes.
  for (const [x, way] of [[3, 1], [90, -1]] as const) {
    const tone = way === 1 ? wood : tones(wood.dark);
    polygon(grid, [[x, 45], [x + 13 * way, 45], [x + 10 * way, 50], [x + 5 * way, 53], [x + 7 * way, 60], [x - way, 60], [x - way, 52]], tone.base);
    stroke(grid, [x + way, 46], [x + way, 56], tone.shine);
    stroke(grid, [x + 4 * way, 47], [x + 3 * way, 54], tone.dark);
    const shoe = Math.min(x - way, x + 7 * way);
    rect(grid, shoe, 57, 8, 3, trim.base);
    rect(grid, shoe, 57, 8, 1, trim.shine);
  }

  // Teapot: handle, spout, body and lid.
  ellipse(grid, 59, 20, 8, 8, pot.dark);
  ellipse(grid, 58.5, 19.5, 7, 7, pot.base);
  ellipse(grid, 59, 20, 4.8, 4.8, '');
  polygon(grid, [[38, 23], [31, 18], [27, 9], [32, 8], [35, 14], [41, 17]], pot.base);
  stroke(grid, [28, 10], [33, 18], pot.shine);
  rect(grid, 27, 8, 6, 2, trim.base);
  ellipse(grid, 46, 21.5, 14, 10, pot.dark);
  ellipse(grid, 45, 21, 13, 9.5, pot.base);
  ellipse(grid, 42, 18, 8.5, 6, pot.light);
  rect(grid, 37, 15, 5, 2, pot.shine);
  rect(grid, 36, 17, 2, 2, pot.shine);
  // A spray of blossom painted on it.
  stroke(grid, [42, 27], [51, 19], '#5a4030');
  for (const [x, y] of [[51, 18], [47, 21], [45, 25], [50, 23]]) {
    rect(grid, x - 1, y, 3, 1, '#f0a0a8');
    rect(grid, x, y - 1, 1, 3, '#f0a0a8');
    dot(grid, x, y, '#fff0c0');
  }
  rect(grid, 37, 30, 18, 3, pot.dark);
  rect(grid, 37, 30, 18, 1, trim.base);
  rect(grid, 38, 10, 15, 3, pot.base);
  rect(grid, 39, 9, 12, 1, pot.shine);
  rect(grid, 38, 12, 15, 1, trim.base);
  ellipse(grid, 45.5, 7, 3, 2.6, trim.base);
  dot(grid, 44, 5, trim.shine);

  // A cup on its saucer; the right of the table is for the books to read.
  ellipse(grid, 24, 33, 8, 2.8, pot.dark);
  ellipse(grid, 24, 32.4, 7, 2, pot.light);
  polygon(grid, [[18, 23], [30, 23], [28, 32], [20, 32]], pot.base);
  polygon(grid, [[18, 23], [22, 23], [22, 32], [20, 32]], pot.light);
  rect(grid, 18, 22, 12, 2, pot.shine);
  rect(grid, 20, 23, 8, 1, '#6a8f3a');
  rect(grid, 19, 27, 10, 1, trim.base);

  outline(grid, '#160805');
  // Steam rises from the spout and the cup, without an outline.
  for (const [x, y] of [[28, 5], [27, 4], [26, 3], [26, 2], [27, 1], [28, 0], [31, 3], [32, 2], [32, 1], [23, 19], [22, 18], [22, 17], [23, 16], [24, 15]]) {
    dot(grid, x, y, '#e8efe6');
  }
  return { grid, candle: { x: 10, y: 34 }, books: { x: 77, y: 35 } };
}

/** A jade table with scrolled legs and a smoking incense burner. */
export function incenseTable(colors: { jade: string; gold: string }): Piece {
  const grid = blank(90, 95);
  const jade = tones(colors.jade);
  const gold = tones(colors.gold);
  const shadow = tones(jade.dark);

  // Top, seen slightly from above, with the veins of the stone.
  polygon(grid, [[9, 55], [81, 55], [89, 67], [1, 67]], jade.light);
  rect(grid, 10, 55, 70, 1, jade.shine);
  for (const [from, to] of [[[14, 63], [24, 58]], [[24, 58], [30, 60]], [[62, 64], [74, 58]], [[34, 65], [46, 62]]] as [Corner, Corner][]) {
    stroke(grid, from, to, jade.shine);
    stroke(grid, [from[0], from[1] + 1], [to[0], to[1] + 1], jade.base);
  }
  rect(grid, 1, 67, 88, 6, jade.base);
  rect(grid, 1, 67, 88, 2, gold.base);
  rect(grid, 1, 67, 88, 1, gold.shine);
  rect(grid, 1, 71, 88, 2, jade.dark);
  // Apron with golden clouds.
  rect(grid, 10, 73, 70, 9, jade.dark);
  rect(grid, 10, 73, 70, 1, jade.deep);
  for (const [x, y, r] of [[37, 78, 3.5], [45, 76.5, 4.2], [53, 78, 3.5], [22, 78, 2.4], [68, 78, 2.4]]) {
    ellipse(grid, x, y, r, r - 0.6, gold.base);
    ellipse(grid, x - 0.5, y - 0.5, r - 1.4, r - 1.8, gold.shine);
  }
  rect(grid, 32, 79, 26, 2, gold.dark);
  rect(grid, 18, 79, 9, 1, gold.dark);
  rect(grid, 64, 79, 9, 1, gold.dark);
  // Legs that curl inwards at the foot.
  for (const [x, way] of [[5, 1], [85, -1]] as const) {
    const tone = way === 1 ? jade : shadow;
    polygon(grid, [[x, 73], [x + 11 * way, 73], [x + 8 * way, 84], [x + 15 * way, 88], [x + 16 * way, 95], [x, 95]], tone.base);
    polygon(grid, [[x + 5 * way, 75], [x + 10 * way, 74], [x + 7 * way, 84], [x + 5 * way, 92]], tone.dark);
    stroke(grid, [x + way, 74], [x + way, 93], tone.shine);
    stroke(grid, [x + 2 * way, 74], [x + 2 * way, 93], tone.light);
    ellipse(grid, x + 12 * way, 90.5, 4, 4, gold.base);
    ellipse(grid, x + 12 * way, 90.5, 2.4, 2.4, tone.dark);
    rect(grid, x + 12 * way, 90, 2, 1, gold.light);
  }

  // The burner: three feet, a bowl with ears, and a pierced lid.
  for (const x of [32, 42, 53]) {
    rect(grid, x, 50, 5, 9, gold.dark);
    rect(grid, x, 50, 2, 9, gold.base);
    rect(grid, x - 1, 58, 7, 2, gold.base);
  }
  for (const x of [26, 63]) {
    ellipse(grid, x, 41, 4.5, 6, gold.dark);
    ellipse(grid, x - 0.5, 40.5, 4, 5.5, gold.base);
    ellipse(grid, x, 41, 2, 3.2, '');
  }
  ellipse(grid, 45, 44, 18, 10.5, gold.dark);
  ellipse(grid, 44, 43.5, 17, 10, gold.base);
  ellipse(grid, 39, 42, 9.5, 6.5, gold.light);
  rect(grid, 33, 39, 5, 2, gold.shine);
  rect(grid, 32, 41, 2, 3, gold.shine);
  rect(grid, 30, 48, 30, 1, gold.dark);
  gem(grid, 44, 45, jade, 1.6);
  for (const x of [35, 53]) gem(grid, x, 46, tones('#f1a8c0'));
  ellipse(grid, 45, 31, 14, 8, gold.dark);
  ellipse(grid, 44, 31, 13, 7.5, gold.base);
  ellipse(grid, 40, 28, 6, 3.5, gold.light);
  rect(grid, 27, 33, 36, 5, gold.base);
  rect(grid, 27, 33, 36, 1, gold.shine);
  rect(grid, 27, 34, 36, 1, gold.light);
  rect(grid, 27, 37, 36, 1, gold.dark);
  for (const x of [37, 44, 51]) {
    rect(grid, x, 28, 3, 4, '#4a2c05');
    dot(grid, x + 1, 31, '#ff9a3c');
  }
  ellipse(grid, 45, 22, 3.8, 3, gold.light);
  dot(grid, 43, 20, gold.shine);
  rect(grid, 43, 24, 4, 1, gold.dark);

  outline(grid, '#08201e');
  // Smoke, drifting upwards in two threads without an outline.
  for (let y = 0; y < 18; y++) {
    const x = Math.round(46 + 4 * Math.sin(y / 3.2));
    rect(grid, x, y, y > 10 ? 3 : 2, 1, y > 5 ? '#dff6ee' : '#a9d4c8');
    if (y > 5) dot(grid, Math.round(38 + 3 * Math.sin(y / 2.4 + 2)), y + 3, '#a9d4c8');
  }
  return { grid, candle: { x: 12, y: 61 }, books: { x: 75, y: 63 } };
}
