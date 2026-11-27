// Lamps hanging beside the bookcase, chain included.
import { blank, type Grid } from '../../paint/art';
import { tones } from '../../paint/color';
import { dot, ellipse, outline, polygon, rect, stroke, type Corner } from '../../paint/shapes';
import { gem, leaf, star } from './ornaments';

const WIDTH = 36;
/** The middle of a lamp. */
const MIDDLE = 18;

/** Links from the top of the drawing down to row `to`, then a ring. */
function chain(grid: Grid, to: number, color: string, ring = true): void {
  const metal = tones(color);
  for (let y = 0; y < to; y += 5) {
    rect(grid, MIDDLE - 2, y, 4, 4, metal.base);
    rect(grid, MIDDLE - 1, y + 1, 2, 2, '');
    dot(grid, MIDDLE - 2, y, metal.shine);
    rect(grid, MIDDLE - 1, y + 4, 2, 1, metal.dark);
  }
  if (ring) {
    ellipse(grid, MIDDLE, to + 2, 3.5, 3.5, metal.base);
    ellipse(grid, MIDDLE, to + 2, 1.5, 1.5, '');
    dot(grid, MIDDLE - 2, to, metal.shine);
  }
}

/** Light seen through glass: brighter towards the middle. */
function glow(grid: Grid, x: number, y: number, w: number, h: number, [outer, inner, heart]: string[]) {
  rect(grid, x, y, w, h, outer);
  ellipse(grid, x + w / 2, y + h * 0.55, w * 0.42, h * 0.4, inner);
  ellipse(grid, x + w / 2, y + h * 0.62, w * 0.18, h * 0.2, heart);
}

/** A brass lantern with three panes of warm glass. */
export function brassLantern(color: string): Grid {
  const grid = blank(WIDTH, 60);
  const brass = tones(color);
  chain(grid, 10, '#8a7a5a');
  // Roof.
  polygon(grid, [[7, 24], [14, 15], [22, 15], [29, 24]], brass.base);
  polygon(grid, [[7, 24], [14, 15], [17, 15], [13, 24]], brass.light);
  polygon(grid, [[29, 24], [22, 15], [20, 15], [24, 24]], brass.dark);
  rect(grid, 15, 14, 6, 2, brass.light);
  rect(grid, 5, 23, 26, 3, brass.base);
  rect(grid, 5, 23, 26, 1, brass.shine);
  rect(grid, 5, 25, 26, 1, brass.dark);
  // Glass and its frame.
  glow(grid, 8, 26, 20, 21, ['#e8932a', '#ffc84a', '#fff4c2']);
  for (const x of [8, 17, 26]) {
    rect(grid, x, 26, 2, 21, brass.dark);
    rect(grid, x, 26, 1, 21, brass.light);
  }
  rect(grid, 8, 31, 20, 1, brass.dark);
  for (const x of [11, 20]) rect(grid, x, 28, 1, 2, '#fffbe6');
  // Base and finial.
  rect(grid, 5, 47, 26, 3, brass.base);
  rect(grid, 5, 47, 26, 1, brass.shine);
  rect(grid, 5, 49, 26, 1, brass.dark);
  polygon(grid, [[9, 50], [27, 50], [22, 55], [14, 55]], brass.dark);
  rect(grid, 12, 50, 3, 3, brass.base);
  ellipse(grid, MIDDLE, 57, 2.5, 2.5, brass.base);
  dot(grid, MIDDLE - 1, 56, brass.shine);
  outline(grid, '#1a0e04');
  return grid;
}

/** A wooden lantern under a roof overgrown with leaves, lit green. */
export function leafLantern(color: string): Grid {
  const grid = blank(WIDTH, 62);
  const wood = tones(color);
  const green = tones('#6f9e3c');
  chain(grid, 8, '#7a7452');
  polygon(grid, [[3, 25], [MIDDLE, 12], [33, 25]], wood.base);
  polygon(grid, [[3, 25], [MIDDLE, 12], [MIDDLE, 16], [8, 25]], wood.light);
  for (const x of [11, 24]) stroke(grid, [MIDDLE, 13], [x, 24], wood.dark);
  rect(grid, 4, 24, 28, 3, wood.dark);
  rect(grid, 4, 24, 28, 1, wood.shine);
  glow(grid, 9, 27, 18, 21, ['#4f8f34', '#a8e05a', '#f0ffcc']);
  for (const x of [8, 25]) {
    rect(grid, x, 27, 3, 21, wood.base);
    rect(grid, x, 27, 1, 21, wood.light);
  }
  stroke(grid, [11, 27], [24, 47], wood.dark);
  stroke(grid, [24, 27], [11, 47], wood.dark);
  ellipse(grid, MIDDLE, 37, 2.5, 2.5, '#f0ffcc');
  rect(grid, 5, 47, 26, 4, wood.base);
  rect(grid, 5, 47, 26, 1, wood.shine);
  rect(grid, 8, 51, 20, 2, wood.dark);
  for (const [x, y, way] of [[12, 17, -1], [22, 15, 1], [6, 24, -1], [29, 23, 1], [15, 22, -1], [26, 19, 1]] as const) {
    leaf(grid, x, y, way, green);
  }
  // Creepers hanging underneath.
  for (const [x, end] of [[9, 60], [18, 57], [27, 61]]) {
    stroke(grid, [x, 53], [x, end - 1], green.dark);
    leaf(grid, x - 2, 56, -1, green);
    leaf(grid, x + 2, end - 1, 1, green);
  }
  outline(grid, '#0f160a');
  return grid;
}

/** A silver lantern shaped as a star with eight points. */
export function starLantern(color: string): Grid {
  const grid = blank(WIDTH, 60);
  const silver = tones(color);
  chain(grid, 10, color);
  const points = (long: number, short: number): Corner[] =>
    Array.from({ length: 16 }, (_, i) => {
      const angle = (i * Math.PI) / 8 - Math.PI / 2;
      const reach = i % 2 ? short : i % 4 ? long * 0.74 : long;
      return [MIDDLE + Math.cos(angle) * reach, 31 + Math.sin(angle) * reach];
    });
  polygon(grid, points(18, 9), silver.base);
  polygon(grid, points(15, 7), '#6f9be8');
  ellipse(grid, MIDDLE, 31, 7, 7, '#b8d6ff');
  ellipse(grid, MIDDLE, 31, 4, 4, '#f4faff');
  for (const [x, y] of [[18, 17], [18, 45], [4, 31], [32, 31]]) stroke(grid, [MIDDLE, 31], [x, y], silver.light);
  star(grid, MIDDLE, 31, 4, tones('#dfeaff'));
  for (const [x, y] of [[17, 13], [3, 30], [31, 30], [17, 47]]) rect(grid, x, y, 2, 2, silver.shine);
  // A little star dangling below.
  stroke(grid, [MIDDLE, 49], [MIDDLE, 53], silver.dark);
  star(grid, MIDDLE, 56, 3, silver);
  outline(grid, '#050813');
  return grid;
}

/** An iron bowl of fire hung from three chains. */
export function brazier(color: string): Grid {
  const grid = blank(WIDTH, 54);
  const iron = tones(color);
  chain(grid, 6, color);
  // Flames, from the outside in.
  polygon(grid, [[6, 38], [8, 25], [12, 31], [17, 14], [22, 28], [28, 20], [30, 38]], '#c9321a');
  polygon(grid, [[9, 38], [12, 29], [15, 33], [19, 20], [22, 32], [26, 27], [27, 38]], '#ff7a1e');
  polygon(grid, [[13, 38], [15, 32], [17, 34], [19, 27], [21, 34], [23, 32], [23, 38]], '#ffc83c');
  rect(grid, 16, 35, 5, 3, '#fff3b0');
  for (const [x, y] of [[11, 18], [25, 13], [22, 17]]) dot(grid, x, y, '#ffb040');
  // The chains to the rim, link by link.
  for (const x of [3, 32]) {
    stroke(grid, [MIDDLE + (x < MIDDLE ? -1 : 0), 11], [x, 36], iron.base);
    for (let step = 1; step < 6; step++) {
      dot(grid, Math.round(MIDDLE + ((x - MIDDLE) * step) / 6), Math.round(11 + (25 * step) / 6), iron.shine);
    }
  }
  polygon(grid, [[2, 38], [34, 38], [28, 49], [8, 49]], iron.base);
  polygon(grid, [[2, 38], [11, 38], [13, 49], [8, 49]], iron.light);
  polygon(grid, [[34, 38], [27, 38], [24, 49], [28, 49]], iron.dark);
  rect(grid, 1, 36, 34, 3, iron.light);
  rect(grid, 1, 36, 34, 1, iron.shine);
  rect(grid, 1, 38, 34, 1, iron.dark);
  for (let x = 5; x < 33; x += 5) dot(grid, x, 37, iron.deep);
  gem(grid, MIDDLE - 1, 43, tones('#e0402a'));
  rect(grid, 14, 49, 8, 2, iron.dark);
  polygon(grid, [[15, 51], [21, 51], [18, 54]], iron.base);
  outline(grid, '#0c0605');
  return grid;
}

/** A round lantern of red paper with a golden tassel. */
export function paperLantern(color: string): Grid {
  const grid = blank(WIDTH, 64);
  const paper = tones(color);
  const gold = tones('#e8b44a');
  chain(grid, 8, '#8a6a3a');
  ellipse(grid, MIDDLE, 32, 16, 15, paper.base);
  ellipse(grid, MIDDLE - 2, 30, 11, 11, paper.light);
  ellipse(grid, MIDDLE - 5, 27, 4, 5, paper.shine);
  // Ribs follow the round of the paper.
  for (const reach of [6, 11, 15]) {
    for (let y = 19; y <= 45; y++) {
      const bend = Math.round(reach * Math.sqrt(Math.max(0, 1 - ((y + 0.5 - 32) / 15) ** 2)));
      dot(grid, MIDDLE - bend, y, paper.dark);
      dot(grid, MIDDLE + bend - 1, y, paper.dark);
    }
  }
  ellipse(grid, MIDDLE, 32, 6, 6, gold.base);
  ellipse(grid, MIDDLE, 32, 4.5, 4.5, paper.dark);
  rect(grid, 16, 30, 4, 4, gold.light);
  rect(grid, 17, 31, 2, 2, paper.dark);
  for (const [y, edge] of [[14, gold.shine], [45, gold.light]] as const) {
    rect(grid, 10, y, 16, 5, '#5a2c1c');
    rect(grid, 10, y + 1, 16, 1, edge);
    rect(grid, 10, y + 3, 16, 1, gold.dark);
  }
  stroke(grid, [MIDDLE, 50], [MIDDLE, 52], gold.dark);
  ellipse(grid, MIDDLE, 53.5, 3, 2.5, gold.base);
  for (let x = 14; x <= 22; x += 2) {
    stroke(grid, [x, 56], [x, x === MIDDLE ? 63 : 61], x % 4 ? paper.light : gold.base);
  }
  rect(grid, 14, 55, 9, 1, gold.light);
  outline(grid, '#2a0a06');
  return grid;
}

/** A floating crystal inside a golden ring. */
export function floatingCrystal(color: string): Grid {
  const grid = blank(WIDTH, 62);
  const ice = tones(color);
  const gold = tones('#e0b84f');
  chain(grid, 8, '#e0b84f', false);
  /** The back or the front half of the ring. */
  const ring = (front: boolean) => {
    for (let y = 28; y < 42; y++) {
      for (let x = 0; x < WIDTH; x++) {
        const out = ((x + 0.5 - MIDDLE) / 17) ** 2 + ((y + 0.5 - 35) / 6) ** 2;
        const inside = ((x + 0.5 - MIDDLE) / 14.5) ** 2 + ((y + 0.5 - 35) / 3.8) ** 2;
        if (out <= 1 && inside > 1 && y >= 35 === front) dot(grid, x, y, front ? gold.light : gold.dark);
      }
    }
  };
  // Holder.
  polygon(grid, [[11, 18], [13, 12], [16, 16], [18, 11], [21, 16], [23, 12], [25, 18]], gold.base);
  rect(grid, 12, 17, 12, 2, gold.light);
  ring(false);
  polygon(grid, [[18, 20], [27, 33], [18, 52], [9, 33]], ice.base);
  polygon(grid, [[18, 20], [9, 33], [18, 33]], ice.shine);
  polygon(grid, [[18, 20], [27, 33], [18, 33]], ice.light);
  polygon(grid, [[27, 33], [18, 52], [18, 33]], ice.dark);
  stroke(grid, [18, 22], [14, 33], '#ffffff');
  stroke(grid, [14, 33], [18, 48], ice.light);
  ellipse(grid, MIDDLE, 33, 3, 4, '#fffbe0');
  ring(true);
  for (const x of [5, 17, 30]) rect(grid, x, x === 17 ? 40 : 37, 2, 2, gold.shine);
  // Shards and sparks drifting around it, and a drop below.
  for (const [x, y] of [[3, 23], [32, 47], [31, 22]]) gem(grid, x, y, ice);
  star(grid, 6, 48, 2, tones('#fff3b0'));
  stroke(grid, [MIDDLE, 54], [MIDDLE, 56], gold.dark);
  gem(grid, MIDDLE - 1, 58, ice);
  outline(grid, '#08303a');
  return grid;
}
