// Tables and what lies on them.
import { blank } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke } from '../../paint/shapes';
import { gem, leaf } from './ornaments';
import type { Piece } from './piece';

export interface DeskColors {
  wood: string;
  /** Cover of the open book. */
  cloth: string;
  metal: string;
}

/** A writing desk with a drawer, turned legs, books, ink and quill. */
export function desk(colors: DeskColors, vine = false): Piece {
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

  if (vine) {
    // A creeper that has climbed one leg and runs along the edge.
    const green = tones('#6f9e3c');
    const path = [[55, 55], [52, 50], [56, 45], [53, 39], [55, 32], [46, 31], [38, 33], [29, 31], [21, 32]] as const;
    for (let i = 0; i + 1 < path.length; i++) stroke(grid, [...path[i]], [...path[i + 1]], green.dark);
    for (const [x, y, way] of [[58, 51, 1], [50, 46, -1], [58, 40, 1], [50, 35, -1], [43, 29, -1], [34, 35, 1], [25, 30, -1], [19, 34, -1]] as const) {
      leaf(grid, x, y, way, green);
    }
    for (const [x, y] of [[52, 31], [32, 31]]) {
      rect(grid, x, y, 2, 2, '#f0d878');
    }
  }

  outline(grid, '#160b05');
  return { grid, candle: { x: 8, y: 25 } };
}

/** A round table on three feet, holding a globe in its brass ring. */
export function globeTable(colors: { wood: string; metal: string }): Piece {
  const grid = blank(54, 66);
  const wood = tones(colors.wood);
  const metal = tones(colors.metal);
  const sea = tones('#2f6fc0');
  const land = tones('#4fa37a');

  // The ring around the globe, and its stand.
  ellipse(grid, 33, 17, 16.5, 16.5, metal.base);
  ellipse(grid, 33, 17, 14.5, 14.5, '');
  stroke(grid, [22, 6], [27, 2], metal.shine);
  rect(grid, 31, 31, 5, 7, metal.base);
  rect(grid, 31, 31, 1, 7, metal.shine);
  ellipse(grid, 33.5, 38.5, 8, 2.2, metal.dark);
  ellipse(grid, 33.5, 38, 7, 1.5, metal.light);

  // Sea, shaded towards the lower right, then the continents.
  ellipse(grid, 33, 17, 13, 13, sea.dark);
  ellipse(grid, 31.5, 15.5, 11.5, 11.5, sea.base);
  ellipse(grid, 29, 13, 7, 7, sea.light);
  polygon(grid, [[23, 10], [28, 6], [33, 8], [31, 12], [35, 15], [30, 18], [26, 15], [22, 16]], land.base);
  polygon(grid, [[31, 19], [36, 21], [35, 26], [31, 29], [30, 23]], land.base);
  polygon(grid, [[39, 8], [44, 12], [44, 17], [40, 15], [37, 11]], land.dark);
  stroke(grid, [25, 9], [29, 7], land.shine);
  stroke(grid, [32, 20], [34, 21], land.light);
  rect(grid, 25, 9, 2, 2, sea.shine);
  for (const [x, y] of [[33, 2], [33, 31]]) rect(grid, x, y, 2, 2, metal.light);

  // Table top and its edge.
  ellipse(grid, 27, 41, 26, 5, wood.base);
  ellipse(grid, 27, 40, 25, 4, wood.light);
  rect(grid, 10, 37, 18, 1, wood.shine);
  rect(grid, 3, 42, 48, 3, wood.base);
  rect(grid, 5, 44, 44, 2, wood.dark);
  for (let x = 8; x < 48; x += 6) dot(grid, x, 43, metal.light);
  ellipse(grid, 33.5, 39, 7, 1.5, metal.base);

  // A rolled star chart lying beside the globe.
  rect(grid, 16, 40, 12, 3, '#e8dab4');
  rect(grid, 16, 40, 12, 1, '#fff4d6');
  rect(grid, 21, 40, 2, 3, '#7a2f4e');

  // Turned column and three curved feet.
  rect(grid, 23, 46, 8, 3, wood.base);
  ellipse(grid, 27, 52, 6, 3.5, wood.base);
  rect(grid, 24, 55, 6, 5, wood.base);
  rect(grid, 24, 46, 2, 14, wood.light);
  rect(grid, 29, 46, 1, 14, wood.dark);
  rect(grid, 23, 55, 8, 1, metal.base);
  polygon(grid, [[24, 58], [30, 58], [30, 66], [24, 66]], wood.dark);
  polygon(grid, [[24, 57], [24, 61], [12, 66], [7, 66], [9, 63]], wood.base);
  polygon(grid, [[30, 57], [30, 61], [42, 66], [47, 66], [45, 63]], tones(wood.dark).base);
  stroke(grid, [23, 58], [10, 63], wood.light);
  for (const x of [8, 26, 43]) rect(grid, x, 64, 4, 2, metal.base);

  outline(grid, '#050813');
  return { grid, candle: { x: 10, y: 40 } };
}

/** An open chest heaped with coins and gems. */
export function treasureChest(colors: { wood: string; iron: string; gold: string }): Piece {
  const grid = blank(62, 52);
  const wood = tones(colors.wood);
  const iron = tones(colors.iron);
  const gold = tones(colors.gold);

  // The open lid, seen from inside.
  polygon(grid, [[7, 28], [7, 12], [12, 6], [20, 3], [42, 3], [50, 6], [55, 12], [55, 28]], wood.base);
  polygon(grid, [[11, 28], [11, 14], [15, 9], [22, 7], [40, 7], [47, 9], [51, 14], [51, 28]], '#4a1410');
  stroke(grid, [13, 7], [21, 4], wood.shine);
  stroke(grid, [21, 4], [41, 4], wood.light);
  for (const x of [17, 42]) {
    rect(grid, x, 4, 3, 22, iron.base);
    rect(grid, x, 4, 1, 22, iron.light);
    for (const y of [6, 12]) dot(grid, x + 1, y, iron.shine);
  }

  // The hoard: a heap, then coins one by one, then gems.
  ellipse(grid, 31, 28, 23, 9, gold.dark);
  polygon(grid, [[11, 28], [19, 21], [28, 17], [36, 20], [45, 22], [51, 28]], gold.base);
  const coins = [[15, 26], [20, 23], [25, 20], [31, 18], [36, 22], [42, 24], [47, 27], [23, 26], [30, 24], [37, 27], [28, 28], [18, 29], [43, 29], [33, 30]];
  for (const [x, y] of coins) {
    ellipse(grid, x, y, 3, 1.8, gold.dark);
    ellipse(grid, x, y - 0.5, 2.5, 1.2, gold.light);
    dot(grid, x - 1, y - 1, gold.shine);
  }
  gem(grid, 22, 22, tones('#e0402a'));
  gem(grid, 40, 25, tones('#3a8ae0'));
  gem(grid, 31, 15, tones('#3fc06a'));

  // The box, with boards, iron bands and a golden lock.
  rect(grid, 6, 31, 50, 17, wood.base);
  for (const y of [36, 42]) {
    rect(grid, 6, y, 50, 1, wood.dark);
    rect(grid, 6, y + 1, 50, 1, wood.light);
  }
  rect(grid, 4, 30, 54, 3, gold.base);
  rect(grid, 4, 30, 54, 1, gold.shine);
  rect(grid, 4, 32, 54, 1, gold.dark);
  rect(grid, 6, 46, 50, 2, wood.deep);
  for (const x of [6, 15, 43, 52]) {
    rect(grid, x, 33, 4, 15, iron.base);
    rect(grid, x, 33, 1, 15, iron.light);
    for (const y of [35, 40, 45]) dot(grid, x + 2, y, iron.shine);
  }
  rect(grid, 26, 31, 10, 11, gold.base);
  rect(grid, 26, 31, 1, 11, gold.shine);
  rect(grid, 35, 31, 1, 11, gold.dark);
  ellipse(grid, 31, 36, 2, 2, '#1a0c04');
  rect(grid, 30, 37, 2, 3, '#1a0c04');

  // Feet, and coins spilled on the floor.
  for (const x of [7, 48]) rect(grid, x, 48, 7, 4, iron.dark);
  for (const [x, y] of [[3, 50], [19, 50], [24, 49], [41, 50], [59, 50]]) {
    ellipse(grid, x, y, 2.5, 1.5, gold.base);
    dot(grid, x - 1, y - 1, gold.shine);
  }

  outline(grid, '#0c0605');
  return { grid, candle: { x: 8, y: 30 } };
}

/** A low lacquered table with a teapot and two cups. */
export function teaTable(colors: { wood: string; trim: string; pot: string }): Piece {
  const grid = blank(62, 38);
  const wood = tones(colors.wood);
  const trim = tones(colors.trim);
  const pot = tones(colors.pot);

  // Top, edge and carved apron.
  polygon(grid, [[6, 17], [56, 17], [61, 24], [1, 24]], wood.light);
  rect(grid, 7, 17, 48, 1, wood.shine);
  for (const [x, y, w] of [[11, 20, 10], [38, 19, 12], [24, 22, 14]]) rect(grid, x, y, w, 1, wood.base);
  rect(grid, 1, 24, 60, 4, wood.base);
  rect(grid, 1, 25, 60, 1, trim.base);
  rect(grid, 1, 27, 60, 1, wood.dark);
  polygon(grid, [[8, 28], [54, 28], [48, 31], [38, 29], [31, 33], [24, 29], [14, 31]], wood.dark);
  for (const x of [19, 41]) rect(grid, x, 28, 2, 2, trim.light);
  // Curved legs with golden shoes.
  for (const [x, way] of [[2, 1], [60, -1]] as const) {
    polygon(grid, [[x, 28], [x + 9 * way, 28], [x + 6 * way, 32], [x + 3 * way, 34], [x + 4 * way, 38], [x - way, 38], [x - way, 33]], wood.base);
    stroke(grid, [x + way, 29], [x + way, 36], wood.light);
    rect(grid, Math.min(x - way, x + 4 * way), 36, 5, 2, trim.base);
  }

  // Teapot: handle, spout, body and lid.
  ellipse(grid, 42, 13, 5, 5, pot.dark);
  ellipse(grid, 42, 13, 3, 3, '');
  polygon(grid, [[28, 14], [23, 11], [20, 6], [23, 6], [26, 10], [30, 11]], pot.base);
  ellipse(grid, 33, 14, 9, 6.5, pot.base);
  ellipse(grid, 31, 12, 6, 4, pot.light);
  rect(grid, 28, 10, 3, 2, pot.shine);
  rect(grid, 25, 14, 17, 1, trim.base);
  rect(grid, 27, 19, 12, 2, pot.dark);
  rect(grid, 28, 6, 10, 3, pot.base);
  rect(grid, 29, 6, 8, 1, pot.shine);
  ellipse(grid, 33, 4.5, 2, 1.8, trim.base);

  // Two cups on saucers.
  for (const x of [16, 49]) {
    ellipse(grid, x, 21, 5, 1.8, pot.dark);
    polygon(grid, [[x - 3.5, 15], [x + 3.5, 15], [x + 2.5, 21], [x - 2.5, 21]], pot.base);
    rect(grid, x - 3, 15, 6, 1, pot.shine);
    rect(grid, x - 2, 16, 4, 1, '#6a8f3a');
    rect(grid, x - 3, 18, 6, 1, trim.base);
  }

  outline(grid, '#160805');
  // Steam rises from the spout, without an outline.
  for (const [x, y] of [[20, 4], [19, 3], [18, 2], [19, 1], [20, 0], [23, 2], [24, 1]]) dot(grid, x, y, '#e8efe6');
  return { grid, candle: { x: 7, y: 20 } };
}

/** A jade table with scrolled legs and a smoking incense burner. */
export function incenseTable(colors: { jade: string; gold: string }): Piece {
  const grid = blank(58, 62);
  const jade = tones(colors.jade);
  const gold = tones(colors.gold);

  // Top, seen slightly from above.
  polygon(grid, [[6, 36], [52, 36], [57, 43], [1, 43]], jade.light);
  rect(grid, 7, 36, 44, 1, jade.shine);
  for (const [x, y, w] of [[10, 39, 9], [41, 38, 8], [16, 41, 12]]) rect(grid, x, y, w, 1, jade.shine);
  rect(grid, 1, 43, 56, 4, jade.base);
  rect(grid, 1, 43, 56, 1, gold.light);
  rect(grid, 1, 46, 56, 1, jade.dark);
  // Apron with a golden cloud.
  rect(grid, 7, 47, 44, 6, jade.dark);
  for (const [x, y, r] of [[24, 50, 2.5], [29, 49, 3], [34, 50, 2.5]]) ellipse(grid, x, y, r, r - 0.5, gold.base);
  rect(grid, 21, 51, 17, 1, gold.dark);
  // Legs that curl inwards at the foot.
  for (const [x, way] of [[4, 1], [54, -1]] as const) {
    polygon(grid, [[x, 47], [x + 7 * way, 47], [x + 5 * way, 55], [x + 10 * way, 58], [x + 10 * way, 62], [x, 62]], jade.base);
    stroke(grid, [x + way, 48], [x + way, 60], jade.shine);
    ellipse(grid, x + 8 * way, 59, 2.5, 2.5, gold.base);
    dot(grid, x + 8 * way, 59, jade.dark);
  }

  // The burner: three feet, a bowl with ears, and a pierced lid.
  for (const x of [22, 29, 36]) rect(grid, x, 33, 3, 6, gold.dark);
  for (const x of [17, 41]) {
    ellipse(grid, x, 27, 3, 4, gold.base);
    ellipse(grid, x, 27, 1.2, 2, '');
  }
  ellipse(grid, 29.5, 29, 12, 7, gold.base);
  ellipse(grid, 26, 28, 6, 4, gold.light);
  rect(grid, 22, 26, 3, 2, gold.shine);
  rect(grid, 20, 31, 19, 1, gold.dark);
  gem(grid, 29, 30, jade);
  rect(grid, 18, 22, 23, 3, gold.base);
  rect(grid, 18, 22, 23, 1, gold.shine);
  ellipse(grid, 29.5, 21, 9, 5, gold.base);
  ellipse(grid, 27, 19, 4, 2, gold.light);
  rect(grid, 18, 22, 23, 3, gold.base);
  rect(grid, 18, 22, 23, 1, gold.shine);
  for (const x of [25, 29, 33]) rect(grid, x, 19, 2, 2, '#4a2c05');
  ellipse(grid, 29.5, 15, 2.5, 2, gold.light);

  outline(grid, '#08201e');
  // Smoke, drifting upwards without an outline.
  const smoke = [[30, 12], [31, 11], [32, 10], [32, 9], [31, 8], [29, 7], [28, 6], [27, 5], [28, 4], [29, 3], [31, 2], [32, 1], [26, 11], [25, 10], [24, 9], [24, 8], [25, 7]];
  for (const [x, y] of smoke) rect(grid, x, y, 2, 1, '#dff6ee');
  return { grid, candle: { x: 8, y: 38 } };
}
